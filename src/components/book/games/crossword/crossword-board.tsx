"use client";

import { memo, useCallback, useEffect, useRef, type ReactNode } from "react";
import { Delete } from "lucide-react";
import { cellKey, type CrosswordPuzzle } from "./generator";
import { resolveRovingFocusKey } from "./board-a11y";
import { CrosswordCell } from "./crossword-cell";
import { KB_ROWS } from "./types";

interface CrosswordBoardProps {
  puzzle: CrosswordPuzzle;
  cursor: [number, number] | null;
  activeWordCells: Set<string>;
  lockedCells: Set<string>;
  wrongCells: Set<string>;
  cascadeCells: Map<string, number>;
  inputs: Record<string, string>;
  toolbar?: ReactNode;
  selectCell: (r: number, c: number) => void;
  typeChar: (ch: string) => void;
  backspace: () => void;
}

/** بوم جدول کلمات متقاطع (WAI-ARIA Grid + Roving TabIndex + React.memo) با جایگاه نوار اکشن و کیبورد لمسی */
export const CrosswordBoard = memo(function CrosswordBoard({
  puzzle, cursor, activeWordCells, lockedCells, wrongCells, cascadeCells,
  inputs, toolbar, selectCell, typeChar, backspace,
}: CrosswordBoardProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const selectCellRef = useRef(selectCell);
  useEffect(() => { selectCellRef.current = selectCell; }, [selectCell]);
  const handleSelectCell = useCallback((r: number, c: number) => selectCellRef.current(r, c), []);

  const rovingKey = resolveRovingFocusKey(puzzle, cursor);
  const cellTrack = `clamp(1.75rem, min(calc((100vw - 3.75rem - ${(puzzle.cols - 1) * 4}px) / ${puzzle.cols}), calc((100dvh - 28.5rem - ${(puzzle.rows - 1) * 4}px) / ${puzzle.rows})), 2.45rem)`;

  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl || !rovingKey) return;
    const active = document.activeElement;
    if (!active || !gridEl.contains(active)) return;
    const target = gridEl.querySelector<HTMLButtonElement>(`[data-cw-cell="${rovingKey}"]`);
    if (target && target !== active) target.focus({ preventScroll: true });
  }, [rovingKey]);

  return (
    <div className="min-w-0 space-y-2.5">
      <div className="w-full max-w-full overflow-x-auto pb-0.5">
        <div
          ref={gridRef}
          dir="ltr"
          role="grid"
          aria-label="جدول کلمات متقاطع"
          aria-rowcount={puzzle.rows}
          aria-colcount={puzzle.cols}
          className="mx-auto grid w-fit gap-1 rounded-2xl border bg-muted/40 p-2 shadow-inner"
          style={{ gridTemplateColumns: `repeat(${puzzle.cols}, ${cellTrack})` }}
        >
          {puzzle.grid.map((row, r) => (
            <div key={r} role="row" aria-rowindex={r + 1} className="contents">
              {row.map((cell, c) => {
                const k = cellKey(r, c);
                if (cell.letter === "") {
                  return (
                    <div
                      key={k}
                      aria-hidden="true"
                      className="aspect-square rounded-md bg-foreground/10 dark:bg-foreground/15"
                    />
                  );
                }
                return (
                  <CrosswordCell
                    key={k}
                    row={r}
                    col={c}
                    cellKeyStr={k}
                    cellNum={cell.num}
                    val={inputs[k] ?? ""}
                    isCursor={cursor !== null && cursor[0] === r && cursor[1] === c}
                    isTabbable={k === rovingKey}
                    inActiveWord={activeWordCells.has(k)}
                    isLocked={lockedCells.has(k)}
                    isWrong={wrongCells.has(k)}
                    cascadeDelay={cascadeCells.get(k)}
                    onSelect={handleSelectCell}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {toolbar}

      <div
        dir="ltr"
        role="group"
        aria-label="کیبورد حروف انگلیسی"
        className="mx-auto w-full max-w-md space-y-1.5 select-none"
      >
        {KB_ROWS.map((row, ri) => (
          <div key={ri} className="flex w-full justify-center gap-1">
            {row.map((ch) => (
              <button
                key={ch}
                type="button"
                aria-label={`حرف ${ch}`}
                onClick={() => typeChar(ch)}
                className="flex h-11 min-w-0 flex-1 max-w-9 cursor-pointer items-center justify-center rounded-lg border bg-card font-en text-xs font-black shadow-2xs transition-transform hover:border-primary/50 hover:bg-primary/10 active:scale-90 sm:max-w-10 sm:text-sm lg:h-10"
              >
                {ch}
              </button>
            ))}
            {ri === KB_ROWS.length - 1 && (
              <button
                key="backspace"
                type="button"
                aria-label="پاک کردن حرف"
                onClick={backspace}
                className="flex h-11 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border bg-muted px-2.5 text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive active:scale-90 lg:h-10"
              >
                <Delete size={16} aria-hidden />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
});
