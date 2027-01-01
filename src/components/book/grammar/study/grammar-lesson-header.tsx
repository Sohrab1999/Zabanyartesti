"use client";

import { CheckCheck, CheckCircle2, Clock, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum } from "@/lib/class-store";
import type { GrammarLesson } from "@/data/types";
import { GrammarRichText } from "../blocks/grammar-rich-text";

export interface GrammarLessonHeaderProps {
  lesson: GrammarLesson;
  estimatedMinutes: number;
  topicNumberInLesson?: number;
  totalTopicsInLesson?: number;
  isCompleted: boolean;
  practicePassed: boolean;
  hasStructuredPractice: boolean;
  onJumpToPractice: () => void;
}

/**
 * هدر ویرایشی درسنامه (اصل انسجام و Zero-Pill Metadata):
 * مسیر درس، تیتر فارسی و زیرعنوان انگلیسی هم‌تراز، خلاصهٔ آرام بدون جعبهٔ خفه و دکمهٔ مستقیم تمرین.
 */
export function GrammarLessonHeader({
  lesson,
  estimatedMinutes,
  topicNumberInLesson,
  totalTopicsInLesson,
  isCompleted,
  practicePassed,
  hasStructuredPractice,
  onJumpToPractice,
}: GrammarLessonHeaderProps) {
  const lessonLabel = lesson.lesson === 0 ? "مرور پایه ۷ تا ۹" : `درس ${faNum(lesson.lesson)}`;
  const showTopicOrder =
    topicNumberInLesson !== undefined &&
    totalTopicsInLesson !== undefined &&
    totalTopicsInLesson > 1;
  const practiceLabel = practicePassed
    ? "مرور تمرین"
    : hasStructuredPractice
      ? "شروع تمرین هدفمند"
      : "خودآزمایی سریع";

  return (
    <header className="space-y-3 border-b border-border/60 pb-5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-muted-foreground tabular-nums">
        <span className="font-semibold text-foreground/80">{lessonLabel}</span>
        {showTopicOrder && (
          <>
            <span aria-hidden="true">·</span>
            <span>
              مبحث {faNum(topicNumberInLesson)} از {faNum(totalTopicsInLesson)}
            </span>
          </>
        )}
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1">
          <Clock size={13} aria-hidden />
          <span>حدود {faNum(estimatedMinutes)} دقیقه مطالعه</span>
        </span>
        {isCompleted && (
          <>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 size={13} aria-hidden />
              <span>مطالعه شد</span>
            </span>
          </>
        )}
        {practicePassed && (
          <>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-300">
              <CheckCheck size={13} aria-hidden />
              <span>تسلط در تمرین</span>
            </span>
          </>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 space-y-1">
          <h2 className="text-lg font-extrabold leading-snug text-foreground [text-wrap:balance] sm:text-[21px]">
            {lesson.titleFa}
          </h2>
          <p className="text-right">
            <bdi
              dir="ltr"
              className="font-en text-[13.5px] font-semibold text-muted-foreground sm:text-sm"
            >
              {lesson.title}
            </bdi>
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          variant={practicePassed ? "outline" : "default"}
          onClick={onJumpToPractice}
          className="min-h-11 w-full shrink-0 gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-bold sm:h-9 sm:min-h-0 sm:w-auto"
        >
          <Target size={14} aria-hidden />
          <span>{practiceLabel}</span>
        </Button>
      </div>

      {lesson.summary.trim().length > 0 && (
        <p className="max-w-[66ch] text-[15px] leading-[1.9] text-muted-foreground">
          <GrammarRichText text={lesson.summary} />
        </p>
      )}
    </header>
  );
}
