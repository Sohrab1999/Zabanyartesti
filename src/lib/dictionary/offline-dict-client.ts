/**
 * کش سبک کلاینت برای جست‌وجوی آفلاین کل بانک ۱۱ کتاب (فاز ۶ — گام ۶.۱).
 * فایل استاتیک /data/dict-offline-suggest.json را یک‌بار دریافت و در حافظه (و Service Worker) نگه می‌دارد.
 */
import { COMPACT_INDEX_VERSION, type CompactOfflineBundle } from "./compact-index-codec";
import {
  decodeCompactOfflineBundle,
  lookupFromOfflineBundle,
  suggestFromOfflineBundle,
  type DecodedOfflineBundle,
} from "./compact-offline-search";
import type { DictSuggestionItem, UniversalDictEntry } from "./types";

export const OFFLINE_DICT_BUNDLE_URL = "/data/dict-offline-suggest.json";

let cachedBundle: DecodedOfflineBundle | null = null;
let inflightPromise: Promise<DecodedOfflineBundle | null> | null = null;

export function resetOfflineDictClientCache(): void {
  cachedBundle = null;
  inflightPromise = null;
}

export function seedOfflineDictClientCache(bundle: CompactOfflineBundle): void {
  cachedBundle = decodeCompactOfflineBundle(bundle);
  inflightPromise = null;
}

export function getOfflineDictClientStats(): { ready: boolean; entryCount: number } {
  return { ready: cachedBundle !== null, entryCount: cachedBundle?.list.length ?? 0 };
}

export async function ensureOfflineDictBundle(): Promise<DecodedOfflineBundle | null> {
  if (cachedBundle) return cachedBundle;
  if (inflightPromise) return inflightPromise;
  if (typeof fetch !== "function") return null;

  inflightPromise = (async () => {
    try {
      const res = await fetch(OFFLINE_DICT_BUNDLE_URL, { cache: "force-cache" });
      if (!res.ok) return null;
      const json = (await res.json()) as CompactOfflineBundle;
      if (!json || json.v !== COMPACT_INDEX_VERSION || !Array.isArray(json.e)) return null;
      cachedBundle = decodeCompactOfflineBundle(json);
      return cachedBundle;
    } catch {
      return null;
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}

/** پیش‌بارگذاری بی‌صدا در زمان بیکاری مرورگر تا حتی در قطع ناگهانی اینترنت ۱۱ کتاب آماده باشد */
export function preloadOfflineDictBundle(): void {
  if (cachedBundle || inflightPromise || typeof window === "undefined") return;
  const run = () => { void ensureOfflineDictBundle(); };
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(run, { timeout: 2500 });
  } else {
    window.setTimeout(run, 1200);
  }
}

export async function lookupOfflineDictEntry(query: string): Promise<UniversalDictEntry | null> {
  const bundle = await ensureOfflineDictBundle();
  return bundle ? lookupFromOfflineBundle(bundle, query) : null;
}

export async function suggestOfflineDictWords(query: string, limit = 8): Promise<DictSuggestionItem[]> {
  const bundle = await ensureOfflineDictBundle();
  return bundle ? suggestFromOfflineBundle(bundle, query, limit) : [];
}

/** پیشنهاددهندهٔ دوگانه: آنلاین از سرور + پشتیبان خودکار آفلاین کل بانک ۱۱ کتاب */
export async function fetchDictSuggestionsWithOffline(
  q: string,
  signal?: AbortSignal,
): Promise<DictSuggestionItem[]> {
  const isOnline = typeof navigator === "undefined" ? true : navigator.onLine !== false;
  if (isOnline) {
    try {
      const res = await fetch(`/api/dictionary-lookup?q=${encodeURIComponent(q)}&mode=suggest`, { signal });
      if (res.ok) {
        const data = (await res.json().catch(() => null)) as { suggestions?: DictSuggestionItem[] } | null;
        if (data?.suggestions) return data.suggestions;
      }
    } catch (err) {
      if (signal?.aborted || (err instanceof Error && err.name === "AbortError")) throw err;
    }
  }
  return suggestOfflineDictWords(q, 8);
}
