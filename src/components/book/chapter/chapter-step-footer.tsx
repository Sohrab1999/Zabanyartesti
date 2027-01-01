"use client";

import { ArrowLeft, CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ChapterMeta } from "@/data/types";
import { cn, faNum } from "@/lib/utils";
import type { ChapterStepId, ChapterStepMeta } from "./chapter-progress";

export function ChapterStepFooter({
  currentStep, stepNumber, totalSteps, isStepDone, nextStep, nextChapter,
  onToggleDone, onNextStep, onOpenChapter,
}: {
  currentStep: ChapterStepMeta | null;
  stepNumber?: number;
  totalSteps?: number;
  isStepDone: boolean;
  nextStep: ChapterStepMeta | null;
  nextChapter: ChapterMeta | null;
  onToggleDone?: (stepId: ChapterStepId) => void;
  onNextStep: (stepId: string) => void;
  onOpenChapter?: (chapterId: number) => void;
}) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card/85 p-4">
      <div className="flex flex-wrap items-center gap-2.5">
        {currentStep && stepNumber !== undefined && totalSteps !== undefined && totalSteps > 0 && (
          <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
            گام {faNum(stepNumber)} از {faNum(totalSteps)}
          </span>
        )}
        {currentStep && onToggleDone ? (
          <Button
            type="button" size="sm" variant={isStepDone ? "secondary" : "outline"}
            onClick={() => onToggleDone(currentStep.id)}
            className={cn(
              "min-h-9 gap-1.5 whitespace-nowrap text-xs font-bold",
              isStepDone && "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
            )}
          >
            {isStepDone ? <CheckCircle2 size={14} aria-hidden /> : <Circle size={14} aria-hidden />}
            {isStepDone ? `گام «${currentStep.label}» تکمیل شد` : `تکمیل گام «${currentStep.label}»`}
          </Button>
        ) : (
          <span className="text-xs font-semibold text-muted-foreground">مسیر گام‌به‌گام این فصل</span>
        )}
      </div>

      <div className="mr-auto flex flex-wrap items-center gap-2">
        {nextStep ? (
          <Button
            type="button" size="sm" className="min-h-9 gap-1.5 whitespace-nowrap text-xs font-bold"
            onClick={() => {
              if (currentStep && !isStepDone && onToggleDone) onToggleDone(currentStep.id);
              onNextStep(nextStep.id);
            }}
          >
            گام بعدی: {nextStep.label} <ArrowLeft size={14} aria-hidden />
          </Button>
        ) : nextChapter && onOpenChapter ? (
          <Button
            type="button" size="sm" className="min-h-9 gap-1.5 whitespace-nowrap text-xs font-bold"
            onClick={() => {
              if (currentStep && !isStepDone && onToggleDone) onToggleDone(currentStep.id);
              onOpenChapter(nextChapter.id);
            }}
          >
            رفتن به {nextChapter.number} ({nextChapter.titleFa}) <ArrowLeft size={14} aria-hidden />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
