"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BookId } from "@/data/books/types";
import type { UniversalDictEntry } from "@/lib/dictionary/types";
import { safeReadJson } from "@/lib/safe-json";
import { normalizeSearchText } from "@/lib/search-normalizer";
import type { BookSearchResult } from "../global-search-types";
import {
  clearRecentSearches, filterAndPrioritizeSearchResults, loadRecentSearches,
  removeRecentSearch, saveRecentSearch, shouldTriggerGlobalSearchSlash,
  type SearchScopeFilter, type SearchTypeFilter,
} from "./global-search-helpers";

interface CachedSearchPayload {
  books: BookSearchResult[];
  dictEntry: UniversalDictEntry | null;
}

const MAX_CACHE_SIZE = 25;
const searchLruCache = new Map<string, CachedSearchPayload>();

function readCache(key: string): CachedSearchPayload | null {
  const found = searchLruCache.get(key);
  if (!found) return null;
  searchLruCache.delete(key);
  searchLruCache.set(key, found);
  return found;
}

function writeCache(key: string, payload: CachedSearchPayload): void {
  if (searchLruCache.has(key)) searchLruCache.delete(key);
  searchLruCache.set(key, payload);
  if (searchLruCache.size > MAX_CACHE_SIZE) {
    const oldest = searchLruCache.keys().next().value;
    if (oldest !== undefined) searchLruCache.delete(oldest);
  }
}

export function clearGlobalSearchCacheForTest(): void {
  searchLruCache.clear();
}

/**
 * هوک مدیریت وضعیت، میان‌برهای کیبورد، حالت فرمان `>`، واکشی مقاوم (`Promise.allSettled`)،
 * وضعیت خطا/تلاش دوباره، تاریخچه با حذف تکی و کش LRU برای جست‌وجوی سراسری.
 */
export function useGlobalSearch(bookId: BookId | null) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [results, setResults] = useState<BookSearchResult[]>([]);
  const [dictEntry, setDictEntry] = useState<UniversalDictEntry | null>(null);
  const [scopeFilter, setScopeFilter] = useState<SearchScopeFilter>("all");
  const [typeFilter, setTypeFilter] = useState<SearchTypeFilter>("all");
  const [recentSearches, setRecentSearches] = useState<string[]>(() => loadRecentSearches());
  const [retryTick, setRetryTick] = useState(0);
  const seqRef = useRef(0);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      const el = document.activeElement as HTMLElement | null;
      if (!open && shouldTriggerGlobalSearchSlash(e, el?.tagName, el?.isContentEditable)) {
        e.preventDefault();
        setOpen(true);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const trimmed = query.trim();
  const isCommandMode = trimmed.startsWith(">");
  const isNetworkQuery = !isCommandMode && trimmed.length >= 2;
  const scopedBookParam = scopeFilter === "active-book" && bookId ? bookId : null;

  useEffect(() => {
    if (!open || !isNetworkQuery) return;
    const cacheKey = `${scopedBookParam ?? "all"}:${normalizeSearchText(trimmed)}`;
    const cached = retryTick === 0 ? readCache(cacheKey) : null;
    const seq = ++seqRef.current;

    if (cached) {
      const t = setTimeout(() => {
        if (seqRef.current !== seq) return;
        setResults(cached.books);
        setDictEntry(cached.dictEntry);
        setSearchError(false);
        setLoading(false);
      }, 0);
      return () => clearTimeout(t);
    }

    const ac = new AbortController();
    const bookQuery = scopedBookParam ? `&book=${encodeURIComponent(scopedBookParam)}` : "";
    const t = setTimeout(() => {
      setLoading(true);
      setSearchError(false);
      Promise.allSettled([
        fetch(`/api/search?q=${encodeURIComponent(trimmed)}${bookQuery}`, { signal: ac.signal }).then(async (r) => {
          if (!r.ok) throw new Error(`search-${r.status}`);
          return safeReadJson<{ books?: BookSearchResult[] }>(r);
        }),
        fetch(`/api/dictionary-lookup?q=${encodeURIComponent(trimmed)}&mode=entry`, { signal: ac.signal }).then(async (r) => {
          if (!r.ok) throw new Error(`dict-${r.status}`);
          return safeReadJson<{ entry?: UniversalDictEntry | null }>(r);
        }),
      ]).then(([searchRes, dictRes]) => {
        if (seqRef.current !== seq || ac.signal.aborted) return;
        const searchOk = searchRes.status === "fulfilled";
        const dictOk = dictRes.status === "fulfilled";
        const nextBooks = searchOk ? (searchRes.value?.books ?? []) : [];
        const nextDict = dictOk ? (dictRes.value?.entry ?? null) : null;
        setResults(nextBooks);
        setDictEntry(nextDict);
        setSearchError(!searchOk && !dictOk);
        if (searchOk && dictOk) writeCache(cacheKey, { books: nextBooks, dictEntry: nextDict });
        setLoading(false);
      });
    }, 220);

    return () => {
      clearTimeout(t);
      ac.abort();
    };
  }, [trimmed, open, isNetworkQuery, scopedBookParam, retryTick]);

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery("");
      setResults([]);
      setDictEntry(null);
      setSearchError(false);
      setTypeFilter("all");
      setRetryTick(0);
    }
  }, []);

  const recordSearch = useCallback((q: string) => {
    if (q.trim().startsWith(">")) return;
    setRecentSearches(saveRecentSearch(q));
  }, []);

  const removeRecent = useCallback((q: string) => {
    setRecentSearches(removeRecentSearch(q));
  }, []);

  const clearRecent = useCallback(() => {
    clearRecentSearches();
    setRecentSearches([]);
  }, []);

  const retry = useCallback(() => {
    setRetryTick((n) => n + 1);
  }, []);

  const visibleRawResults = useMemo(() => (isNetworkQuery ? results : []), [isNetworkQuery, results]);
  const visibleDictEntry = isNetworkQuery ? dictEntry : null;
  const filtered = useMemo(
    () => filterAndPrioritizeSearchResults(visibleRawResults, bookId, scopeFilter, typeFilter),
    [visibleRawResults, bookId, scopeFilter, typeFilter],
  );
  const totalHits = filtered.totalHits + (visibleDictEntry ? 1 : 0);

  return {
    open, setOpen, handleOpenChange, query, setQuery, trimmed, isCommandMode, isNetworkQuery,
    loading: isNetworkQuery ? loading : false,
    searchError: isNetworkQuery ? searchError : false, retry,
    results, dictEntry, visibleDictEntry, filtered, totalHits,
    scopeFilter, setScopeFilter, typeFilter, setTypeFilter,
    recentSearches, recordSearch, removeRecent, clearRecent,
  };
}
