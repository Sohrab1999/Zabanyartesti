/*
 * کتابخانه ویژن — Service Worker (vanilla، بدون Workbox) — نسخهٔ ۴
 *
 * راهبردها:
 *  - ناوبری (HTML): network-first → کش اختصاصی ?book= → صفحه آفلاین
 *  - chunkهای /_next/static/: network-first → کش (جلوگیری از ChunkLoadError)
 *  - استاتیک‌های تغییرناپذیر (آیکون‌ها، فونت‌ها، /_next/image، مانیفست): cache-first (SWR)
 *  - GET /api/questions: network-first + کش ملایم (سقف ۳۰ کلید، هدر x-from-cache: 1)
 *  - CACHE_BOOK_BUNDLE: کش هدفمند صفحهٔ کتاب، چانک‌ها و /api/questions?book=
 *  - GET_CACHED_BOOKS: گزارش لیست واقعی کتاب‌های کش‌شده به کلاینت
 *  - به‌روزرسانی امن: بدون skipWaiting بی‌خبر هنگام وجود نسخهٔ فعال (منتظر SKIP_WAITING)
 */
const CACHE_NAME = "visionone-v7";
const QUESTIONS_CACHE = "visionone-api-questions";
const AUDIO_CACHE = "visionone-audio-v1";
const PHONON_CACHE = "phonon-tts-v1";
const ATLAS_CACHE = "visionone-atlas-v1";
const ATLAS_CACHE_LIMIT = 350;
const ATLAS_PREFIX = "https://raw.githubusercontent.com/designfuchen/word-atlas/main/public/atlas/";
const QUESTIONS_CACHE_LIMIT = 30;

const PRECACHE_URLS = [
  "/",
  "/offline.html",
  "/manifest.webmanifest",
  "/fonts/Estedad-var.woff2",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/icons/icon-32.png",
  "/icons/icon-16.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.all(
        PRECACHE_URLS.map(async (url) => {
          try {
            await cache.add(new Request(url, { cache: "reload" }));
          } catch (err) {
            console.warn("[SW] precache skip:", url, err);
          }
        })
      );
      if (!self.registration.active) {
        await self.skipWaiting();
      }
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== QUESTIONS_CACHE && key !== AUDIO_CACHE && key !== ATLAS_CACHE && key !== PHONON_CACHE)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

function isNextBuildAsset(url) {
  return url.pathname.startsWith("/_next/static/");
}

function isImmutableAsset(url) {
  if (url.pathname.startsWith("/icons/") || url.pathname === "/manifest.webmanifest") return true;
  if (url.pathname === "/data/dict-offline-suggest.json") return true;
  if (url.pathname.startsWith("/_next/image") || url.pathname.startsWith("/fonts/")) return true;
  if (url.pathname.startsWith("/audio/") && url.pathname !== "/audio/manifest.json") return true;
  return /\.(?:png|jpe?g|gif|webp|avif|svg|ico|bmp|woff2?|ttf|otf|eot|opus|mp3|wav)$/i.test(url.pathname);
}

function resolveNavigationCacheKey(request) {
  const url = new URL(request.url);
  const book = url.searchParams.get("book");
  return book
    ? `${url.origin}${url.pathname}?book=${encodeURIComponent(book)}`
    : `${url.origin}${url.pathname}`;
}

async function handleNavigation(request) {
  const cache = await caches.open(CACHE_NAME);
  const cacheKey = resolveNavigationCacheKey(request);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) cache.put(cacheKey, fresh.clone()).catch(() => {});
    return fresh;
  } catch {
    const cached = (await cache.match(cacheKey)) || (await cache.match("/"));
    if (cached) return cached;
    const offline = await cache.match("/offline.html");
    if (offline) return offline;
    return new Response("<h1>آفلاین</h1>", {
      status: 503,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
}

async function handleStatic(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) {
    fetch(request)
      .then((fresh) => { if (fresh && fresh.ok) cache.put(request, fresh.clone()).catch(() => {}); })
      .catch(() => {});
    return cached;
  }
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) cache.put(request, fresh.clone()).catch(() => {});
    return fresh;
  } catch {
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

async function handleBuildAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) {
      cache.put(request, fresh.clone()).catch(() => {});
      return fresh;
    }
    const cached = await cache.match(request, { ignoreSearch: true });
    return cached || fresh;
  } catch {
    const cached = await cache.match(request, { ignoreSearch: true });
    return cached || new Response("", { status: 504, statusText: "Offline" });
  }
}

async function pruneQuestionsCache(cache) {
  try {
    const keys = await cache.keys();
    if (keys.length <= QUESTIONS_CACHE_LIMIT) return;
    await Promise.all(keys.slice(0, keys.length - QUESTIONS_CACHE_LIMIT).map((k) => cache.delete(k)));
  } catch { /* noop */ }
}

async function handleQuestions(request) {
  const cache = await caches.open(QUESTIONS_CACHE);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) {
      cache.put(request, fresh.clone()).catch(() => {});
      pruneQuestionsCache(cache);
    }
    return fresh;
  } catch {
    const cached = await cache.match(request);
    if (cached) {
      const headers = new Headers(cached.headers);
      headers.set("x-from-cache", "1");
      return new Response(await cached.arrayBuffer(), { status: 200, statusText: "OK (offline)", headers });
    }
    return new Response(
      JSON.stringify({ error: "آفلاین هستید و نسخهٔ کش‌شدهٔ این سؤال‌ها موجود نیست" }),
      { status: 503, headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  }
}

async function pruneAtlasCache(cache) {
  try {
    const keys = await cache.keys();
    if (keys.length <= ATLAS_CACHE_LIMIT) return;
    const removable = keys.filter((k) => !k.url.endsWith("/index.json"));
    const excess = keys.length - ATLAS_CACHE_LIMIT;
    await Promise.all(removable.slice(0, excess).map((k) => cache.delete(k)));
  } catch { /* noop */ }
}

async function handleAtlasIndex(request) {
  const cache = await caches.open(ATLAS_CACHE);
  const cached = await cache.match(request);
  const networkPromise = fetch(request)
    .then((fresh) => {
      if (fresh && fresh.ok) cache.put(request, fresh.clone()).catch(() => {});
      return fresh;
    })
    .catch(() => null);
  if (cached) return cached;
  const fresh = await networkPromise;
  return fresh || new Response("", { status: 504, statusText: "Offline" });
}

async function handleAtlasAsset(request) {
  const cache = await caches.open(ATLAS_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) {
      cache.put(request, fresh.clone()).then(() => pruneAtlasCache(cache)).catch(() => {});
    }
    return fresh;
  } catch {
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

async function listCachedBooks() {
  const found = new Set();
  for (const name of [CACHE_NAME, QUESTIONS_CACHE]) {
    try {
      const cache = await caches.open(name);
      const keys = await cache.keys();
      for (const req of keys) {
        const parsed = new URL(req.url);
        const book = parsed.searchParams.get("book");
        if (book && /^[a-z0-9-]+$/i.test(book)) found.add(book);
      }
    } catch { /* noop */ }
  }
  return Array.from(found);
}

function collectScriptUrlsFromClients() {
  const collected = [];
  return self.clients
    .matchAll({ type: "window", includeUncontrolled: true })
    .then((clientList) =>
      Promise.all(
        clientList.map((client) => new Promise((resolve) => {
          let settled = false;
          const finish = (urls) => {
            if (settled) return;
            settled = true;
            if (Array.isArray(urls)) urls.forEach((u) => collected.push(u));
            resolve();
          };
          try {
            const channel = new MessageChannel();
            channel.port1.onmessage = (ev) => finish(ev.data && ev.data.urls);
            setTimeout(() => finish(null), 1500);
            client.postMessage({ type: "COLLECT_SCRIPTS" }, [channel.port2]);
          } catch {
            finish(null);
          }
        }))
      )
    )
    .then(() => collected);
}

async function cacheBookBundle(payload = {}) {
  const bookId = typeof payload.bookId === "string" && /^[a-z0-9-]+$/i.test(payload.bookId) ? payload.bookId : null;
  const inputUrls = Array.isArray(payload.urls) ? payload.urls : [];
  const clientUrls = inputUrls.length ? inputUrls : await collectScriptUrlsFromClients();
  const chunkUrls = [...new Set(clientUrls)].filter((url) => {
    try {
      const p = new URL(url, self.location.origin);
      return p.origin === self.location.origin && p.pathname.startsWith("/_next/static/") && /\.(?:js|css)$/i.test(p.pathname);
    } catch {
      return false;
    }
  });
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(
    chunkUrls.map(async (url) => {
      try {
        if (!(await cache.match(url))) await cache.add(url);
      } catch { /* skip single chunk */ }
    })
  );
  if (bookId) {
    const pageUrl = `${self.location.origin}/?book=${encodeURIComponent(bookId)}`;
    try {
      const pageRes = await fetch(pageUrl, { credentials: "same-origin" });
      if (pageRes && pageRes.ok) await cache.put(pageUrl, pageRes.clone());
    } catch { /* noop */ }
    const qUrl = `${self.location.origin}/api/questions?book=${encodeURIComponent(bookId)}`;
    try {
      const qRes = await fetch(qUrl, { credentials: "same-origin" });
      if (qRes && qRes.ok) {
        const qCache = await caches.open(QUESTIONS_CACHE);
        await qCache.put(qUrl, qRes.clone());
        pruneQuestionsCache(qCache);
      }
    } catch { /* noop */ }
  }
  return listCachedBooks();
}

self.addEventListener("message", (event) => {
  const data = event.data || {};
  const port = event.ports && event.ports[0];
  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }
  if (data.type === "GET_CACHED_BOOKS") {
    event.waitUntil(
      listCachedBooks().then((cachedBooks) => { if (port) port.postMessage({ cachedBooks }); })
    );
    return;
  }
  if (data.type === "CACHE_BOOK" || data.type === "CACHE_BOOK_BUNDLE") {
    event.waitUntil(
      cacheBookBundle(data).then((cachedBooks) => {
        if (port) port.postMessage({ ok: true, bookId: data.bookId || null, cachedBooks });
      })
    );
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (request.url.startsWith(ATLAS_PREFIX)) {
    const isIndex = request.url.endsWith("/index.json");
    event.respondWith(isIndex ? handleAtlasIndex(request) : handleAtlasAsset(request));
    return;
  }
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/api/questions") { event.respondWith(handleQuestions(request)); return; }
  if (url.pathname.startsWith("/api/")) return;
  if (request.mode === "navigate") { event.respondWith(handleNavigation(request)); return; }
  if (isNextBuildAsset(url)) { event.respondWith(handleBuildAsset(request)); return; }
  if (isImmutableAsset(url)) { event.respondWith(handleStatic(request)); }
});
