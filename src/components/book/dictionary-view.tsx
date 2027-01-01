"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowRight, Globe2, Library, Maximize2, Minimize2 } from "lucide-react";
import { BOOKS } from "@/data/books/registry";
import { useBook, useBookData } from "@/lib/book-context";
import { useCrossBookJumpEffect } from "@/lib/cross-book-jump";
import { resolveBookDictionaryEntries } from "@/lib/dictionary/book-dict-fallback";
import { pushHistoryWord, sliceHistoryToIndex } from "@/lib/dictionary/dict-history";
import { consumePendingDictIntent, openWordInUniversalDictionary, subscribeDictIntent } from "@/lib/dict-intent-store";
import type { ViewId } from "./app-header";
import { BookDictGrid } from "./dictionary/book-dict-grid";
import { DictBreadcrumbs } from "./dictionary/dict-breadcrumbs";
import { DictQuickQuizPanel } from "./dictionary/dict-quick-quiz-panel";
import { DictQuickQuizTrigger } from "./dictionary/dict-quick-quiz-summary";
import { DictShortcutsBar } from "./dictionary/dict-shortcuts-bar";
import { OfflineSentenceCard } from "./dictionary/offline-sentence-card";
import { OfflineTranslatorPopover } from "./dictionary/offline-translator-popover";
import { pickBookSampleWords } from "./dictionary/dictionary-helpers";
import { SmartDictSearchBar } from "./dictionary/smart-dict-search-bar";
import { UniversalEntryCard } from "./dictionary/universal-entry-card";
import { UniversalEntryIdleHint, UniversalEntrySkeleton } from "./dictionary/universal-entry-skeleton";
import { useUniversalDictLookup } from "./dictionary/use-universal-dict-lookup";
import { VoiceSpeedPopover } from "./vocab/voice-speed-popover";

export { openWordInUniversalDictionary };

export function DictionaryView({ onNavigate }: { onNavigate?: (v: ViewId) => void }) {
  const { bookId } = useBook();
  const data = useBookData();
  const [returnOrigin, setReturnOrigin] = useState<ViewId | null>(null);
  const [trail, setTrail] = useState<string[]>([]);
  const [expandedEntry, setExpandedEntry] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const {
    activeQuery, entry, sentenceTranslation, loading, enriching, isFallbackEnrich, errorMsg, enrichError,
    clearSentenceTranslation, handleLookupWord, handleAiEnrich,
  } = useUniversalDictLookup();

  useCrossBookJumpEffect(bookId, "dict", (intent) => {
    if (intent.word) void handleLookupWord(intent.word);
  });

  const resolvedDict = useMemo(() => resolveBookDictionaryEntries(data.dictionary, data.vocab.all, data.readings), [data.dictionary, data.vocab.all, data.readings]);
  const sampleWords = useMemo(() => pickBookSampleWords(resolvedDict.entries, data.vocab.all, 6), [resolvedDict.entries, data.vocab.all]);

  useEffect(() => {
    const applyIntent = (word: string, origin?: string) => {
      if (origin === "vocab") setReturnOrigin("vocab");
      setTrail((prev) => pushHistoryWord(prev, word));
      void handleLookupWord(word);
    };
    const unsubscribe = subscribeDictIntent((intent) => applyIntent(intent.word, intent.origin));
    const pending = consumePendingDictIntent();
    const timer = pending ? setTimeout(() => applyIntent(pending.word, pending.origin), 0) : null;
    return () => { if (timer) clearTimeout(timer); unsubscribe(); };
  }, [handleLookupWord]);

  const handleSelectWord = useCallback((word: string) => {
    if (typeof window !== "undefined" && window.innerWidth < 1280) window.scrollTo({ top: 0, behavior: "smooth" });
    setTrail((prev) => pushHistoryWord(prev, word));
    void handleLookupWord(word);
  }, [handleLookupWord]);

  const handleBreadcrumbSelect = useCallback((idx: number) => {
    const target = trail[idx];
    if (!target) return;
    setTrail((prev) => sliceHistoryToIndex(prev, idx));
    void handleLookupWord(target);
  }, [trail, handleLookupWord]);

  return (
    <div className="space-y-3.5 sm:space-y-5">
      {returnOrigin === "vocab" && onNavigate && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3.5 py-2 text-xs">
          <button type="button" onClick={() => onNavigate("vocab")} className="inline-flex min-h-10 items-center gap-1.5 font-black text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8">
            <ArrowRight size={14} aria-hidden /><span>بازگشت به واژگان</span>
          </button>
          <span className="text-[11px] font-medium text-muted-foreground">ورود مستقیم از کاوشگر واژگان</span>
        </div>
      )}

      <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-card to-card p-3 sm:p-5">
        <div className="mb-2.5 flex flex-col gap-2.5 sm:mb-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="flex items-center gap-1.5 text-base font-black leading-tight sm:gap-2 sm:text-xl">
              <Library size={18} className="shrink-0 text-primary sm:h-5 sm:w-5" aria-hidden />
              <span>دیکشنری جامع</span>
              <span className="hidden sm:inline">هوشمند (انگلیسی ↔ فارسی)</span>
            </h1>
            <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
              جست‌وجوی هر واژه فارغ از کتاب فعال — شامل معنی فارسی، تعریف انگلیسی، مترادف، متضاد، هم‌آیند، خانوادهٔ کلمات، تلفظ UK/US و تصویر آموزشی.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
            <span className="hidden items-center gap-1.5 text-xs font-bold text-primary tabular-nums md:flex">
              <Globe2 size={14} aria-hidden />
              <span>بانک {BOOKS.length.toLocaleString("fa-IR")} کتاب · واژه‌یاب آزاد</span>
            </span>
            <DictQuickQuizTrigger open={quizOpen} onToggle={() => setQuizOpen((v) => !v)} />
            <OfflineTranslatorPopover />
            <VoiceSpeedPopover compact className="h-9 w-full justify-center sm:h-8 sm:w-auto" />
          </div>
        </div>
        <SmartDictSearchBar activeQuery={activeQuery} loading={loading} sampleWords={sampleWords} onSubmitWord={handleSelectWord} />
        <DictShortcutsBar activeWord={entry?.headword} expandedEntry={expandedEntry} quizOpen={quizOpen} onToggleExpanded={() => setExpandedEntry((v) => !v)} onClosePanels={() => (quizOpen ? setQuizOpen(false) : setExpandedEntry(false))} />
      </div>

      {quizOpen && (
        <DictQuickQuizPanel bookDictionary={resolvedDict.entries} bookVocab={data.vocab.all} onClose={() => setQuizOpen(false)} onSelectWord={handleSelectWord} />
      )}

      <DictBreadcrumbs trail={trail} onSelectIndex={handleBreadcrumbSelect} onClear={() => setTrail(entry ? [entry.headword] : [])} />

      <div className={expandedEntry ? "flex flex-col gap-5" : "flex flex-col gap-5 xl:grid xl:grid-cols-[minmax(0,1fr)_480px] xl:items-start"}>
        <aside className={expandedEntry ? "order-1 space-y-3" : "order-1 space-y-3 xl:order-2 xl:sticky xl:top-20"}>
          {entry && !loading && (
            <div className="hidden justify-end xl:flex">
              <button
                type="button" onClick={() => setExpandedEntry((v) => !v)}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-border/75 bg-card px-2.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                {expandedEntry ? <Minimize2 size={12} aria-hidden /> : <Maximize2 size={12} aria-hidden />}
                <span>{expandedEntry ? "نمای دو‌ستونه" : "نمای تمام‌عرض مدخل"}</span>
              </button>
            </div>
          )}
          {errorMsg && (
            <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs font-medium text-rose-700 dark:text-rose-300">
              <AlertCircle size={15} className="shrink-0" aria-hidden /><span>{errorMsg}</span>
            </div>
          )}
          {loading ? (
            <UniversalEntrySkeleton query={activeQuery} />
          ) : entry ? (
            <UniversalEntryCard
              entry={entry} enriching={enriching} isFallbackEnrich={isFallbackEnrich} enrichError={enrichError}
              onSelectWord={handleSelectWord} onRequestAiEnrich={handleAiEnrich}
              onOpenReview={onNavigate ? () => onNavigate("review") : undefined}
            />
          ) : sentenceTranslation ? (
            <OfflineSentenceCard translation={sentenceTranslation} onClose={clearSentenceTranslation} />
          ) : (
            <UniversalEntryIdleHint sampleWords={sampleWords} bookId={bookId} bookData={data} resolvedEntries={resolvedDict.entries} onSelectWord={handleSelectWord} />
          )}
        </aside>
        <div className={expandedEntry ? "order-2 min-w-0" : "order-2 min-w-0 xl:order-1"}>
          <BookDictGrid dictionary={resolvedDict.entries} isSynthesizedFromVocab={resolvedDict.isSynthesizedFromVocab} compactColumns={!expandedEntry} onInspectWord={handleSelectWord} />
        </div>
      </div>
    </div>
  );
}
