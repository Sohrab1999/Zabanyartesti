"use client";

import { memo, useMemo } from "react";
import { CheckCircle2, Eraser, Lightbulb, Pause, Play, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, faNum } from "@/lib/utils";
import type { CrosswordPuzzle, Placement } from "./generator";
import { orderCrosswordClues } from "./clue-navigation";
import { ActiveClueBar } from "./active-clue-bar";
import { CrosswordBoard } from "./crossword-board";
import { ClueListCard } from "./clue-list-card";

interface PlayingViewProps {
  puzzle: CrosswordPuzzle;
  paused: boolean;
  resume: () => void;
  currentWord: Placement | null;
  solved: Set<number>;
  showIllustration: boolean;
  hints: number;
  maxHints: number | null;
  cursor: [number, number] | null;
  activeWordCells: Set<string>;
  lockedCells: Set<string>;
  wrongCells: Set<string>;
  cascadeCells: Map<string, number>;
  inputs: Record<string, string>;
  canUndo: boolean;
  canClearWord: boolean;
  selectCell: (r: number, c: number) => void;
  typeChar: (ch: string) => void;
  backspace: () => void;
  checkCurrentWord: () => void;
  revealHint: () => void;
  undoLast: () => void;
  clearCurrentWord: () => void;
  selectClue: (p: Placement) => void;
  stepClue: (delta: 1 | -1) => void;
}

export const PlayingView = memo(function PlayingView({
  puzzle, paused, resume, currentWord, solved, showIllustration, hints, maxHints,
  cursor, activeWordCells, lockedCells, wrongCells, cascadeCells, inputs, canUndo, canClearWord,
  selectCell, typeChar, backspace, checkCurrentWord, revealHint, undoLast, clearCurrentWord, selectClue, stepClue,
}: PlayingViewProps) {
  const orderedClues = useMemo(() => orderCrosswordClues(puzzle), [puzzle]);
  const acrossClues = useMemo(() => orderedClues.filter((p) => p.dir === "across"), [orderedClues]);
  const downClues = useMemo(() => orderedClues.filter((p) => p.dir === "down"), [orderedClues]);
  const remainingHints = maxHints === null ? null : Math.max(0, maxHints - hints);
  const hintsExhausted = remainingHints !== null && remainingHints <= 0;
  const activeIdx = currentWord ? orderedClues.findIndex((p) => p.id === currentWord.id) : -1;
  const clueIndexLabel =
    activeIdx >= 0 ? `${faNum(activeIdx + 1)}/${faNum(orderedClues.length)}` : undefined;

  const actionToolbar = useMemo(() => (
    <div data-cw-toolbar className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
      <Button variant="outline" onClick={checkCurrentWord} className="h-11 min-h-11 gap-1.5 px-3 text-xs sm:px-3.5">
        <CheckCircle2 size={14} aria-hidden />
        بررسی این واژه
      </Button>
      <Button
        variant="outline"
        onClick={revealHint}
        disabled={hintsExhausted}
        data-cw-hint-btn
        className="h-11 min-h-11 gap-1.5 border-amber-500/40 px-3 text-xs text-amber-600 hover:bg-amber-500/10 disabled:opacity-50 sm:px-3.5 dark:text-amber-400"
      >
        <Lightbulb size={14} aria-hidden />
        {remainingHints === null
          ? "کشف یک حرف (راهنما)"
          : `کشف یک حرف (${faNum(remainingHints)}/${faNum(maxHints!)})`}
      </Button>
      <Button
        variant="outline"
        onClick={undoLast}
        disabled={!canUndo}
        data-cw-undo-btn
        title="واگرد (Ctrl+Z)"
        aria-label="واگرد آخرین تغییر"
        className="h-11 min-h-11 gap-1.5 px-3 text-xs disabled:opacity-50 sm:px-3.5"
      >
        <Undo2 size={14} aria-hidden />
        واگرد
      </Button>
      <Button
        variant="outline"
        onClick={clearCurrentWord}
        disabled={!canClearWord}
        data-cw-clear-btn
        aria-label="پاک‌سازی حروف قفل‌نشدهٔ واژهٔ فعلی"
        className="h-11 min-h-11 gap-1.5 px-3 text-xs disabled:opacity-50 sm:px-3.5"
      >
        <Eraser size={14} aria-hidden />
        پاک‌سازی واژه
      </Button>
    </div>
  ), [checkCurrentWord, revealHint, hintsExhausted, remainingHints, maxHints, undoLast, canUndo, clearCurrentWord, canClearWord]);

  return (
    <div className="relative">
      <div className={cn("space-y-2.5", paused && "pointer-events-none blur-sm")} aria-hidden={paused}>
        {currentWord && (
          <ActiveClueBar
            currentWord={currentWord}
            isSolved={solved.has(currentWord.id)}
            showIllustration={showIllustration}
            canStepClues={orderedClues.length > 1}
            clueIndexLabel={clueIndexLabel}
            onStepClue={stepClue}
          />
        )}

        <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1fr_280px]">
          <div className="min-w-0">
            <CrosswordBoard
              puzzle={puzzle}
              cursor={cursor}
              activeWordCells={activeWordCells}
              lockedCells={lockedCells}
              wrongCells={wrongCells}
              cascadeCells={cascadeCells}
              inputs={inputs}
              toolbar={actionToolbar}
              selectCell={selectCell}
              typeChar={typeChar}
              backspace={backspace}
            />
          </div>

          <div className="min-w-0 space-y-2.5 lg:max-h-[calc(100dvh-14.5rem)] lg:overflow-y-auto lg:pl-0.5">
            <ClueListCard
              dirKey="across" label="افقی (Across)" list={acrossClues}
              currentWordId={currentWord?.id ?? null} solved={solved} selectClue={selectClue}
            />
            <ClueListCard
              dirKey="down" label="عمودی (Down)" list={downClues}
              currentWordId={currentWord?.id ?? null} solved={solved} selectClue={selectClue}
            />
          </div>
        </div>
      </div>

      {paused && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/80 backdrop-blur-sm">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Pause size={26} aria-hidden />
          </span>
          <p className="text-sm font-black">بازی متوقف شد</p>
          <Button onClick={resume} className="h-11 gap-2">
            <Play size={16} aria-hidden />
            ادامهٔ بازی
          </Button>
        </div>
      )}
    </div>
  );
});
