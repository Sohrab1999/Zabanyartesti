"use client";

/**
 * مدیریت کش دولایهٔ صوت ابری (Memory LRU + Cache Storage آفلاین) برای TTS.
 * کلید کش مستقل از سرعت پخش است تا همهٔ سرعت‌ها از یک فایل با `playbackRate` استفاده کنند.
 */

export const AUDIO_CACHE_NAME = "visionone-audio-v1";
const AUDIO_CACHE_MAX = 400;
export const MEMORY_CACHE_MAX = 80;

const memoryCache = new Map<string, string>();

/** کلید یکتا و مستقل از سرعت برای یک قطعه صوتی — هم برای memory هم Cache Storage */
export function buildTtsAudioKey(voice: string, text: string): string {
  return `/api/tts?voice=${encodeURIComponent(voice)}&text=${encodeURIComponent(text.trim())}`;
}

export function getMemoryAudioUrl(key: string): string | undefined {
  const hit = memoryCache.get(key);
  if (!hit) return undefined;
  memoryCache.delete(key);
  memoryCache.set(key, hit);
  return hit;
}

export function setMemoryAudioUrl(key: string, url: string): void {
  const existing = memoryCache.get(key);
  if (existing !== undefined) {
    memoryCache.delete(key);
    if (existing !== url && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
      URL.revokeObjectURL(existing);
    }
  }
  memoryCache.set(key, url);
  while (memoryCache.size > MEMORY_CACHE_MAX) {
    const oldest = memoryCache.keys().next().value;
    if (oldest === undefined) break;
    const oldUrl = memoryCache.get(oldest);
    memoryCache.delete(oldest);
    if (oldUrl && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
      URL.revokeObjectURL(oldUrl);
    }
  }
}

export function clearMemoryAudioCache(): void {
  for (const url of memoryCache.values()) {
    if (typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
      URL.revokeObjectURL(url);
    }
  }
  memoryCache.clear();
}

/** سقف کش: اگر شلوغ شد قدیمی‌ها حذف می‌شوند */
async function trimAudioCache(store: Cache): Promise<void> {
  try {
    const keys = await store.keys();
    if (keys.length <= AUDIO_CACHE_MAX) return;
    for (const k of keys.slice(0, keys.length - AUDIO_CACHE_MAX)) {
      await store.delete(k);
    }
  } catch {
    /* noop */
  }
}

/** واکشی از Cache Storage آفلاین (اگر موجود باشد) */
export async function fetchCachedAudioBlob(key: string): Promise<Blob | null> {
  try {
    if (typeof caches === "undefined") return null;
    const store = await caches.open(AUDIO_CACHE_NAME);
    const hit = await store.match(key);
    if (hit) {
      const blob = await hit.blob();
      void trimAudioCache(store);
      return blob;
    }
  } catch {
    /* Cache Storage در دسترس نیست — بی‌صدا رد شو */
  }
  return null;
}

/** ذخیره صوت در Cache Storage برای پخش آفلاین بعدی (به جز پاسخ‌های fallback) */
export async function storeAudioOffline(key: string, res: Response): Promise<void> {
  try {
    if (typeof caches === "undefined" || !res.ok) return;
    if (res.headers.get("X-TTS-Fallback") === "browser-speech") return;
    const store = await caches.open(AUDIO_CACHE_NAME);
    await store.put(key, res.clone());
    void trimAudioCache(store);
  } catch {
    /* کش آفلاین اختیاری است — خطا نادیده گرفته می‌شود */
  }
}

/** تعداد تلفظ‌های ذخیره‌شده در کش آفلاین */
export async function getOfflineAudioCacheCount(): Promise<number> {
  try {
    if (typeof caches === "undefined") return 0;
    const store = await caches.open(AUDIO_CACHE_NAME);
    return (await store.keys()).length;
  } catch {
    return 0;
  }
}

/** پاک‌سازی کامل کش صوتی (حافظه + Cache Storage آفلاین) */
export async function clearOfflineAudioCache(): Promise<boolean> {
  clearMemoryAudioCache();
  try {
    if (typeof caches === "undefined") return false;
    return await caches.delete(AUDIO_CACHE_NAME);
  } catch {
    return false;
  }
}
