"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  ensureWordAtlasIndex, fetchWordAtlasEntryDetails, getWordAtlasIndexVersion,
  resolveWordAtlasMedia, subscribeWordAtlasIndex,
  type ResolveAtlasOptions, type WordAtlasMediaMatch,
} from "@/lib/word-atlas/resolver";

/** کش حافظهٔ نشست؛ خطاها پس از ۶۰ ثانیه یا با برگشت اتصال اینترنت (`online`) پاک می‌شوند */
export const FAILED_CACHE_TTL_MS = 60_000;
const loadedCache = new Set<string>();
const failedCache = new Map<string, number>();
const detailsCache = new Map<string, Partial<WordAtlasMediaMatch>>();

let retryEpoch = 0;
let onlineBound = false;
const retryListeners = new Set<() => void>();

function subscribeRetry(cb: () => void): () => void {
  if (!onlineBound && typeof window !== "undefined") {
    onlineBound = true;
    window.addEventListener("online", () => {
      if (failedCache.size === 0) return;
      failedCache.clear();
      retryEpoch += 1;
      retryListeners.forEach((fn) => fn());
    });
  }
  retryListeners.add(cb);
  return () => { retryListeners.delete(cb); };
}

function isSlugFailed(slug: string): boolean {
  if (!slug) return false;
  const ts = failedCache.get(slug);
  if (ts === undefined) return false;
  if (Date.now() - ts >= FAILED_CACHE_TTL_MS) {
    failedCache.delete(slug);
    return false;
  }
  return true;
}

/** هوک واکنشی تطبیق مدخل Word Atlas — در صورت لود نبودن ایندکس ۷۲۹۸ واژه، آن را بارگذاری و بازرندر می‌کند */
export function useWordAtlasMedia(
  word: string,
  options?: ResolveAtlasOptions,
): WordAtlasMediaMatch | null {
  useSyncExternalStore(subscribeWordAtlasIndex, getWordAtlasIndexVersion, () => 0);
  const allowKeywordFallback = options?.allowKeywordFallback ?? true;
  const match = word ? resolveWordAtlasMedia(word, { allowKeywordFallback }) : null;
  useEffect(() => {
    if (!match && word) void ensureWordAtlasIndex();
  }, [match, word]);
  return match;
}

/** هوک غنی‌سازی واژهٔ فعال در بازرس دسکتاپ و شیت موبایل با `AbortController` و کش چانک */
export function useWordAtlasDetails(word: string): WordAtlasMediaMatch | null {
  const base = useWordAtlasMedia(word);
  const slug = base?.atlasSlug ?? "";
  const [extra, setExtra] = useState<{ slug: string; data: Partial<WordAtlasMediaMatch> } | null>(() => {
    const cached = slug ? detailsCache.get(slug) : undefined;
    return cached ? { slug, data: cached } : null;
  });

  useEffect(() => {
    if (!word || !slug || detailsCache.has(slug)) return;
    if (base && (base.synonyms.length > 0 || base.collocations.length > 0)) return;
    const ac = new AbortController();
    void fetchWordAtlasEntryDetails(word, ac.signal).then((res) => {
      if (ac.signal.aborted || !res) return;
      detailsCache.set(slug, res);
      setExtra({ slug, data: res });
    });
    return () => ac.abort();
  }, [word, slug, base]);

  if (!base) return null;
  const cached = detailsCache.get(slug) ?? (extra?.slug === slug ? extra.data : undefined);
  if (!cached) return base;
  return {
    ...base,
    phoneticUk: cached.phoneticUk || base.phoneticUk,
    phoneticUs: cached.phoneticUs || base.phoneticUs,
    synonyms: cached.synonyms?.length ? cached.synonyms : base.synonyms,
    antonyms: cached.antonyms?.length ? cached.antonyms : base.antonyms,
    collocations: cached.collocations?.length ? cached.collocations : base.collocations,
  };
}

export interface UseWordAtlasImageResult {
  match: WordAtlasMediaMatch | null;
  src: string | null;
  fullSrc: string | null;
  isLoaded: boolean;
  hasFailed: boolean;
  handleLoad: () => void;
  handleError: () => void;
}

/** هوک تصویر واژه با کش نشست، TTL ۶۰ ثانیه‌ای خطا و بازیابی خودکار هنگام رویداد `online` */
export function useWordAtlasImage(
  word: string,
  variant: "thumb" | "full" = "thumb",
  options?: ResolveAtlasOptions,
): UseWordAtlasImageResult {
  const epoch = useSyncExternalStore(subscribeRetry, () => retryEpoch, () => 0);
  const match = useWordAtlasMedia(word, options);
  const slug = match?.atlasSlug ?? "";
  const trackKey = `${slug}:${epoch}`;

  const [isLoaded, setIsLoaded] = useState<boolean>(() => Boolean(slug && loadedCache.has(slug)));
  const [hasFailed, setHasFailed] = useState<boolean>(() => isSlugFailed(slug));
  const [trackedKey, setTrackedKey] = useState<string>(trackKey);

  if (trackKey !== trackedKey) {
    setTrackedKey(trackKey);
    setIsLoaded(Boolean(slug && loadedCache.has(slug)));
    setHasFailed(isSlugFailed(slug));
  }

  const handleLoad = useCallback(() => {
    if (!slug) return;
    failedCache.delete(slug);
    loadedCache.add(slug);
    setIsLoaded(true);
    setHasFailed(false);
  }, [slug]);

  const handleError = useCallback(() => {
    if (!slug) return;
    failedCache.set(slug, Date.now());
    setIsLoaded(false);
    setHasFailed(true);
  }, [slug]);

  if (!match || !slug || hasFailed) {
    return { match: null, src: null, fullSrc: null, isLoaded: false, hasFailed: true, handleLoad, handleError };
  }
  return {
    match,
    src: variant === "full" ? match.imageUrl : match.thumbUrl,
    fullSrc: match.imageUrl,
    isLoaded,
    hasFailed: false,
    handleLoad,
    handleError,
  };
}
