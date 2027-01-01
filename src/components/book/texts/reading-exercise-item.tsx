"use client";

import { CheckCircle2, Eye, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { ReadingExercise } from "@/data/types";
import { SpeakButton } from "../speak-button";
import { ClickableEnText } from "../word-lookup";
import type { ExerciseSelfGrade } from "./texts-prefs";
import { MAX_EXERCISE_DRAFT_LENGTH } from "./texts-state-model";
import { ReadingDraftFeedback } from "./reading-draft-feedback";

type ExerciseItemData = ReadingExercise["items"][number];

interface ReadingExerciseItemProps {
  index: number;
  item: ExerciseItemData;
  highlightTargets: boolean;
  isOpen: boolean;
  draft: string;
  grade?: ExerciseSelfGrade;
  onDraftChange: (value: string) => void;
  onToggleOpen: (forceOpen?: boolean) => void;
  onSetGrade: (grade: ExerciseSelfGrade) => void;
}

export function ReadingExerciseItem({
  index,
  item,
  highlightTargets,
  isOpen,
  draft,
  grade,
  onDraftChange,
  onToggleOpen,
  onSetGrade,
}: ReadingExerciseItemProps) {
  return (
    <li
      className={cn(
        "space-y-2.5 rounded-lg px-2 py-3.5 transition-colors lg:px-3",
        grade === "correct" && "bg-emerald-500/5",
        grade === "review" && "bg-amber-500/5",
      )}
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[11px] font-black text-primary tabular-nums">
          {faNum(index + 1)}
        </span>
        <div dir="ltr" className="min-w-0 flex-1 text-left">
          <ClickableEnText
            text={item.en}
            highlightTargets={highlightTargets}
            className="font-en block max-w-[65ch] text-left text-[14.5px] leading-7 text-foreground lg:text-[15.5px]"
          />
        </div>
      </div>

      {item.fa && (
        <p className="max-w-[65ch] text-[12.5px] leading-6 text-muted-foreground sm:ps-8.5 lg:text-[13.5px]">
          {item.fa}
        </p>
      )}

      <div className="space-y-2 sm:ps-8.5">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            dir={/[A-Za-z]/.test(draft) ? "ltr" : "rtl"}
            maxLength={MAX_EXERCISE_DRAFT_LENGTH}
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onToggleOpen(true);
              }
            }}
            placeholder="پاسخ انگلیسی خود را بنویسید (اختیاری)"
            aria-label={`پیش‌نویس پاسخ سؤال ${faNum(index + 1)}`}
            className={cn(
              "font-en min-h-10 min-w-[180px] flex-1 rounded-lg border bg-card px-2.5 text-[12.5px] text-foreground placeholder:font-sans placeholder:text-right placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:h-9 sm:min-h-0",
              /[A-Za-z]/.test(draft) ? "text-left" : "text-right",
            )}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onToggleOpen()}
            aria-expanded={isOpen}
            className="min-h-10 shrink-0 gap-1.5 whitespace-nowrap px-2.5 text-[11.5px] font-bold text-primary hover:text-primary sm:h-9 sm:min-h-0"
          >
            <Eye size={13} aria-hidden /> {isOpen ? "پنهان کردن پاسخ" : "نمایش پاسخ نمونه"}
          </Button>
        </div>

        <ReadingDraftFeedback draft={draft} answerEn={item.answerEn} />

        {isOpen && (
          <div className="max-w-[65ch] space-y-2 rounded-lg bg-primary/5 p-3">
            <div className="flex items-start justify-between gap-2" dir="ltr">
              <p className="font-en text-left text-[13.5px] font-semibold leading-7 lg:text-[14.5px]">
                {item.answerEn}
              </p>
              <SpeakButton text={item.answerEn} />
            </div>
            {item.answerFa && (
              <p className="text-[12px] leading-6 text-muted-foreground lg:text-[13px]">
                {item.answerFa}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-primary/15 pt-2">
              <span className="text-[11px] font-bold text-muted-foreground">خودارزیابی شما:</span>
              <button
                type="button"
                onClick={() => onSetGrade("correct")}
                aria-pressed={grade === "correct"}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8",
                  grade === "correct"
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                <CheckCircle2 size={12} aria-hidden /> درست پاسخ دادم
              </button>
              <button
                type="button"
                onClick={() => onSetGrade("review")}
                aria-pressed={grade === "review"}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8",
                  grade === "review"
                    ? "border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                <RotateCcw size={12} aria-hidden /> نیاز به مرور
              </button>
            </div>
          </div>
        )}
      </div>
    </li>
  );
}
