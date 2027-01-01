/**
 * مدیریت کش دائمی بسته‌های TinyTranslate در Cache API و بازکردن فشرده‌سازی gzip.
 * قابلیت تزریق وابستگی (cacheStorage / fetchFn) برای تست واحد کامل در Node دارد.
 */

import {
  TINY_TRANSLATE_CACHE_NAME,
  TINY_TRANSLATE_EN_FA_PACKS,
  TINY_TRANSLATE_WASM_CANDIDATES,
  buildTinyTranslateModelUrl,
  buildTinyTranslateWasmUrl,
} from "./tiny-translate-protocol";

export interface CacheLike {
  match(request: string): Promise<Response | undefined>;
  put(request: string, response: Response): Promise<void>;
  keys(): Promise<readonly Request[]>;
}

export interface CacheStorageLike {
  open(cacheName: string): Promise<CacheLike>;
  delete(cacheName: string): Promise<boolean>;
  has?(cacheName: string): Promise<boolean>;
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface CacheInspectionResult {
  cachedBytes: number;
  cachedFiles: number;
  hasAllPacks: boolean;
}

function getDefaultCacheStorage(): CacheStorageLike | null {
  if (typeof caches === "undefined" || !caches) return null;
  return caches as unknown as CacheStorageLike;
}

/** بررسی وجود کش و محاسبهٔ حجم اشغالی بسته‌های دانلودشده بدون هیچ درخواست شبکه */
export async function inspectTinyTranslateCache(
  cacheStorage: CacheStorageLike | null = getDefaultCacheStorage(),
): Promise<CacheInspectionResult> {
  if (!cacheStorage) return { cachedBytes: 0, cachedFiles: 0, hasAllPacks: false };
  try {
    if (typeof cacheStorage.has === "function") {
      const exists = await cacheStorage.has(TINY_TRANSLATE_CACHE_NAME);
      if (!exists) return { cachedBytes: 0, cachedFiles: 0, hasAllPacks: false };
    }
    const cache = await cacheStorage.open(TINY_TRANSLATE_CACHE_NAME);
    const reqs = await cache.keys();
    let cachedBytes = 0;
    const cachedUrlSet = new Set<string>();

    for (const req of reqs) {
      const url = typeof req === "string" ? req : req.url;
      cachedUrlSet.add(url);
      const res = await cache.match(url);
      if (!res) continue;
      const cl = Number(res.headers.get("content-length") ?? "0");
      if (Number.isFinite(cl) && cl > 0) {
        cachedBytes += cl;
      } else {
        const buf = await res.clone().arrayBuffer();
        cachedBytes += buf.byteLength;
      }
    }

    const hasWasm = TINY_TRANSLATE_WASM_CANDIDATES.some((f) =>
      cachedUrlSet.has(buildTinyTranslateWasmUrl(f)),
    );
    const hasAllModels = TINY_TRANSLATE_EN_FA_PACKS.every((p) =>
      cachedUrlSet.has(buildTinyTranslateModelUrl(p.file)),
    );
    return {
      cachedBytes,
      cachedFiles: reqs.length,
      hasAllPacks: hasWasm && hasAllModels,
    };
  } catch {
    return { cachedBytes: 0, cachedFiles: 0, hasAllPacks: false };
  }
}

/** پاک‌سازی کامل کش آفلاین TinyTranslate از حافظهٔ مرورگر */
export async function clearTinyTranslateCache(
  cacheStorage: CacheStorageLike | null = getDefaultCacheStorage(),
): Promise<boolean> {
  if (!cacheStorage) return false;
  try {
    return await cacheStorage.delete(TINY_TRANSLATE_CACHE_NAME);
  } catch {
    return false;
  }
}

export interface FetchAssetOptions {
  cacheStorage?: CacheStorageLike | null;
  fetchFn?: FetchLike;
  fallbackBytes?: number;
  signal?: AbortSignal;
  onProgress?: (loaded: number, total: number) => void;
}

/** خواندن فایل از Cache API یا دانلود جریانی از CDN و ذخیرهٔ دائمی در Cache API */
export async function fetchCachedAssetBuffer(
  url: string,
  opts: FetchAssetOptions = {},
): Promise<{ buffer: ArrayBuffer; fromCache: boolean }> {
  const storage = opts.cacheStorage === undefined ? getDefaultCacheStorage() : opts.cacheStorage;
  const fetchFn = opts.fetchFn ?? fetch;

  if (storage) {
    try {
      const cache = await storage.open(TINY_TRANSLATE_CACHE_NAME);
      const hit = await cache.match(url);
      if (hit && hit.ok) {
        const buf = await hit.arrayBuffer();
        opts.onProgress?.(buf.byteLength, buf.byteLength);
        return { buffer: buf, fromCache: true };
      }
    } catch {
      // ادامه به دریافت از شبکه در صورت محدودیت Cache API
    }
  }

  const res = await fetchFn(url, { signal: opts.signal, mode: "cors" });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);

  const total = Number(res.headers.get("content-length") ?? "0") || opts.fallbackBytes || 0;
  let buffer: ArrayBuffer;

  if (res.body && typeof res.body.getReader === "function") {
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let loaded = 0;
    opts.onProgress?.(0, total);
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        loaded += value.byteLength;
        opts.onProgress?.(loaded, Math.max(total, loaded));
      }
    }
    const merged = new Uint8Array(loaded);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    buffer = merged.buffer;
  } else {
    buffer = await res.arrayBuffer();
    opts.onProgress?.(buffer.byteLength, Math.max(total, buffer.byteLength));
  }

  if (storage) {
    try {
      const cache = await storage.open(TINY_TRANSLATE_CACHE_NAME);
      const headers = new Headers({
        "content-type": res.headers.get("content-type") || "application/octet-stream",
        "content-length": String(buffer.byteLength),
      });
      await cache.put(url, new Response(buffer.slice(0), { status: 200, headers }));
    } catch {
      // نادیده گرفتن خطای quota و ادامهٔ اجرا در حافظه
    }
  }

  return { buffer, fromCache: false };
}

/** باز کردن فشرده‌سازی gzip در صورت وجود هدر 0x1f 0x8b */
export async function gunzipBuffer(buf: ArrayBuffer): Promise<ArrayBuffer> {
  const head = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
  if (head[0] !== 0x1f || head[1] !== 0x8b) return buf;
  if (typeof DecompressionStream !== "function") {
    throw new Error("DecompressionStream(gzip) is unavailable");
  }
  const stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).arrayBuffer();
}
