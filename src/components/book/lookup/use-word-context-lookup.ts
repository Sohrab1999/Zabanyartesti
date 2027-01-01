"use client";

/**
 * استور و هوک اشتراکی جملات واقعی در کتاب‌ها (`useWordContextLookup` — فاز ۱-۲).
 * جایگزین الگوی شکنندهٔ `mountedRef` با کش LRU (سقف ۱۵۰ کلید) و قابلیت Retry واقعی.
 */

import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { BookId } from "@/data/books/types";
import { DEFAULT_LOOKUP_LRU_CAP, LruCache } from "@/lib/lru-cache";
import { lookupSentencesWithStatus, type ContextSentence } from "@/lib/word-in-context";

export type WordContextStatus = "loading" | "ready" | "empty" | "unavailable";

export interface WordContextEntry {
  status: WordContextStatus;
  sentences: ContextSentence[];
  at: number;
}

const cache = new LruCache<string, WordContextEntry>(DEFAULT_LOOKUP_LRU_CAP);
let version = 0;
const listeners = new Set<() => void>();

function bump() {
  version += 1;
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getVersion() {
  return version;
}

function entryKey(bookId: string, norm: string, allowWave2: boolean) {
  return `${bookId}::${norm}::${allowWave2 ? "w2" : "w1"}`;
}

function ensureLookup(bookId: BookId, norm: string, allowWave2: boolean, force = false) {
  const key = entryKey(bookId, norm, allowWave2);
  const existing = cache.get(key);
  if (!force && existing && existing.status !== "unavailable") return;
  if (existing?.status === "loading") return;

  cache.set(key, { status: "loading", sentences: [], at: Date.now() });
  bump();

  lookupSentencesWithStatus(bookId, norm, { includeWave2: allowWave2 })
    .then((r) => {
      const status: WordContextStatus =
        r.sentences.length > 0 ? "ready" : r.degraded ? "unavailable" : "empty";
      cache.set(key, { status, sentences: r.sentences, at: Date.now() });
      bump();
    })
    .catch(() => {
      cache.set(key, { status: "unavailable", sentences: [], at: Date.now() });
      bump();
    });
}

export function retryWordContextLookup(bookId: BookId, norm: string, allowWave2: boolean) {
  cache.delete(entryKey(bookId, norm, allowWave2));
  ensureLookup(bookId, norm, allowWave2, true);
}

/**
 * هوک واکنشی و ایمن نسبت به تغییر `bookId`، `norm` و `allowWave2` (بدون تلهٔ `mountedRef`).
 */
export function useWordContextLookup(
  bookId: BookId | null | undefined,
  norm: string,
  allowWave2 = false,
  enabled = true,
): { entry: WordContextEntry | undefined; retry: () => void } {
  useSyncExternalStore(subscribe, getVersion, getVersion);

  useEffect(() => {
    if (!enabled || !bookId || !norm) return;
    ensureLookup(bookId, norm, allowWave2, false);
  }, [enabled, bookId, norm, allowWave2]);

  const retry = useCallback(() => {
    if (!bookId || !norm) return;
    retryWordContextLookup(bookId, norm, allowWave2);
  }, [bookId, norm, allowWave2]);

  const entry = enabled && bookId && norm ? cache.get(entryKey(bookId, norm, allowWave2)) : undefined;
  return { entry, retry };
}
