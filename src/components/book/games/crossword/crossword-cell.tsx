"use client";

// ─── سلول اتمیک و مموایزشدهٔ جدول کلمات متقاطع برای جلوگیری از ریرندرهای اضافی هنگام تایپ (PERF-001) ───

import { memo, useCallback } from "react";
import { cn } from "@/lib/utils";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { buildGridCellAriaLabel } from "./board-a11y";

export interface CrosswordCellProps {
  row: number;
  col: number;
  cellKeyStr: string;
  cellNum: number | null;
  val: string;
  isCursor: boolean;
  isTabbable: boolean;
  inActiveWord: boolean;
  isLocked: boolean;
  isWrong: boolean;
  cascadeDelay: number | undefined;
  onSelect: (r: number, c: number) => void;
}

export const CrosswordCell = memo(function CrosswordCell({
  row,
  col,
  cellKeyStr,
  cellNum,
  val,
  isCursor,
  isTabbable,
  inActiveWord,
  isLocked,
  isWrong,
  cascadeDelay,
  onSelect,
}: CrosswordCellProps) {
  const isCascading = cascadeDelay !== undefined;
  const handleClick = useCallback(() => onSelect(row, col), [onSelect, row, col]);

  return (
    <SquashStretchBox tier="small" pulseKey={val || isLocked || isCascading} triggerOnPress>
      <button
        type="button"
        role="gridcell"
        tabIndex={isTabbable ? 0 : -1}
        data-cw-cell={cellKeyStr}
        aria-rowindex={row + 1}
        aria-colindex={col + 1}
        aria-selected={isCursor}
        aria-label={buildGridCellAriaLabel(row, col, cellNum, val)}
        onClick={handleClick}
        style={isCascading ? { animationDelay: `${cascadeDelay}ms` } : undefined}
        className={cn(
          "relative flex aspect-square w-full cursor-pointer select-none items-center justify-center rounded-lg border font-en text-sm font-black transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-base",
          isCascading && "animate-bounce ring-2 ring-emerald-400 shadow-md shadow-emerald-500/35",
          isLocked
            ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
            : isWrong
              ? "match-shake border-destructive bg-destructive/15 text-destructive"
              : isCursor
                ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/30 ring-2 ring-primary/40"
                : inActiveWord
                  ? "border-primary/50 bg-primary/15 text-foreground"
                  : "border-border bg-card text-foreground hover:border-primary/40",
        )}
      >
        {cellNum !== null && (
          <span
            className={cn(
              "pointer-events-none absolute top-0.5 left-1 font-en text-[10px] leading-none font-bold",
              isCursor ? "text-primary-foreground" : "text-foreground/75",
            )}
          >
            {cellNum}
          </span>
        )}
        <span>{val}</span>
      </button>
    </SquashStretchBox>
  );
});
