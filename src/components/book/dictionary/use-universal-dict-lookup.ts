"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { mergeEnrichmentIntoEntry } from "@/lib/dictionary/entry-merge";
import { lookupOfflineDictEntry, preloadOfflineDictBundle } from "@/lib/dictionary/offline-dict-client";
import { tinyTranslateClient } from "@/lib/dictionary/tiny-translate-client";
import {
  resolveLookupWithOfflineFallback,
  type FreeSentenceTranslation,
} from "@/lib/dictionary/tiny-translate-fallback";
import type { UniversalDictEntry } from "@/lib/dictionary/types";
import { safeReadJson } from "@/lib/safe-json";
import { isAiFallbackResponse } from "../ai/ai-pipeline";
import { resolveDictEnrichError } from "./dictionary-helpers";
import { pushRecentDictSearch } from "./smart-dict-search-bar";

export function useUniversalDictLookup() {
  const [activeQuery, setActiveQuery] = useState("");
  const [entry, setEntry] = useState<UniversalDictEntry | null>(null);
  const [sentenceTranslation, setSentenceTranslation] = useState<FreeSentenceTranslation | null>(null);
  const [loading, setLoading] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [isFallbackEnrich, setIsFallbackEnrich] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [enrichError, setEnrichError] = useState<string | null>(null);

  const lookupSeqRef = useRef(0);
  const lookupAbortRef = useRef<AbortController | null>(null);
  const enrichSeqRef = useRef(0);
  const enrichAbortRef = useRef<AbortController | null>(null);

  const abortAll = useCallback(() => {
    lookupAbortRef.current?.abort();
    enrichAbortRef.current?.abort();
  }, []);

  const clearEnrichError = useCallback(() => setEnrichError(null), []);
  const clearSentenceTranslation = useCallback(() => setSentenceTranslation(null), []);

  useEffect(() => {
    preloadOfflineDictBundle();
    return abortAll;
  }, [abortAll]);

  const handleLookupWord = useCallback(async (rawWord: string) => {
    const q = rawWord.trim();
    if (!q) return;
    lookupAbortRef.current?.abort();
    enrichAbortRef.current?.abort();
    const ac = new AbortController();
    lookupAbortRef.current = ac;
    const seq = ++lookupSeqRef.current;

    setActiveQuery(q);
    setLoading(true);
    setEnriching(false);
    setErrorMsg(null);
    setEnrichError(null);
    setSentenceTranslation(null);
    setIsFallbackEnrich(false);
    pushRecentDictSearch(q);

    try {
      const isOnline = typeof navigator === "undefined" ? true : navigator.onLine !== false;
      const isOfflineReady = tinyTranslateClient.getSnapshot().status === "ready";
      const result = await resolveLookupWithOfflineFallback({
        query: q,
        isOnline,
        isOfflineReady,
        fetchBookEntry: async () => {
          const r = await fetch(`/api/dictionary-lookup?q=${encodeURIComponent(q)}&mode=entry`, { signal: ac.signal });
          if (!r.ok) return null;
          return (await safeReadJson<{ entry?: UniversalDictEntry | null }>(r))?.entry ?? null;
        },
        lookupOfflineBookEntry: () => lookupOfflineDictEntry(q),
        fetchAiOrCacheEntry: async () => {
          const r = await fetch("/api/dictionary-lookup", {
            method: "POST", headers: { "Content-Type": "application/json" }, signal: ac.signal, body: JSON.stringify({ query: q }),
          });
          const j = await safeReadJson<{ entry?: UniversalDictEntry; fallback?: boolean; error?: string }>(r);
          return { ok: r.ok, entry: j?.entry, fallback: isAiFallbackResponse(r, j), error: j?.error };
        },
        translateOffline: (text, src, tgt) => tinyTranslateClient.translate(text, src, tgt),
      });
      if (ac.signal.aborted || lookupSeqRef.current !== seq) return;
      if (result.kind === "entry") {
        setEntry(result.entry);
        setIsFallbackEnrich(result.isFallbackEnrich);
      } else if (result.kind === "sentence") {
        setEntry(null);
        setSentenceTranslation(result.sentence);
      } else {
        setEntry(null);
        setErrorMsg(result.errorMsg);
      }
    } catch (err) {
      if (ac.signal.aborted || (err instanceof Error && err.name === "AbortError")) return;
      if (lookupSeqRef.current === seq) setErrorMsg("خطا در ارتباط با سرویس دیکشنری.");
    } finally {
      if (lookupSeqRef.current === seq && !ac.signal.aborted) setLoading(false);
    }
  }, []);

  const handleAiEnrich = useCallback(async (headword: string) => {
    enrichAbortRef.current?.abort();
    const ac = new AbortController();
    enrichAbortRef.current = ac;
    const seq = ++enrichSeqRef.current;
    const activeLookup = lookupSeqRef.current;
    setEnriching(true);
    setEnrichError(null);
    try {
      const res = await fetch("/api/dictionary-lookup", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: ac.signal, body: JSON.stringify({ query: headword }),
      });
      const json = await safeReadJson<{ entry?: UniversalDictEntry; fallback?: boolean; error?: string }>(res);
      if (ac.signal.aborted || enrichSeqRef.current !== seq || lookupSeqRef.current !== activeLookup) return;
      if (res.ok && json?.entry) {
        setIsFallbackEnrich(isAiFallbackResponse(res, json));
        setEnrichError(null);
        setEntry((prev) => (prev ? mergeEnrichmentIntoEntry(prev, json.entry!) : json.entry!));
      } else {
        setEnrichError(resolveDictEnrichError(res.status, json?.error));
      }
    } catch (err) {
      if (ac.signal.aborted || (err instanceof Error && err.name === "AbortError")) return;
      if (enrichSeqRef.current === seq && lookupSeqRef.current === activeLookup) setEnrichError(resolveDictEnrichError(null));
    } finally {
      if (enrichSeqRef.current === seq && !ac.signal.aborted) setEnriching(false);
    }
  }, []);

  return {
    activeQuery, entry, sentenceTranslation, loading, enriching, isFallbackEnrich,
    errorMsg, enrichError, clearEnrichError, clearSentenceTranslation,
    handleLookupWord, handleAiEnrich, abortAll,
  };
}
