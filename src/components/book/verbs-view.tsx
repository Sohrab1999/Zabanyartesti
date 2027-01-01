"use client";

import { useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { GraduationCap, Repeat, RotateCcw, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { faNum } from "@/lib/class-store";
import { useBook, useBookData } from "@/lib/book-context";
import { requestView } from "@/lib/nav-store";
import { useCrossBookJumpEffect } from "@/lib/cross-book-jump";
import { resolveBookVerbs } from "@/lib/grammar-verbs-synthesizer";
import { classifyIrregularVerbPattern } from "./grammar/grammar-prefs";
import type { VerbMasteryStatus, VerbPatternFilter } from "./grammar/grammar-state-model";
import { recordVerbMastery, updateGrammarStudioPrefs, useGrammarStudioState } from "./grammar/grammar-studio-store";
import { buildVerbDrillQueue } from "./grammar/verb-drill-logic";
import { VerbDrillPanel } from "./grammar/verb-drill-panel";
import { VERB_GRID_COLS, VerbTableRow } from "./grammar/verb-table-row";
import { VerbToolbar, type VerbsLabMode } from "./grammar/verb-toolbar";

export function VerbsView() {
  const { bookId } = useBook();
  const data = useBookData();
  const studioState = useGrammarStudioState();
  const [scopedBookId, setScopedBookId] = useState<string | null>(bookId);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<VerbsLabMode>("table");
  const [weakOnly, setWeakOnly] = useState(false);
  const [roundSize, setRoundSize] = useState<5 | 10>(5);
  const [revealedVerbs, setRevealedVerbs] = useState<Record<string, boolean>>({});

  if (scopedBookId !== bookId) { setScopedBookId(bookId); setQuery(""); }

  useCrossBookJumpEffect(bookId, "verbs", (intent) => {
    setMode("table");
    setWeakOnly(false);
    if (studioState.verbPatternFilter !== "all") updateGrammarStudioPrefs({ verbPatternFilter: "all" });
    if (intent.word) setQuery(intent.word);
  });

  const activeQuery = scopedBookId === bookId ? query : "";
  const allVerbs = useMemo(() => resolveBookVerbs(data.verbs).verbs, [data.verbs]);
  const verbsWithPattern = useMemo(() => allVerbs.map((v) => ({ ...v, pattern: classifyIrregularVerbPattern(v) })), [allVerbs]);
  const masteredSet = useMemo(() => new Set(studioState.masteredVerbs), [studioState.masteredVerbs]);
  const weakSet = useMemo(() => new Set(studioState.weakVerbs), [studioState.weakVerbs]);

  const { patternCounts, weakCountInBook, masteredCountInBook } = useMemo(() => {
    const counts: Record<VerbPatternFilter, number> = { all: verbsWithPattern.length, AAA: 0, ABB: 0, ABA: 0, ABC: 0 };
    let weak = 0; let mastered = 0;
    for (const v of verbsWithPattern) {
      counts[v.pattern] += 1;
      const key = v.base.toLowerCase();
      if (weakSet.has(key)) weak += 1;
      if (masteredSet.has(key)) mastered += 1;
    }
    return { patternCounts: counts, weakCountInBook: weak, masteredCountInBook: mastered };
  }, [verbsWithPattern, weakSet, masteredSet]);

  const filtered = useMemo(() => {
    const q = activeQuery.trim().toLowerCase();
    return verbsWithPattern.filter((v) => {
      if (studioState.verbPatternFilter !== "all" && v.pattern !== studioState.verbPatternFilter) return false;
      if (weakOnly && !weakSet.has(v.base.toLowerCase())) return false;
      if (!q) return true;
      return v.base.toLowerCase().includes(q) || v.past.toLowerCase().includes(q) || v.participle.toLowerCase().includes(q) || v.meaning.includes(activeQuery.trim());
    });
  }, [verbsWithPattern, activeQuery, studioState.verbPatternFilter, weakOnly, weakSet]);

  const drillQueue = useMemo(
    () => buildVerbDrillQueue(allVerbs, { patternFilter: studioState.verbPatternFilter, weakVerbs: studioState.weakVerbs, masteredVerbs: studioState.masteredVerbs, weakOnly, size: roundSize }),
    [allVerbs, studioState.verbPatternFilter, studioState.weakVerbs, studioState.masteredVerbs, weakOnly, roundSize],
  );

  const parentRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: filtered.length, getScrollElement: () => parentRef.current, estimateSize: () => 58, overscan: 8, getItemKey: (i) => `${filtered[i].base}-${i}`,
  });

  const getVerbStatus = (base: string): VerbMasteryStatus => {
    const key = base.toLowerCase();
    return masteredSet.has(key) ? "mastered" : weakSet.has(key) ? "weak" : "neutral";
  };

  function cycleVerbStatus(base: string) {
    const cur = getVerbStatus(base);
    recordVerbMastery(base, cur === "neutral" ? "mastered" : cur === "mastered" ? "weak" : "neutral");
  }

  function resetAllFilters() {
    setQuery(""); setWeakOnly(false); updateGrammarStudioPrefs({ verbPatternFilter: "all" });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-black"><Repeat size={20} className="text-primary" aria-hidden /> آزمایشگاه افعال بی‌قاعده</h1>
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">{faNum(allVerbs.length)} فعل بی‌قاعده · جدول الگویی ۴حالته و تمرین فعال تایپی.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => requestView("grammar")} className="min-h-10 gap-1.5 rounded-lg text-xs font-bold sm:h-9 sm:min-h-0">
            <GraduationCap size={14} className="text-primary" aria-hidden /> درسنامه‌های گرامر
          </Button>
          {mode === "table" && (
            <div className="relative w-full sm:w-64">
              <Search size={15} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                value={activeQuery} onChange={(e) => setQuery(e.target.value)} placeholder="جستجو (go / went / رفتن)"
                className="min-h-10 bg-card pe-8 ps-9 text-xs sm:h-9 sm:min-h-0" aria-label="جستجوی فعل" enterKeyHint="search" autoCapitalize="none" autoCorrect="off" spellCheck={false}
              />
              {activeQuery && (
                <button type="button" onClick={() => setQuery("")} aria-label="پاک کردن جستجو" className="absolute end-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
                  <X size={13} aria-hidden />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <VerbToolbar
        mode={mode} onModeChange={setMode} patternFilter={studioState.verbPatternFilter}
        onPatternChange={(verbPatternFilter) => updateGrammarStudioPrefs({ verbPatternFilter })} patternCounts={patternCounts}
        maskMode={studioState.verbMaskMode} onMaskChange={(verbMaskMode) => { setRevealedVerbs({}); updateGrammarStudioPrefs({ verbMaskMode }); }}
        weakOnly={weakOnly} onToggleWeakOnly={() => setWeakOnly((w) => !w)}
        weakCount={weakCountInBook} masteredCount={masteredCountInBook} totalCount={allVerbs.length}
      />

      {mode === "drill" ? (
        <VerbDrillPanel key={`${bookId ?? ""}:${studioState.verbPatternFilter}:${weakOnly}:${roundSize}`} queue={drillQueue} roundSize={roundSize} onChangeRoundSize={setRoundSize} onExitToTable={() => setMode("table")} />
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="space-y-3 p-8 text-center">
            <p className="text-sm font-bold text-foreground">
              {weakOnly && weakCountInBook === 0 ? "هنوز فعلی در فهرست «افعال سخت من» ثبت نشده است." : "هیچ فعلی با جست‌وجو و فیلترهای فعلی پیدا نشد."}
            </p>
            <Button type="button" variant="outline" size="sm" onClick={resetAllFilters} className="min-h-10 gap-1.5 rounded-lg text-xs font-bold sm:h-9 sm:min-h-0">
              <RotateCcw size={13} aria-hidden /> پاک کردن جست‌وجو و فیلترها
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div ref={parentRef} className="h-[min(600px,62dvh)] min-h-[320px] overflow-y-auto">
              <div className="sticky top-0 z-10 border-b bg-card">
                <div className={`grid h-10 items-center ${VERB_GRID_COLS}`}>
                  <div className="text-center text-xs font-bold">#</div>
                  <div className="px-2 text-left text-xs font-bold">شکل اول</div>
                  <div className="hidden px-2 text-left text-xs font-bold md:block">شکل دوم (گذشته)</div>
                  <div className="hidden px-2 text-left text-xs font-bold md:block">شکل سوم (p.p)</div>
                  <div className="px-2 text-right text-xs font-bold">معنی</div>
                  <div className="px-2 text-center text-xs font-bold">وضعیت / صدا</div>
                </div>
              </div>
              <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
                {virtualizer.getVirtualItems().map((virtualRow) => {
                  const v = filtered[virtualRow.index];
                  const qNorm = activeQuery.trim().toLowerCase();
                  const isExactHit = qNorm.length > 0 && (v.base.toLowerCase() === qNorm || v.past.toLowerCase() === qNorm || v.participle.toLowerCase() === qNorm);
                  return (
                    <VerbTableRow
                      key={virtualRow.key} verb={v} rowIndex={virtualRow.index} startY={virtualRow.start}
                      maskMode={studioState.verbMaskMode} isRevealed={studioState.verbMaskMode === "none" || Boolean(revealedVerbs[v.base])}
                      isExactHit={isExactHit} status={getVerbStatus(v.base)}
                      onToggleReveal={() => setRevealedVerbs((p) => ({ ...p, [v.base]: !p[v.base] }))}
                      onCycleStatus={() => cycleVerbStatus(v.base)} measureRef={virtualizer.measureElement}
                    />
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
