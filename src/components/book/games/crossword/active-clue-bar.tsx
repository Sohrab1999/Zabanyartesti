"use client";

import { memo } from "react";
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum } from "@/lib/utils";
import { SpeakButton } from "../../speak-button";
import { VocabIllustration } from "../../atlas/vocab-illustration";
import type { Placement } from "./generator";

interface ActiveClueBarProps {
  currentWord: Placement;
  isSolved: boolean;
  showIllustration: boolean;
  canStepClues: boolean;
  clueIndexLabel?: string;
  onStepClue: (delta: 1 | -1) => void;
}

/**
 * نوار سرنخ فعال جدول متقاطع (TASK-012 & TASK-013):
 * نمایش کامل سرنخ تا ۲ خط (`line-clamp-2`) با تایپوگرافی ≥12px،
 * دکمه‌های لمسی سرنخ قبلی/بعدی (`44×44px`) و `<SpeakButton size="md">` برای واژهٔ حل‌شده.
 */
export const ActiveClueBar = memo(function ActiveClueBar({
  currentWord,
  isSolved,
  showIllustration,
  canStepClues,
  clueIndexLabel,
  onStepClue,
}: ActiveClueBarProps) {
  return (
    <div
      data-cw-clue-bar
      className="flex min-w-0 items-center justify-between gap-2 rounded-2xl border border-primary/30 bg-primary/8 px-2.5 py-2 sm:gap-2.5 sm:px-3"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={!canStepClues}
        onClick={() => onStepClue(-1)}
        aria-label="سرنخ قبلی"
        title="سرنخ قبلی (Shift+Tab)"
        className="h-11 min-h-11 w-11 min-w-11 shrink-0 rounded-xl hover:bg-primary/15"
      >
        <ChevronRight size={18} aria-hidden />
      </Button>

      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        {showIllustration && (
          <div className="shrink-0" data-cw-illustration>
            <VocabIllustration
              word={currentWord.raw}
              meaningFa={currentWord.meaning}
              size="xs"
              enableZoom
            />
          </div>
        )}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary px-2 py-1 font-en text-xs font-black text-primary-foreground"
            aria-label={
              currentWord.dir === "across"
                ? `افقی شماره ${faNum(currentWord.num)}`
                : `عمودی شماره ${faNum(currentWord.num)}`
            }
          >
            {currentWord.dir === "across" ? (
              <ArrowRight size={12} aria-hidden />
            ) : (
              <ArrowDown size={12} aria-hidden />
            )}
            {currentWord.num}
          </span>
          <p className="line-clamp-2 min-w-0 flex-1 text-xs leading-5 font-bold sm:text-sm">
            {currentWord.meaning}
            <span className="mr-1.5 text-xs font-normal text-muted-foreground">
              ({faNum(currentWord.word.length)} حرف
              {clueIndexLabel ? ` · ${clueIndexLabel}` : ""})
            </span>
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {isSolved && (
          <SpeakButton
            text={currentWord.raw}
            size="md"
            label={`تلفظ ${currentWord.raw}`}
          />
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={!canStepClues}
          onClick={() => onStepClue(1)}
          aria-label="سرنخ بعدی"
          title="سرنخ بعدی (Tab)"
          className="h-11 min-h-11 w-11 min-w-11 shrink-0 rounded-xl hover:bg-primary/15"
        >
          <ChevronLeft size={18} aria-hidden />
        </Button>
      </div>
    </div>
  );
});
