"use client";

import { Check, RotateCcw, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum } from "@/lib/class-store";
import type { SessionPhase } from "@/lib/grammar-practice/session-engine";
import { cn } from "@/lib/utils";

const PHASE_STEPS: readonly { id: SessionPhase; labelFa: string }[] = [
  { id: "diagnostic", labelFa: "تشخیصی" },
  { id: "practice", labelFa: "تمرین‌ها" },
  { id: "special-case", labelFa: "مورد ویژه" },
  { id: "completed", labelFa: "پایان و بازیابی" },
];

export interface PracticeStageHeaderProps {
  phase: SessionPhase;
  correctCount: number;
  requiredCorrect: number;
  formatsCount: number;
  requiredFormats: number;
  onRestart: () => void;
}

/**
 * هدر و نوار پیشرفت ۴مرحله‌ای پنل تمرین هدفمند (`تشخیصی ← تمرین‌ها ← مورد ویژه ← بازیابی`).
 */
export function PracticeStageHeader({
  phase,
  correctCount,
  requiredCorrect,
  formatsCount,
  requiredFormats,
  onRestart,
}: PracticeStageHeaderProps) {
  const displayPhase: SessionPhase = phase === "remediation" ? "practice" : phase;
  const activeStepIdx = PHASE_STEPS.findIndex((step) => step.id === displayPhase);

  return (
    <header className="space-y-3.5 border-b border-border/60 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[14.5px] font-black text-foreground">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
            <Target size={15} aria-hidden />
          </span>
          <span>تمرین هدفمند و مرحله‌بندی‌شدهٔ مبحث</span>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground tabular-nums">
          <span>درست: {faNum(correctCount)}/{faNum(requiredCorrect)}</span>
          <span aria-hidden="true">·</span>
          <span>قالب: {faNum(formatsCount)}/{faNum(requiredFormats)}</span>
          {phase !== "diagnostic" && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onRestart}
              aria-label="شروع دوبارهٔ تمرین"
              className="h-8 gap-1 rounded-lg px-2 text-xs font-bold text-muted-foreground hover:text-foreground"
            >
              <RotateCcw size={13} aria-hidden />
              <span>از نو</span>
            </Button>
          )}
        </div>
      </div>

      <nav aria-label="مراحل تمرین مبحث" data-practice-stage-bar="true" className="grid grid-cols-4 gap-2">
        {PHASE_STEPS.map((step, idx) => {
          const isDone = idx < activeStepIdx;
          const isCurrent = idx === activeStepIdx;
          return (
            <div key={step.id} aria-current={isCurrent ? "step" : undefined} className="space-y-1.5">
              <div
                className={cn(
                  "h-1.5 w-full rounded-full transition-colors",
                  isDone && "bg-emerald-500/80",
                  isCurrent && "bg-primary",
                  !isDone && !isCurrent && "bg-border/70",
                )}
              />
              <div className="flex items-center gap-1 text-[11px] tabular-nums">
                {isDone ? (
                  <Check size={11} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
                ) : (
                  <span className={cn("font-bold", isCurrent ? "text-primary" : "text-muted-foreground/70")}>
                    {faNum(idx + 1)}.
                  </span>
                )}
                <span
                  className={cn(
                    "truncate",
                    isCurrent && "font-black text-foreground",
                    isDone && "font-bold text-emerald-700 dark:text-emerald-300",
                    !isDone && !isCurrent && "font-medium text-muted-foreground",
                  )}
                >
                  {step.labelFa}
                </span>
              </div>
            </div>
          );
        })}
      </nav>
    </header>
  );
}
