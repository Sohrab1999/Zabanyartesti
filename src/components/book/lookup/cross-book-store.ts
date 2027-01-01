"use client";

/**
 * استور اشتراکی جست‌وجوی بین‌کتابی با کش LRU (سقف ۱۵۰ کلید) و قابلیت Retry (فاز ۱-۲ و ۱-۳).
 */

import type { BookId } from "@/data/books/types";
import {
  lookupCrossBookWithStatus,
  type CrossBookHit,
} from "@/lib/cross-book-vocab";
import { DEFAULT_LOOKUP_LRU_CAP, LruCache } from "@/lib/lru-cache";

export type CrossBookSectionStatus = "loading" | "ready" | "empty" | "unavailable";

export interface CrossBookSectionEntry {
  status: CrossBookSectionStatus;
  hits: CrossBookHit[];
  gradedHits: CrossBookHit[];
  supplementalHits: CrossBookHit[];
  at: number;
}

const cache = new LruCache<string, CrossBookSectionEntry>(DEFAULT_LOOKUP_LRU_CAP);
const activeTokens = new Map<string, number>();
let seq = 0;
let version = 0;
const listeners = new Set<() => void>();

function bump() {
  version += 1;
  listeners.forEach((l) => l());
}

export function subscribeCrossBookStore(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function getCrossBookStoreVersion() {
  return version;
}

export function crossBookEntryKey(bookId: string, norm: string) {
  return `${bookId}::${norm}`;
}

export function getCrossBookEntry(bookId: string, norm: string): CrossBookSectionEntry | undefined {
  return cache.get(crossBookEntryKey(bookId, norm));
}

export function ensureCrossBookLookup(bookId: BookId, norm: string, force = false) {
  const key = crossBookEntryKey(bookId, norm);
  const existing = cache.get(key);
  if (!force && existing && existing.status !== "unavailable") return;
  if (!force && existing?.status === "loading") return;

  seq += 1;
  const token = seq;
  activeTokens.set(key, token);

  cache.set(key, {
    status: "loading",
    hits: [],
    gradedHits: [],
    supplementalHits: [],
    at: Date.now(),
  });
  bump();

  lookupCrossBookWithStatus(bookId, norm, (partial) => {
    if (activeTokens.get(key) !== token || partial.hits.length === 0) return;
    cache.set(key, {
      status: "ready",
      hits: partial.hits,
      gradedHits: partial.gradedHits,
      supplementalHits: partial.supplementalHits,
      at: Date.now(),
    });
    bump();
  })
    .then((r) => {
      if (activeTokens.get(key) !== token) return;
      const status: CrossBookSectionStatus =
        r.hits.length > 0 ? "ready" : r.degraded ? "unavailable" : "empty";
      cache.set(key, {
        status,
        hits: r.hits,
        gradedHits: r.gradedHits,
        supplementalHits: r.supplementalHits,
        at: Date.now(),
      });
      bump();
    })
    .catch(() => {
      if (activeTokens.get(key) !== token) return;
      cache.set(key, {
        status: "unavailable",
        hits: [],
        gradedHits: [],
        supplementalHits: [],
        at: Date.now(),
      });
      bump();
    });
}

export function retryCrossBookLookup(bookId: BookId, norm: string) {
  const key = crossBookEntryKey(bookId, norm);
  activeTokens.delete(key);
  cache.delete(key);
  ensureCrossBookLookup(bookId, norm, true);
}
