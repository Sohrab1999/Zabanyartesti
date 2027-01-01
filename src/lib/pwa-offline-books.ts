"use client";

import { setPwaCachedBooks, setPwaCachingBookId } from "./pwa-store";

const VALID_BOOK_RE = /^[a-z0-9-]+$/i;

export function extractCachedBookIdsFromUrls(urls: readonly string[]): string[] {
  const found = new Set<string>();
  for (const raw of urls) {
    try {
      const parsed = new URL(raw, "http://localhost");
      const book = parsed.searchParams.get("book");
      if (book && VALID_BOOK_RE.test(book)) found.add(book);
    } catch {
      /* ignore malformed URL */
    }
  }
  return Array.from(found);
}

export function collectPageChunkUrls(): string[] {
  if (typeof window === "undefined" || typeof performance === "undefined") return [];
  try {
    const entries = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
    return entries
      .filter((e) => e.initiatorType === "script" || e.initiatorType === "link" || e.initiatorType === "other")
      .map((e) => e.name)
      .filter((u) => {
        try {
          const parsed = new URL(u, window.location.origin);
          return (
            parsed.origin === window.location.origin &&
            parsed.pathname.startsWith("/_next/static/") &&
            /\.(?:js|css)$/i.test(parsed.pathname)
          );
        } catch {
          return false;
        }
      });
  } catch {
    return [];
  }
}

async function getActiveSw(): Promise<ServiceWorker | null> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return null;
  if (navigator.serviceWorker.controller) return navigator.serviceWorker.controller;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    return reg?.active ?? null;
  } catch {
    return null;
  }
}

function sendSwRpc<T>(worker: ServiceWorker, message: Record<string, unknown>, timeoutMs = 6000): Promise<T | null> {
  return new Promise((resolve) => {
    let settled = false;
    const done = (val: T | null) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    try {
      const channel = new MessageChannel();
      channel.port1.onmessage = (ev) => done((ev.data ?? null) as T | null);
      setTimeout(() => done(null), timeoutMs);
      worker.postMessage(message, [channel.port2]);
    } catch {
      done(null);
    }
  });
}

async function listCachedBooksDirect(): Promise<string[]> {
  if (typeof window === "undefined" || !("caches" in window)) return [];
  const urls: string[] = [];
  try {
    const keys = await caches.keys();
    for (const key of keys) {
      const cache = await caches.open(key);
      const reqs = await cache.keys();
      for (const req of reqs) urls.push(req.url);
    }
  } catch {
    /* noop */
  }
  return extractCachedBookIdsFromUrls(urls);
}

export async function fetchCachedBooksFromSw(): Promise<string[]> {
  const worker = await getActiveSw();
  if (worker) {
    const reply = await sendSwRpc<{ cachedBooks?: string[] }>(worker, { type: "GET_CACHED_BOOKS" }, 2500);
    if (reply && Array.isArray(reply.cachedBooks)) {
      setPwaCachedBooks(reply.cachedBooks);
      return reply.cachedBooks;
    }
  }
  const direct = await listCachedBooksDirect();
  setPwaCachedBooks(direct);
  return direct;
}

export async function cacheBookForOffline(bookId: string): Promise<{ ok: boolean; cachedBooks: string[] }> {
  if (!bookId || !VALID_BOOK_RE.test(bookId) || typeof window === "undefined") {
    return { ok: false, cachedBooks: [] };
  }
  setPwaCachingBookId(bookId);
  try {
    const urls = collectPageChunkUrls();
    const worker = await getActiveSw();
    if (worker) {
      const reply = await sendSwRpc<{ ok?: boolean; cachedBooks?: string[] }>(
        worker,
        { type: "CACHE_BOOK_BUNDLE", bookId, urls },
        12000,
      );
      if (reply && Array.isArray(reply.cachedBooks)) {
        setPwaCachedBooks(reply.cachedBooks);
        return { ok: Boolean(reply.ok), cachedBooks: reply.cachedBooks };
      }
    }
    if ("caches" in window) {
      const pageUrl = `${window.location.origin}/?book=${encodeURIComponent(bookId)}`;
      const qUrl = `${window.location.origin}/api/questions?book=${encodeURIComponent(bookId)}`;
      const [pageRes, qRes] = await Promise.all([
        fetch(pageUrl, { credentials: "same-origin" }).catch(() => null),
        fetch(qUrl, { credentials: "same-origin" }).catch(() => null),
      ]);
      if (pageRes?.ok) {
        const c = await caches.open("visionone-v7");
        await c.put(pageUrl, pageRes.clone()).catch(() => undefined);
      }
      if (qRes?.ok) {
        const qc = await caches.open("visionone-api-questions");
        await qc.put(qUrl, qRes.clone()).catch(() => undefined);
      }
      const list = await listCachedBooksDirect();
      setPwaCachedBooks(list);
      return { ok: list.includes(bookId), cachedBooks: list };
    }
    return { ok: false, cachedBooks: [] };
  } finally {
    setPwaCachingBookId(null);
  }
}
