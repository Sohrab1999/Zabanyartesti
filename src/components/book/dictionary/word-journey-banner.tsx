"use client";

import { ArrowLeft, Award, Route } from "lucide-react";
import type { WordJourneyAnalysis } from "@/lib/dictionary/word-journey";
import { cn } from "@/lib/utils";

/** نشان جمع‌وجور «واژهٔ پرتکرار امتحانی» ویژهٔ واژگان مشترک در چند پایه یا ۳+ کتاب */
export function ExamFrequencyBadge({
  label,
  compact = false,
}: {
  label?: string;
  compact?: boolean;
}) {
  if (!label) return null;
  return (
    <span
      title="این واژه در چند پایهٔ درسی یا حداقل ۳ کتاب تکرار شده و برای امتحانات بسیار مهم است"
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/12 font-bold text-amber-800 dark:border-amber-400/35 dark:text-amber-200",
        compact ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-0.5 text-[11px]",
      )}
    >
      <Award size={12} className="shrink-0" aria-hidden />
      <span>{label}</span>
    </span>
  );
}

/** نوار بصری مسیر رشد واژه در پایه‌های درسی و کتاب‌های مکمل (پایه ۷ ← ۱۲ ← Steps) */
export function WordJourneyTrack({
  journey,
  activeBookId,
}: {
  journey: WordJourneyAnalysis;
  activeBookId?: string | null;
}) {
  if (journey.journeySteps.length < 2) return null;
  return (
    <div
      aria-label="مسیر رشد واژه در کتاب‌ها"
      className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border/65 bg-muted/25 px-2.5 py-1.5 text-[11px]"
    >
      <span className="inline-flex items-center gap-1 font-bold text-muted-foreground">
        <Route size={12} className="text-primary" aria-hidden />
        <span>مسیر رشد:</span>
      </span>
      {journey.journeySteps.map((step, idx) => (
        <span key={step.bookId} className="inline-flex items-center gap-1">
          {idx > 0 && <ArrowLeft size={10} className="text-muted-foreground/70" aria-hidden />}
          <span
            className={cn(
              "rounded-sm px-1.5 py-0.5 font-bold",
              activeBookId === step.bookId
                ? "bg-primary/15 text-primary"
                : step.isSchoolGrade
                  ? "bg-card text-foreground"
                  : "bg-muted/70 text-muted-foreground",
            )}
          >
            {step.shortLabel}
          </span>
        </span>
      ))}
    </div>
  );
}
