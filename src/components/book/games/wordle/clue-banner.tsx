"use client";

import { memo } from "react";
import { Lightbulb } from "lucide-react";
import { SpeakButton } from "@/components/book/speak-button";
import type { VocabEntry } from "@/data/types";
import { VocabIllustration } from "../../atlas/vocab-illustration";

interface WordleClueBannerProps {
  isDaily: boolean;
  committedCount: number;
  answerEntry: VocabEntry | null;
}

/**
 * نوار سرنخ پس از حدس سوم در وردل ویژن:
 * - از حدس ۳: تصویر و معنی فارسی واژه.
 * - از حدس ۴ فقط در حالت بی‌نهایت (TASK-019 — GROW-005): دکمهٔ اختیاری تلفظ (`SpeakButton md`) بدون برهم‌زدن تعادل چالش روزانه.
 */
export const WordleClueBanner = memo(function WordleClueBanner({
  isDaily,
  committedCount,
  answerEntry,
}: WordleClueBannerProps) {
  if (committedCount < 3 || !answerEntry) return null;
  const showAudioClue = !isDaily && committedCount >= 4;

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 motion-safe:rise-in">
      <VocabIllustration word={answerEntry.word} meaningFa={answerEntry.meaning} size="xs" enableZoom />
      <div className="min-w-0 flex-1 text-right">
        <p className="flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-400">
          <Lightbulb size={12} aria-hidden />
          {showAudioClue ? "سرنخ معنی و تلفظ:" : "سرنخ معنی فارسی:"}
        </p>
        <p className="truncate text-xs font-black text-foreground">{answerEntry.meaning}</p>
      </div>
      {showAudioClue && (
        <SpeakButton
          text={answerEntry.word}
          size="md"
          label="شنیدن تلفظ سرنخ"
          className="shrink-0"
        />
      )}
    </div>
  );
});
