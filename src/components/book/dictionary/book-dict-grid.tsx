"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ArrowUpLeft, BookOpen, Quote, Search, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useBook, useBookData } from "@/lib/book-context";
import { getOverlapSummaryForWord, useBookOverlapMap } from "@/lib/cross-book-overlap";
import { formatBookBadgeLabel } from "@/lib/dictionary/book-labels";
import { resolveWordCefr } from "@/lib/dictionary/cefr-topic-resolver";
import { buildBilingualWordSet, filterAndSortBookDictionaryAdvanced, suggestFuzzyBookMatches } from "@/lib/dictionary/dictionary-filters";
import { updateExampleStudyPrefs, useExampleStudyPrefs } from "@/lib/dictionary/example-study-prefs";
import { resolveAnyExampleFa } from "@/lib/dictionary/example-translation-resolver";
import type { CefrLevel } from "@/lib/dictionary/types";
import { isOverlapHighFrequencyExam } from "@/lib/dictionary/word-journey";
import { useWordLists } from "@/lib/dictionary/word-lists-store";
import { resetDictGridPrefs, updateDictGridPrefs, useDictGridPrefs } from "@/lib/dict-grid-prefs-store";
import { useLearnedWords } from "@/lib/learned-store";
import { useSRSData } from "@/lib/srs-store";
import { useStarredWords } from "@/lib/star-store";
import { setShowImages, useShowImages } from "@/lib/visual-prefs-store";
import { buildDictEntryKey, buildStableEntryKeys } from "@/lib/vocab-entry-keys";
import { cleanHeadword } from "@/lib/word-clean";
import type { DictEntry } from "@/data/types";
import { VocabIllustration } from "../atlas/vocab-illustration";
import { SpeakButton } from "../speak-button";
import { BookDictFilterBar, FuzzySuggestionBanner } from "./book-dict-filter-bar";
import { ClickableExampleText, RecallableTranslation } from "./clickable-example-text";
import { buildVocabMeaningMap, extractDictLessons, resolveDictEntryMeaningFa } from "./dictionary-helpers";

function useColumnCount(compactColumns: boolean) {
  const [cols, setCols] = useState(1);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)"), mq2xl = window.matchMedia("(min-width: 1536px)");
    const update = () => setCols(compactColumns ? (mq.matches ? 2 : 1) : (mq2xl.matches ? 3 : mq.matches ? 2 : 1));
    update(); mq.addEventListener("change", update); mq2xl.addEventListener("change", update);
    return () => { mq.removeEventListener("change", update); mq2xl.removeEventListener("change", update); };
  }, [compactColumns]);
  return cols;
}
interface BookDictGridProps { dictionary: DictEntry[]; isSynthesizedFromVocab?: boolean; compactColumns?: boolean; onInspectWord: (word: string) => void; }
export function BookDictGrid({ dictionary, isSynthesizedFromVocab = false, compactColumns = false, onInspectWord }: BookDictGridProps) {
  const { bookId } = useBook();
  const data = useBookData();
  const showImages = useShowImages();
  const prefs = useDictGridPrefs();
  const studyPrefs = useExampleStudyPrefs();
  const { learned } = useLearnedWords();
  const { has: isStarred } = useStarredWords();
  const { lists: wordLists, isInFolder } = useWordLists();
  const srsMap = useSRSData();
  const { overlapMap } = useBookOverlapMap(bookId, dictionary);
  const [queryState, setQueryState] = useState<{ bookId: string | null; value: string }>({ bookId, value: "" });
  const vocabMeaningMap = useMemo(() => buildVocabMeaningMap(data.vocab.all), [data.vocab.all]);
  const bilingualWords = useMemo(() => buildBilingualWordSet(data.readings), [data.readings]);
  const cefrMap = useMemo(() => {
    const map = new Map<string, CefrLevel>();
    for (const d of dictionary) {
      const key = (cleanHeadword(d.word) || d.word).toLowerCase();
      if (!map.has(key)) { const lvl = resolveWordCefr(key, bookId ?? undefined); if (lvl) map.set(key, lvl); }
    }
    return map;
  }, [dictionary, bookId]);
  const activeQuery = queryState.bookId === bookId ? queryState.value : "";
  const isLatinQuery = Boolean(activeQuery.trim()) && !/[\u0600-\u06FF]/.test(activeQuery);
  const lessons = useMemo(() => extractDictLessons(dictionary), [dictionary]);
  const activeLesson = prefs.lesson === "all" || lessons.includes(prefs.lesson) ? prefs.lesson : "all";
  const cols = useColumnCount(compactColumns);
  const parentRef = useRef<HTMLDivElement>(null);
  const activeWordList = prefs.wordListId === "all" || wordLists.some((l) => l.id === prefs.wordListId) ? prefs.wordListId : "all";
  const filtered = useMemo(() => filterAndSortBookDictionaryAdvanced(dictionary, {
    query: activeQuery, lesson: activeLesson, pos: prefs.pos, sortBy: prefs.sortBy, cefr: prefs.cefr,
    bilingualOnly: prefs.bilingualOnly, examFreqOnly: prefs.examFreqOnly, studyFilter: prefs.studyFilter, wordListId: activeWordList,
    cefrMap, bilingualWords, resolveExampleFa: (ex) => resolveAnyExampleFa(ex, data),
    isExamFrequent: (w) => isOverlapHighFrequencyExam(bookId, getOverlapSummaryForWord(overlapMap, w)),
    isInWordList: (w) => isInFolder(activeWordList, w), isLearned: (w) => learned.has(w), isReviewing: (w) => Boolean(srsMap[w] && srsMap[w]!.reps > 0), isStarred,
  }), [dictionary, activeQuery, activeLesson, prefs, activeWordList, cefrMap, bilingualWords, data, bookId, overlapMap, isInFolder, learned, srsMap, isStarred]);

  const fuzzySuggestions = useMemo(() => (filtered.length === 0 && activeQuery.trim().length >= 2 ? suggestFuzzyBookMatches(dictionary, activeQuery, 3) : []), [filtered.length, activeQuery, dictionary]);
  const stableKeys = useMemo(() => buildStableEntryKeys(filtered, buildDictEntryKey), [filtered]);
  const rows = useMemo(() => {
    const out: { item: DictEntry; key: string }[][] = [];
    for (let i = 0; i < filtered.length; i += cols) out.push(filtered.slice(i, i + cols).map((item, offset) => ({ item, key: stableKeys[i + offset] })));
    return out;
  }, [filtered, stableKeys, cols]);

  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: rows.length, getScrollElement: () => parentRef.current, estimateSize: () => 170, overscan: 8,
    getItemKey: (i) => rows[i].map((cell) => cell.key).join("||"),
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex flex-wrap items-center gap-2 text-base font-black">
            <BookOpen size={17} className="text-primary" aria-hidden />
            <span>{isSynthesizedFromVocab ? "مرور واژگان و عبارات کلیدی" : "مرور دیکشنری"}</span>
            <span className="text-xs font-bold text-primary">· {formatBookBadgeLabel(bookId)}</span>
          </h2>
          <p className="text-xs text-muted-foreground tabular-nums">
            نمایش {filtered.length.toLocaleString("fa-IR")} از {dictionary.length.toLocaleString("fa-IR")} مدخل — روی هر واژه یا کلمهٔ داخل مثال بزنید.
          </p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={activeQuery} onChange={(e) => setQueryState({ bookId, value: e.target.value })}
            placeholder="فیلتر در این کتاب (انگلیسی یا فارسی)…" aria-label="فیلتر در این کتاب"
            className="min-h-10 rounded-md bg-card pr-9 pl-8 text-xs sm:min-h-9" dir={isLatinQuery ? "ltr" : "rtl"}
          />
          {activeQuery && (
            <button type="button" onClick={() => setQueryState({ bookId, value: "" })} aria-label="پاک کردن فیلتر" className="absolute left-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
              <X size={13} aria-hidden />
            </button>
          )}
        </div>
      </div>

      <BookDictFilterBar
        lessons={lessons} activeLesson={activeLesson} activePos={prefs.pos} activeCefr={prefs.cefr}
        activeStudy={prefs.studyFilter} wordLists={wordLists} activeWordList={activeWordList} bilingualOnly={prefs.bilingualOnly} examFreqOnly={prefs.examFreqOnly} activeSort={prefs.sortBy} showImages={showImages}
        showExampleFa={prefs.showExampleFa} recallBlur={studyPrefs.recallBlur} filteredCount={filtered.length} totalCount={dictionary.length}
        onChangeLesson={(lesson) => updateDictGridPrefs({ lesson })} onChangePos={(pos) => updateDictGridPrefs({ pos })}
        onChangeCefr={(cefr) => updateDictGridPrefs({ cefr })} onChangeStudy={(studyFilter) => updateDictGridPrefs({ studyFilter })}
        onChangeWordList={(wordListId) => updateDictGridPrefs({ wordListId })} onToggleBilingual={() => updateDictGridPrefs({ bilingualOnly: !prefs.bilingualOnly })}
        onToggleExamFreq={() => updateDictGridPrefs({ examFreqOnly: !prefs.examFreqOnly })} onToggleImages={() => setShowImages(!showImages)}
        onToggleExampleFa={() => updateDictGridPrefs({ showExampleFa: !prefs.showExampleFa })} onToggleRecallBlur={() => updateExampleStudyPrefs({ recallBlur: !studyPrefs.recallBlur })}
        onToggleSort={() => updateDictGridPrefs({ sortBy: prefs.sortBy === "lesson" ? "alpha" : "lesson" })} onResetFilters={() => { resetDictGridPrefs(); setQueryState({ bookId, value: "" }); }}
      />

      {filtered.length === 0 ? (
        <div className="rounded-xl border bg-card/40 p-6 text-center text-xs text-muted-foreground">
          <p>مدخلی در این کتاب با فیلترهای انتخاب‌شده یافت نشد؛ از نوار «واژه‌یاب جامع» در بالای صفحه برای جست‌وجوی آزاد استفاده کنید.</p>
          <FuzzySuggestionBanner suggestions={fuzzySuggestions} onPick={(w) => { setQueryState({ bookId, value: w }); onInspectWord(w); }} />
        </div>
      ) : (
        <div ref={parentRef} className="h-[calc(100dvh-260px)] max-h-[640px] min-h-[340px] overflow-y-auto rounded-xl border bg-card/40 px-3 pt-3">
          <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
            {virtualizer.getVirtualItems().map((virtualRow) => (
              <div key={virtualRow.key} data-index={virtualRow.index} ref={virtualizer.measureElement} className="absolute top-0 left-0 grid w-full gap-3 pb-3" style={{ transform: `translateY(${virtualRow.start}px)`, gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
                {rows[virtualRow.index].map(({ item: d, key }) => {
                  const lvl = cefrMap.get((cleanHeadword(d.word) || d.word).toLowerCase());
                  const isExam = isOverlapHighFrequencyExam(bookId, getOverlapSummaryForWord(overlapMap, d.word));
                  return (
                    <Card key={key} className="border-muted transition-colors hover:border-primary/35">
                      <CardContent className="space-y-2 p-3.5">
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button type="button" onClick={() => onInspectWord(d.word)} dir="ltr" className="font-en text-[15px] font-black text-primary hover:underline">{d.word}</button>
                              {d.phonetic && <span dir="ltr" className="font-en text-[11px] text-muted-foreground">{d.phonetic}</span>}
                              {d.pos && <span dir="ltr" className="font-en text-[11px] italic text-muted-foreground">· {d.pos}</span>}
                              {lvl && <span dir="ltr" className="font-en rounded bg-primary/10 px-1 text-[11px] font-bold text-primary">{lvl}</span>}
                              {isExam && <span className="rounded-sm border border-amber-500/40 bg-amber-500/12 px-1.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-200">پرتکرار امتحانی</span>}
                              <SpeakButton text={d.word} className="mr-auto" showSlow />
                            </div>
                            <p dir={isSynthesizedFromVocab ? "rtl" : "ltr"} className={cn("text-[12.5px] leading-5 text-foreground", isSynthesizedFromVocab ? "font-semibold" : "font-en")}>{d.definition}</p>
                          </div>
                          <VocabIllustration word={d.word} meaningFa={resolveDictEntryMeaningFa(d, vocabMeaningMap, isSynthesizedFromVocab)} size="xs" />
                        </div>
                        {d.examples.length > 0 && (
                          <div className="space-y-1.5 border-t pt-2">
                            {d.examples.map((ex, k) => {
                              const fa = prefs.showExampleFa ? resolveAnyExampleFa(ex, data) : undefined;
                              return (
                                <div key={k} className="space-y-1">
                                  <p dir="ltr" className="font-en flex items-start gap-1.5 text-[11.5px] leading-4 text-muted-foreground">
                                    <Quote size={10} className="mt-0.5 shrink-0 text-primary/50" aria-hidden />
                                    <ClickableExampleText headword={d.word} en={ex} onSelectWord={onInspectWord} />
                                  </p>
                                  {fa && <RecallableTranslation fa={fa} recallBlur={studyPrefs.recallBlur} className="pr-4" />}
                                </div>
                              );
                            })}
                          </div>
                        )}
                        <div className="flex items-center justify-between border-t pt-2">
                          <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">{d.lessonLabel || `درس ${d.lesson.toLocaleString("fa-IR")}`}</span>
                          <button type="button" onClick={() => onInspectWord(d.word)} className="inline-flex min-h-8 items-center gap-1 text-[11px] font-bold text-primary hover:underline"><span>مدخل جامع و مترادف‌ها</span><ArrowUpLeft size={12} aria-hidden /></button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
