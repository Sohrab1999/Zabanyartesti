"use client";

import { ArrowLeft, ArrowRight, BookOpenText, RotateCcw, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum } from "@/lib/class-store";

export interface GrammarTopicNeighbor {
  id: string;
  titleFa: string;
  lesson: number;
}

/**
 * نوار اطلاع‌رسانی آرام حالت «مرور سریع شب امتحان» با دکمهٔ بازگشت به نمای کامل.
 */
export function GrammarCheatSheetNotice({
  totalBlocks,
  onSwitchToFull,
}: {
  totalBlocks: number;
  onSwitchToFull: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/35 px-3.5 py-2.5 text-xs">
      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
        <Zap size={14} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
        <span>مرور سریع شب امتحان · فرمول‌ها، تله‌های امتحانی و مثال‌های شاخص</span>
      </span>
      <button
        type="button"
        onClick={onSwitchToFull}
        className="inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        <BookOpenText size={13} aria-hidden />
        <span>نمای کامل ({faNum(totalBlocks)} بخش)</span>
      </button>
    </div>
  );
}

/**
 * نوار آماده‌باش تمرین در گام پایانی مطالعهٔ گام‌به‌گام با امکان بازگشت به گام اول.
 */
export function GrammarGuidedPracticeBanner({ onBackToFirst }: { onBackToFirst: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border/70 bg-muted/35 px-4 py-3 text-xs">
      <span className="font-semibold text-foreground">
        گام‌های آموزش کامل شد؛ تمرین هدفمند این مبحث در پایین آماده است.
      </span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onBackToFirst}
        className="min-h-10 shrink-0 gap-1.5 whitespace-nowrap rounded-lg text-xs font-bold sm:h-8 sm:min-h-0"
      >
        <RotateCcw size={13} aria-hidden />
        <span>بازگشت به گام ۱</span>
      </Button>
    </div>
  );
}

/**
 * نوار پیمایش کتاب‌مانند «مبحث قبلی / مبحث بعدی» در پایین بوم مطالعهٔ درسنامه.
 */
export function GrammarTopicFooter({
  prevLesson,
  nextLesson,
  onSelectLesson,
}: {
  prevLesson?: GrammarTopicNeighbor | null;
  nextLesson?: GrammarTopicNeighbor | null;
  onSelectLesson?: (id: string) => void;
}) {
  if (!onSelectLesson || (!prevLesson && !nextLesson)) return null;

  return (
    <nav
      aria-label="پیمایش بین مباحث گرامر"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4"
    >
      {prevLesson ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onSelectLesson(prevLesson.id)}
          className="min-h-11 max-w-full gap-1.5 rounded-lg px-2.5 text-xs font-bold text-muted-foreground hover:text-foreground sm:h-9 sm:min-h-0"
        >
          <ArrowRight size={14} className="shrink-0" aria-hidden />
          <span className="truncate">مبحث قبلی: {prevLesson.titleFa}</span>
        </Button>
      ) : (
        <span />
      )}

      {nextLesson && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onSelectLesson(nextLesson.id)}
          className="min-h-11 max-w-full gap-1.5 rounded-lg px-2.5 text-xs font-bold text-primary hover:text-primary sm:h-9 sm:min-h-0"
        >
          <span className="truncate">مبحث بعدی: {nextLesson.titleFa}</span>
          <ArrowLeft size={14} className="shrink-0" aria-hidden />
        </Button>
      )}
    </nav>
  );
}
