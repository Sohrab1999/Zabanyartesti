"use client";

import { CheckCircle2, ClipboardList, RotateCcw, Target, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";
import { SpeakButton } from "../speak-button";
import { ClickableEnText } from "../word-lookup";
import type { DrillItem } from "./use-error-analysis";

export interface ErrorDrillCardProps {
  current?: DrillItem;
  drillIdx: number;
  total: number;
  pick: number | null;
  answered: boolean;
  finished: boolean;
  correctCount: number;
  canAdvance: boolean;
  advanceLabel: string;
  onAnswer: (choice: number) => void;
  onAdvance: () => void;
  onRestartDrill: () => void;
  onGoQuiz?: () => void;
}

export function ErrorDrillCard(p: ErrorDrillCardProps) {
  if (p.finished) {
    return (
      <div className="space-y-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
        <p className="flex items-center justify-center gap-2 text-sm font-black tabular-nums text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 size={16} aria-hidden />
          <span>پایان تمرین — {faNum(p.correctCount)} از {faNum(p.total)} درست</span>
        </p>
        <p className="text-xs leading-6 text-muted-foreground">
          {p.correctCount === p.total
            ? "عالی! الگوی خطا را گرفتی — حالا در آزمون اصلی محکش بزن."
            : "خوب بود! نکتهٔ طلایی بالا را مرور کن و همین تمرین را دوباره بزن."}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {p.onGoQuiz && (
            <Button type="button" size="sm" className="min-h-10 gap-1.5 rounded-xl px-4 text-xs font-bold" onClick={p.onGoQuiz}>
              <ClipboardList size={14} aria-hidden />
              تمرین بیشتر در آزمون
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" className="min-h-10 gap-1.5 rounded-xl px-4 text-xs font-bold" onClick={p.onRestartDrill}>
            <RotateCcw size={14} aria-hidden />
            تکرار همین تمرین
          </Button>
        </div>
      </div>
    );
  }

  const { current, drillIdx, total, pick, answered } = p;
  if (!current) return null;

  return (
    <div className="rounded-2xl border border-primary/20 bg-card p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-black text-foreground">
          <Target size={14} className="text-primary" aria-hidden />
          <span>تمرین اختصاصی</span>
        </p>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold tabular-nums text-muted-foreground">
            {faNum(drillIdx + 1)} از {faNum(total)}
          </span>
          <SpeakButton text={current.text} size="sm" label="شنیدن متن سؤال تمرین" />
        </div>
      </div>

      <p
        dir="ltr"
        className="mt-3 break-words rounded-xl bg-muted/50 p-3 text-left font-en text-[14px] font-semibold leading-7 text-foreground"
      >
        <ClickableEnText text={current.text} />
      </p>

      <div className="mt-3 grid gap-2 sm:grid-cols-2" role="group" aria-label={`گزینه‌های تمرین ${faNum(drillIdx + 1)}`}>
        {current.options.map((opt, i) => {
          const isCorrect = i === current.answer;
          const isChosen = pick === i;
          return (
            <button
              key={`${drillIdx}-${i}`}
              type="button"
              onClick={() => p.onAnswer(i)}
              disabled={answered}
              aria-pressed={isChosen}
              className={cn(
                "flex min-h-10 w-full items-center gap-2.5 rounded-xl border bg-card px-3 py-2 text-right transition-colors",
                !answered && "hover:border-primary/50 hover:bg-primary/5",
                answered && isCorrect && "border-primary bg-primary/10 shadow-sm",
                answered && isChosen && !isCorrect && "border-destructive bg-destructive/10",
                answered && !isChosen && !isCorrect && "opacity-55",
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold tabular-nums",
                  answered && isCorrect && "border-primary text-primary",
                  answered && isChosen && !isCorrect && "border-destructive text-destructive",
                  (!answered || (!isCorrect && !isChosen)) && "border-muted-foreground/30 text-muted-foreground",
                )}
              >
                {faNum(i + 1)}
              </span>
              <span
                dir="ltr"
                className={cn(
                  "font-en flex-1 text-left text-[13.5px] leading-6",
                  answered && isCorrect && "font-bold text-primary",
                  answered && isChosen && !isCorrect && "text-destructive",
                )}
              >
                {opt}
              </span>
              {answered && isCorrect && <CheckCircle2 size={16} className="shrink-0 text-primary" aria-hidden />}
              {answered && isChosen && !isCorrect && <XCircle size={16} className="shrink-0 text-destructive" aria-hidden />}
            </button>
          );
        })}
      </div>

      {answered && current.explain && (
        <p role="status" className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs leading-6">
          {current.explain}
        </p>
      )}

      {p.canAdvance && (
        <Button type="button" className="mt-3 min-h-11 w-full gap-2 rounded-xl" onClick={p.onAdvance}>
          {p.advanceLabel}
        </Button>
      )}
    </div>
  );
}
