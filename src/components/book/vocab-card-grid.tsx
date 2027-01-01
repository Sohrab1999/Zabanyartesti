"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { VocabEntry } from "@/data/types";
import { useBook } from "@/lib/book-context";
import { scrollAndPulseByAttr } from "@/lib/cross-book-jump-resolvers";
import { getOverlapSummaryForWord, useBookOverlapMap } from "@/lib/cross-book-overlap";
import { useVocabSmartMeta } from "@/hooks/use-vocab-smart-meta";
import { useLearnedWords } from "@/lib/learned-store";
import { useStarredWords } from "@/lib/star-store";
import { cn } from "@/lib/utils";
import { buildStableEntryKeys, buildVocabEntryKey } from "@/lib/vocab-entry-keys";
import { openWordInUniversalDictionary } from "@/lib/dict-intent-store";
import { updateVocabPrefs, useVocabPrefs } from "@/lib/vocab-prefs-store";
import { DesktopWordInspector } from "./vocab/desktop-word-inspector";
import { MobileWordSheet } from "./vocab/mobile-word-sheet";
import { useIncrementalReveal, useIsMobileViewport, useRevealSentinel, useVocabImagePref } from "./vocab/use-vocab-grid-prefs";
import { useVocabKeyboardNav } from "./vocab/use-vocab-keyboard-nav";
import { VocabCardItem } from "./vocab/vocab-card-item";
import { computeVocabStatusCounts, VocabFilterEmptyState, VocabStatusFilterBar } from "./vocab/vocab-filter-bar";
import { findVocabEntryByTarget, queryVocabEntries } from "./vocab/vocab-query-helpers";
import { VocabTableView } from "./vocab/vocab-table-view";
import { VocabViewControls } from "./vocab/vocab-view-controls";

/** محاسبهٔ تطبیقی اندازهٔ دستهٔ رندر (Adaptive Batch Size — فاز ۴-۱ موبایل) */
export function resolveVocabRevealConfig(mode: "cards" | "table", isMobileViewport: boolean): { initial: number; step: number } {
  if (isMobileViewport) return mode === "table" ? { initial: 60, step: 80 } : { initial: 24, step: 48 };
  return mode === "table" ? { initial: 120, step: 120 } : { initial: 60, step: 120 };
}

export function VocabCardGrid({
  words, jumpTarget, showLessonBadge = false, onPracticeStarred, onPracticeFlashcards,
}: {
  words: VocabEntry[];
  jumpTarget?: { word: string; nonce: number } | null;
  showLessonBadge?: boolean;
  onPracticeStarred?: () => void;
  onPracticeFlashcards?: (opts: { starredOnly: boolean; unlearnedOnly?: boolean }) => void;
}) {
  const { bookId } = useBook();
  const { mode, statusFilter, posFilter, sortBy } = useVocabPrefs();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;
  const [inspectedWord, setInspectedWord] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [blindRecall, setBlindRecall] = useState(false);
  const [flipAll, setFlipAll] = useState<{ nonce: number; target: boolean }>({ nonce: 0, target: false });
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const isMobileViewport = useIsMobileViewport();
  const [showImages, toggleShowImages] = useVocabImagePref();
  const { learned, toggle } = useLearnedWords();
  const { has: hasStar, toggle: toggleStar } = useStarredWords();
  const { overlapMap, ready: overlapReady } = useBookOverlapMap(bookId, words);
  const smart = useVocabSmartMeta(bookId);
  const isSharedWord = useCallback((w: string) => Boolean(getOverlapSummaryForWord(overlapMap, w)), [overlapMap]);
  const counts = useMemo(
    () => computeVocabStatusCounts(words, (w) => learned.has(w), hasStar, overlapReady ? isSharedWord : undefined, smart),
    [words, learned, hasStar, overlapReady, isSharedWord, smart],
  );
  const effectiveStatus = statusFilter === "shared" && (!overlapReady || !counts.shared) ? "all" : statusFilter;
  const filtered = useMemo(
    () => queryVocabEntries(words, {
      query: deferredQuery, statusFilter: effectiveStatus, posFilter, sortBy,
      isLearned: (w) => learned.has(w), hasStar, isShared: overlapReady ? isSharedWord : undefined, smart,
    }),
    [words, deferredQuery, effectiveStatus, posFilter, sortBy, learned, hasStar, overlapReady, isSharedWord, smart],
  );
  const stableKeys = useMemo(() => buildStableEntryKeys(filtered, buildVocabEntryKey), [filtered]);

  const inspectedIdx = useMemo(() => {
    if (!filtered.length) return -1;
    const found = inspectedWord ? filtered.findIndex((w) => w.word === inspectedWord) : 0;
    return found >= 0 ? found : 0;
  }, [filtered, inspectedWord]);
  const inspectedEntry = inspectedIdx >= 0 ? filtered[inspectedIdx] : null;

  const handlePrev = useCallback(() => { if (inspectedIdx > 0) setInspectedWord(filtered[inspectedIdx - 1].word); }, [filtered, inspectedIdx]);
  const handleNext = useCallback(() => { if (inspectedIdx + 1 < filtered.length) setInspectedWord(filtered[inspectedIdx + 1].word); }, [filtered, inspectedIdx]);
  const handleToggleInspectedLearned = useCallback(() => { if (inspectedEntry) toggle(inspectedEntry.word); }, [inspectedEntry, toggle]);
  const handleToggleInspectedStar = useCallback(() => { if (inspectedEntry) toggleStar(inspectedEntry.word); }, [inspectedEntry, toggleStar]);
  const handleJumpWord = useCallback((target: string) => {
    const match = findVocabEntryByTarget(words, target);
    if (!match) { setMobileSheetOpen(false); openWordInUniversalDictionary(target, "vocab"); return; }
    if (!filtered.some((w) => w.word === match.word)) { setQuery(""); updateVocabPrefs({ statusFilter: "all", posFilter: "all" }); }
    setInspectedWord(match.word);
  }, [words, filtered]);

  useVocabKeyboardNav({
    enabled: !mobileSheetOpen, activeWord: inspectedEntry?.word ?? null, searchInputRef,
    onPrev: handlePrev, onNext: handleNext, onToggleLearned: handleToggleInspectedLearned, onToggleStar: handleToggleInspectedStar,
  });

  useEffect(() => {
    if (!jumpTarget) return;
    let cancelPulse: (() => void) | null = null;
    const t = setTimeout(() => {
      setQuery("");
      updateVocabPrefs({ statusFilter: "all", posFilter: "all" });
      setInspectedWord(jumpTarget.word);
      if (typeof window !== "undefined" && window.innerWidth < 1024) setMobileSheetOpen(true);
      cancelPulse = scrollAndPulseByAttr("data-vocab-word", jumpTarget.word);
    }, 0);
    return () => { clearTimeout(t); cancelPulse?.(); };
  }, [jumpTarget]);

  const batchCfg = resolveVocabRevealConfig(mode, isMobileViewport);
  const reveal = useIncrementalReveal(filtered.length, batchCfg.initial, batchCfg.step, `${mode}:${isMobileViewport}:${effectiveStatus}:${posFilter}:${sortBy}:${filtered.length}`, inspectedIdx >= 0 ? inspectedIdx + 1 : 0);
  useRevealSentinel(sentinelRef, reveal.hasMore, reveal.loadMore);

  const sharedInspectorProps = {
    item: inspectedEntry, index: Math.max(0, inspectedIdx), total: filtered.length, showImages, overlapMap,
    isLearned: inspectedEntry ? learned.has(inspectedEntry.word) : false,
    isStarred: inspectedEntry ? hasStar(inspectedEntry.word) : false,
    onToggleLearned: handleToggleInspectedLearned, onToggleStar: handleToggleInspectedStar, onJumpWord: handleJumpWord, onPrev: handlePrev, onNext: handleNext,
  };
  const handlePracticeTrigger = onPracticeFlashcards
    ? () => onPracticeFlashcards({ starredOnly: statusFilter === "starred", unlearnedOnly: statusFilter === "unlearned" })
    : onPracticeStarred && counts.starred > 0 ? onPracticeStarred : undefined;
  const toggleBlindRecall = () => {
    setBlindRecall((prev) => {
      const next = !prev;
      if (next && mode === "cards") setFlipAll((f) => ({ nonce: f.nonce + 1, target: false }));
      return next;
    });
  };
  const toggleFlipAllCards = () => setFlipAll((prev) => ({ nonce: prev.nonce + 1, target: !prev.target }));

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchInputRef} value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در واژه‌ها یا معنی فارسی… (کلید /)" className="min-h-10 bg-card pr-9 pl-9 sm:min-h-9" aria-label="جستجوی واژه"
            enterKeyHint="search" autoCapitalize="none" autoCorrect="off" spellCheck={false}
          />
          {query.length > 0 && (
            <button type="button" onClick={() => setQuery("")} aria-label="پاک کردن جستجو" className="absolute left-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
              <X size={14} />
            </button>
          )}
        </div>
        <VocabViewControls
          mode={mode} blindRecall={blindRecall} flipAllTarget={flipAll.target} showImages={showImages}
          onToggleBlindRecall={toggleBlindRecall} onToggleFlipAll={toggleFlipAllCards}
          onToggleShowImages={toggleShowImages} onChangeMode={(next) => updateVocabPrefs({ mode: next })}
        />
      </div>

      <VocabStatusFilterBar
        counts={counts} statusFilter={effectiveStatus} posFilter={posFilter} sortBy={sortBy}
        onSelectStatus={(next) => updateVocabPrefs({ statusFilter: next })} onSelectPos={(next) => updateVocabPrefs({ posFilter: next })}
        onSelectSort={(next) => updateVocabPrefs({ sortBy: next })} onPracticeFlashcards={handlePracticeTrigger}
      />

      <div className={cn("lg:grid lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-5", isStale && "opacity-75 transition-opacity")}>
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <VocabFilterEmptyState statusFilter={effectiveStatus} hasQuery={query.trim().length > 0} hasPosFilter={posFilter !== "all"} onReset={() => { updateVocabPrefs({ statusFilter: "all", posFilter: "all" }); setQuery(""); }} />
          ) : mode === "table" ? (
            <VocabTableView
              items={filtered} totalCount={filtered.length} visibleCount={reveal.visible} hasMore={reveal.hasMore}
              showLessonBadge={showLessonBadge} showImages={showImages} blindRecall={blindRecall} sentinelRef={sentinelRef}
              inspectedWord={inspectedEntry?.word} isLearned={(word) => learned.has(word)} hasStar={hasStar}
              onToggleLearned={toggle} onToggleStar={toggleStar} onInspect={setInspectedWord}
              onOpenMobileSheet={(w) => { setInspectedWord(w); setMobileSheetOpen(true); }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {filtered.slice(0, reveal.visible).map((w, i) => (
                <VocabCardItem
                  key={stableKeys[i]} item={w} showLessonBadge={showLessonBadge} showImages={showImages}
                  flipAllNonce={flipAll.nonce} flipAllTarget={flipAll.target}
                  isLearned={learned.has(w.word)} isStarred={hasStar(w.word)} isInspected={inspectedEntry?.word === w.word}
                  onInspect={() => setInspectedWord(w.word)} onOpenMobileSheet={() => { setInspectedWord(w.word); setMobileSheetOpen(true); }}
                  onToggleLearned={() => toggle(w.word)} onToggleStar={() => toggleStar(w.word)}
                />
              ))}
            </div>
          )}

          {mode === "cards" && reveal.hasMore && (
            <div ref={sentinelRef} className="py-2 text-center text-xs text-muted-foreground tabular-nums">
              {reveal.visible.toLocaleString("fa-IR")} از {filtered.length.toLocaleString("fa-IR")} واژه — اسکرول کن تا بیشتر بیاید…
            </div>
          )}
        </div>
        <DesktopWordInspector {...sharedInspectorProps} />
      </div>
      <MobileWordSheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen} {...sharedInspectorProps} />
    </div>
  );
}
