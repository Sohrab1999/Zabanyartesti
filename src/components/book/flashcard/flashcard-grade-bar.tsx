"use client";

import { CheckCircle2, Clock, Eye, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatInterval, type SrsGrade } from "@/lib/srs-engine";
import { cn } from "@/lib/utils";

export interface FlashcardGradeBarProps {
  flipped: boolean;
  intervals: [number, number, number];
  suffix?: string;
  suggestedGrade?: SrsGrade | null;
  onToggleFlip: () => void;
  onAnswer: (grade: SrsGrade) => void;
}

/**
 * نوار تصمیم‌گیری ثابت زیر کارت:
 * قبل از چرخش کارت دکمهٔ «مشاهدهٔ معنی و پاسخ (Space)» و پس از چرخش ۳ دکمهٔ نمره‌دهی SM-2 را نمایش می‌دهد.
 * در حالت تست املا، دکمهٔ پیشنهادی با نشانگر ظریف متنی «پیشنهادی» مشخص می‌شود.
 */
export function FlashcardGradeBar({
  flipped,
  intervals,
  suffix = "",
  suggestedGrade = null,
  onToggleFlip,
  onAnswer,
}: FlashcardGradeBarProps) {
  if (!flipped) {
    return (
      <Button
        variant="secondary"
        size="lg"
        onClick={onToggleFlip}
        className="h-13 w-full gap-2 border border-primary/25 text-sm font-black"
      >
        <Eye size={17} className="text-primary" aria-hidden />
        مشاهدهٔ معنی و پاسخ
        <kbd className="hidden rounded border bg-background/80 px-1.5 py-0.5 font-en text-[11px] sm:inline">
          Space
        </kbd>
      </Button>
    );
  }

  const hint = (grade: SrsGrade) =>
    suggestedGrade === grade ? (
      <span className="mr-0.5 text-[11px] font-black underline decoration-dotted underline-offset-2">
        · پیشنهادی
      </span>
    ) : null;

  return (
    <div className="grid grid-cols-3 gap-2">
      <Button
        variant="outline"
        size="lg"
        onClick={() => onAnswer(0)}
        className={cn(
          "flex h-13 flex-col gap-0.5 border-destructive/45 text-destructive hover:bg-destructive/10",
          suggestedGrade === 0 && "bg-destructive/10 ring-2 ring-destructive/50",
        )}
      >
        <span className="flex items-center gap-1 text-[13px] font-black">
          <XCircle size={15} aria-hidden />
          نمی‌دونم
          <kbd className="hidden rounded border px-1 font-en text-[11px] sm:inline">1</kbd>
        </span>
        <span className="block text-[11px] font-medium tabular-nums opacity-90">
          {formatInterval(intervals[0])}
          {suffix}
          {hint(0)}
        </span>
      </Button>
      <Button
        variant="outline"
        size="lg"
        onClick={() => onAnswer(1)}
        className={cn(
          "flex h-13 flex-col gap-0.5 border-amber-500/50 text-amber-600 hover:bg-amber-500/10 dark:text-amber-400",
          suggestedGrade === 1 && "bg-amber-500/10 ring-2 ring-amber-500/55",
        )}
      >
        <span className="flex items-center gap-1 text-[13px] font-black">
          <Clock size={15} aria-hidden />
          سخت
          <kbd className="hidden rounded border px-1 font-en text-[11px] sm:inline">2</kbd>
        </span>
        <span className="block text-[11px] font-medium tabular-nums opacity-90">
          {formatInterval(intervals[1])}
          {suffix}
          {hint(1)}
        </span>
      </Button>
      <Button
        size="lg"
        onClick={() => onAnswer(2)}
        className={cn(
          "flex h-13 flex-col gap-0.5",
          suggestedGrade === 2 && "ring-2 ring-primary ring-offset-2 ring-offset-background",
        )}
      >
        <span className="flex items-center gap-1 text-[13px] font-black">
          <CheckCircle2 size={15} aria-hidden />
          بلد بودم
          <kbd className="hidden rounded border border-primary-foreground/30 px-1 font-en text-[11px] sm:inline">
            3
          </kbd>
        </span>
        <span className="block text-[11px] font-medium tabular-nums opacity-90">
          {formatInterval(intervals[2])}
          {suffix}
          {hint(2)}
        </span>
      </Button>
    </div>
  );
}
