"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import type { QuizQuestionSeed } from "@/data/types";
import { cn, faNum } from "@/lib/utils";
import { describeOpt, type RoundOutcome } from "./engine";

export interface DuelPlayerPadProps {
  playerLabel: string;
  q: QuizQuestionSeed;
  order: readonly number[];
  picked: number | null;
  result: RoundOutcome | null;
  keys: readonly string[];
  isBot: boolean;
  rotated?: boolean;
  compactMobile?: boolean;
  onPick: (displayIdx: number) => void;
}

function padOptionStyle(optIdx: number, answer: number, picked: number | null, result: RoundOutcome | null): string {
  if (result) {
    if (optIdx === answer) return "border-emerald-500 bg-emerald-500/15 font-bold text-emerald-800 dark:text-emerald-200";
    if (picked === optIdx) return "border-rose-500 bg-rose-500/15 font-bold text-rose-700 line-through dark:text-rose-300";
    return "border-border/50 bg-muted/30 text-muted-foreground opacity-65";
  }
  if (picked === optIdx) return "border-emerald-600 bg-emerald-500/15 font-bold text-emerald-800 dark:text-emerald-200";
  return "border-border bg-card text-card-foreground hover:border-emerald-500/50 hover:bg-emerald-500/5";
}

export function DuelPlayerPad({
  playerLabel,
  q,
  order,
  picked,
  result,
  keys,
  isBot,
  rotated = false,
  compactMobile = false,
  onPick,
}: DuelPlayerPadProps) {
  return (
    <div
      data-player-pad={playerLabel}
      data-tabletop-rotated={rotated ? "true" : "false"}
      className={cn(
        "min-w-0 rounded-xl border border-border/70 bg-card/80 transition-transform duration-300",
        compactMobile ? "space-y-1.5 p-2 sm:space-y-2 sm:p-3" : "space-y-2 p-3",
        rotated && "rotate-180 border-amber-500/45 bg-amber-500/[0.04]",
      )}
    >
      {!isBot && (
        <div className="flex min-w-0 items-center justify-between gap-2 text-[11.5px] font-bold sm:text-xs">
          <span className="truncate">{playerLabel}</span>
          {picked !== null && !result && (
            <span className="shrink-0 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">ثبت شد</span>
          )}
        </div>
      )}

      <div
        className={cn(
          "grid min-w-0",
          compactMobile ? "grid-cols-2 gap-1.5 sm:grid-cols-1 sm:gap-2" : "grid-cols-1 gap-2",
        )}
        role="group"
        aria-label={`گزینه‌های ${playerLabel}`}
      >
        {order.map((optIdx, dIdx) => {
          const text = q.options[optIdx] ?? "";
          const isCorrectReveal = result !== null && optIdx === q.answer;
          const isWrongReveal = result !== null && picked === optIdx && optIdx !== q.answer;
          return (
            <button
              key={optIdx}
              type="button"
              dir="ltr"
              lang="en"
              disabled={picked !== null || result !== null}
              aria-label={describeOpt(text, dIdx)}
              onClick={() => onPick(dIdx)}
              className={cn(
                "flex w-full min-w-0 items-center gap-2 rounded-xl border text-left transition-all",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-default",
                compactMobile
                  ? "min-h-11 px-2.5 py-1.5 text-[12.5px] leading-4 sm:min-h-12 sm:px-3.5 sm:py-2.5 sm:text-sm sm:leading-6"
                  : "min-h-12 px-3.5 py-2.5 text-sm leading-6",
                padOptionStyle(optIdx, q.answer, picked, result),
              )}
            >
              {!isCorrectReveal && !isWrongReveal && (
                <kbd className="hidden shrink-0 rounded border border-border/70 bg-muted/60 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground sm:inline-flex">
                  {isBot ? faNum(dIdx + 1) : keys[dIdx]}
                </kbd>
              )}
              <span className="min-w-0 flex-1 break-words font-medium">{text}</span>
              {isCorrectReveal && (
                <CheckCircle2 size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
              )}
              {isWrongReveal && (
                <XCircle size={16} className="shrink-0 text-rose-600 dark:text-rose-400" aria-hidden />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
