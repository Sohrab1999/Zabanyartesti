"use client";

import { useEffect, useState } from "react";
import { ArrowUpLeft, Loader2, X } from "lucide-react";
import { lookupCoreDictionaryWord } from "@/data/dictionary-core";
import { useOptionalBookData } from "@/lib/book-context";
import type { UniversalDictEntry } from "@/lib/dictionary/types";
import { safeReadJson } from "@/lib/safe-json";
import { cleanHeadword } from "@/lib/word-clean";
import { CONTRACTIONS_AND_TITLES } from "@/lib/word-lemmatizer";
import { SpeakButton } from "../speak-button";

interface MiniLookupResult {
  word: string;
  meaningFa: string;
  phonetic?: string;
  pos?: string;
}

interface ExampleMiniLookupCardProps {
  word: string;
  onClose: () => void;
  onOpenFull?: (word: string) => void;
}

const sessionMiniCache = new Map<string, MiniLookupResult | null>();

function resolveLocalMiniLookup(
  rawWord: string,
  bookData: ReturnType<typeof useOptionalBookData>,
): MiniLookupResult | null {
  const norm = rawWord.trim().toLowerCase().replace(/^['"-]+|['"-]+$/g, "");
  if (!norm) return null;

  const contraction = CONTRACTIONS_AND_TITLES[norm];
  if (contraction) {
    return { word: contraction.base, meaningFa: contraction.meaning, pos: contraction.pos };
  }

  if (bookData) {
    const vocabHit = bookData.vocab.all.find((v) => {
      const k = (cleanHeadword(v.word) || v.word).toLowerCase();
      return k === norm || v.word.toLowerCase() === norm;
    });
    if (vocabHit) {
      return {
        word: vocabHit.word,
        meaningFa: vocabHit.meaning,
        phonetic: vocabHit.phonetic,
        pos: vocabHit.pos,
      };
    }
  }

  const coreHit = lookupCoreDictionaryWord(norm);
  if (coreHit) {
    return {
      word: coreHit.headword,
      meaningFa: coreHit.meaningFa,
      phonetic: coreHit.phoneticUk,
      pos: coreHit.pos,
    };
  }

  return null;
}

/** کارت سبک معنی فوری هنگام کلیک روی هر کلمهٔ انگلیسی درون جمله‌های مثال */
export function ExampleMiniLookupCard({ word, onClose, onOpenFull }: ExampleMiniLookupCardProps) {
  const bookData = useOptionalBookData();
  const key = word.toLowerCase();
  const localHit = resolveLocalMiniLookup(word, bookData);
  const cachedHit = sessionMiniCache.has(key) ? sessionMiniCache.get(key) : undefined;
  const initialResult = localHit ?? (cachedHit !== undefined ? cachedHit : null);
  const needsRemote = !localHit && cachedHit === undefined;

  const [remoteState, setRemoteState] = useState<{ key: string; loading: boolean; data: MiniLookupResult | null }>({
    key,
    loading: needsRemote,
    data: null,
  });

  useEffect(() => {
    if (!needsRemote) return;
    const ac = new AbortController();
    fetch(`/api/dictionary-lookup?q=${encodeURIComponent(word)}&mode=entry`, { signal: ac.signal })
      .then((res) => (res.ok ? safeReadJson<{ entry?: UniversalDictEntry | null }>(res) : null))
      .then((json) => {
        if (ac.signal.aborted) return;
        const entry = json?.entry;
        const firstSense = entry?.senses[0];
        const hit: MiniLookupResult | null = entry && firstSense
          ? {
              word: entry.headword,
              meaningFa: firstSense.meaningFa || firstSense.definitionEn,
              phonetic: entry.phoneticUk || entry.phoneticUs,
              pos: firstSense.pos,
            }
          : null;
        sessionMiniCache.set(key, hit);
        setRemoteState({ key, loading: false, data: hit });
      })
      .catch(() => {
        if (!ac.signal.aborted) setRemoteState({ key, loading: false, data: null });
      });
    return () => ac.abort();
  }, [word, key, needsRemote]);

  const loading = needsRemote && (remoteState.key !== key || remoteState.loading);
  const result = initialResult ?? (remoteState.key === key ? remoteState.data : null);

  return (
    <div
      role="region"
      aria-label={`معنی سریع واژه ${word}`}
      className="mt-1.5 rounded-lg border border-primary/25 bg-card/95 px-2.5 py-2 text-[11.5px] shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <div dir="ltr" className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="font-en text-xs font-black text-primary">{result?.word ?? word}</span>
          {result?.phonetic && <span className="font-en text-[11px] text-muted-foreground">{result.phonetic}</span>}
          {result?.pos && <span className="font-en text-[11px] italic text-muted-foreground">· {result.pos}</span>}
          <SpeakButton text={result?.word ?? word} size="sm" />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن معنی سریع"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X size={13} aria-hidden />
        </button>
      </div>

      {loading ? (
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Loader2 size={12} className="animate-spin text-primary" aria-hidden />
          <span>در حال جست‌وجوی معنی…</span>
        </p>
      ) : result ? (
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold text-foreground/90">{result.meaningFa}</p>
          {onOpenFull && (
            <button
              type="button"
              onClick={() => onOpenFull(result.word)}
              className="inline-flex min-h-8 items-center gap-1 rounded-md px-1.5 text-[11px] font-bold text-primary hover:bg-primary/10"
            >
              <span>مدخل کامل</span>
              <ArrowUpLeft size={12} aria-hidden />
            </button>
          )}
        </div>
      ) : (
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-muted-foreground">معنی کوتاه در حافظهٔ فوری یافت نشد.</p>
          {onOpenFull && (
            <button
              type="button"
              onClick={() => onOpenFull(word)}
              className="inline-flex min-h-8 items-center gap-1 rounded-md px-1.5 text-[11px] font-bold text-primary hover:bg-primary/10"
            >
              <span>جست‌وجو در دیکشنری جامع</span>
              <ArrowUpLeft size={12} aria-hidden />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
