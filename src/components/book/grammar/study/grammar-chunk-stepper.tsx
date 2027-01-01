"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum } from "@/lib/class-store";
import type { StudySection } from "@/lib/grammar-presentation/lesson-chunker";
import { cn } from "@/lib/utils";

export interface GrammarChunkStepperProps {
  sections: readonly StudySection[];
  activeStep: number;
  visitedSteps: ReadonlySet<number>;
  practicePassed: boolean;
  onSelectStep: (stepIndex: number) => void;
}

/**
 * نوار گام‌های کوتاه درسنامه در حالت مطالعهٔ گام‌به‌گام (گام ۱ تا N + گام تمرین)
 * همراه با نوار پیشرفت نرمِ مبتنی بر transform.
 */
export function GrammarChunkStepper({
  sections,
  activeStep,
  visitedSteps,
  practicePassed,
  onSelectStep,
}: GrammarChunkStepperProps) {
  const practiceStepIndex = sections.length;
  const totalSteps = sections.length + 1;
  const ratio = Math.min(1, Math.max(0.08, (activeStep + 1) / totalSteps));
  const activeLabel = sections[activeStep]?.title ?? "تمرین هدفمند";

  return (
    <div data-chunk-stepper="true" className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="font-bold text-foreground tabular-nums">
          گام {faNum(activeStep + 1)} از {faNum(totalSteps)}
        </span>
        <span className="truncate font-medium">{activeLabel}</span>
      </div>

      <div
        aria-hidden="true"
        className="h-1.5 w-full overflow-hidden rounded-full bg-muted/80"
      >
        <div
          className="h-full w-full origin-right rounded-full bg-primary transition-transform duration-200 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>

      <nav
        aria-label="گام‌های مطالعهٔ درسنامه"
        className="flex gap-1.5 overflow-x-auto pb-0.5"
      >
        {sections.map((section, idx) => {
          const isCurrent = activeStep === idx;
          const isVisited = visitedSteps.has(idx) && !isCurrent;
          return (
            <button
              key={section.id}
              type="button"
              aria-current={isCurrent ? "step" : undefined}
              onClick={() => onSelectStep(idx)}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8",
                isCurrent
                  ? "border-primary bg-primary text-primary-foreground"
                  : isVisited
                    ? "border-emerald-500/35 bg-emerald-500/[0.06] text-foreground hover:bg-emerald-500/10"
                    : "border-border/70 bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="font-bold tabular-nums">{faNum(idx + 1)}.</span>
              <span className="max-w-[155px] truncate">{section.title}</span>
            </button>
          );
        })}

        <button
          type="button"
          aria-current={activeStep === practiceStepIndex ? "step" : undefined}
          onClick={() => onSelectStep(practiceStepIndex)}
          className={cn(
            "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8",
            activeStep === practiceStepIndex
              ? "border-primary bg-primary text-primary-foreground"
              : practicePassed
                ? "border-sky-500/35 bg-sky-500/[0.08] text-sky-700 dark:text-sky-300"
                : "border-border/70 bg-card text-muted-foreground hover:text-foreground",
          )}
        >
          {practicePassed ? (
            <CheckCircle2 size={13} aria-hidden />
          ) : (
            <Target size={13} aria-hidden />
          )}
          <span>تمرین</span>
        </button>
      </nav>
    </div>
  );
}

export interface GrammarChunkStepNavProps {
  activeStep: number;
  sectionCount: number;
  nextSectionTitle?: string;
  onPrev: () => void;
  onNext: () => void;
  onEnterPractice: () => void;
}

/**
 * دکمه‌های پیمایش بین بخش‌های متوالی در پایین هر گام از مطالعهٔ گام‌به‌گام.
 */
export function GrammarChunkStepNav({
  activeStep,
  sectionCount,
  nextSectionTitle,
  onPrev,
  onNext,
  onEnterPractice,
}: GrammarChunkStepNavProps) {
  const isFirst = activeStep <= 0;
  const isLastReading = activeStep >= sectionCount - 1;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isFirst}
        onClick={onPrev}
        className="min-h-11 gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-bold sm:h-9 sm:min-h-0"
      >
        <ArrowRight size={14} aria-hidden />
        <span>بخش قبلی</span>
      </Button>

      {isLastReading ? (
        <Button
          type="button"
          size="sm"
          onClick={onEnterPractice}
          className="min-h-11 gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-bold sm:h-9 sm:min-h-0"
        >
          <Target size={14} aria-hidden />
          <span>ورود به تمرین هدفمند</span>
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          onClick={onNext}
          className="min-h-11 gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-bold sm:h-9 sm:min-h-0"
        >
          <span>بخش بعدی</span>
          {nextSectionTitle && (
            <span className="hidden max-w-[150px] truncate font-medium opacity-85 sm:inline">
              · {nextSectionTitle}
            </span>
          )}
          <ArrowLeft size={14} aria-hidden />
        </Button>
      )}
    </div>
  );
}
