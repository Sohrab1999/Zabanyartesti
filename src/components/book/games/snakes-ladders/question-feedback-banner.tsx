"use client";

/**
 * question-feedback-banner — بازخورد آموزشی پس از پاسخ غلط (فاز ۴.۲):
 * نمایش پاسخ صحیح با تلفظ صوتی نسل دوم (`SpeakButton`)، توضیح فارسی (`q.explanation` / معنی واژه)
 * و دکمهٔ «ادامه» با نوار شمارش معکوس ۲.۵ثانیه‌ای قابل‌رد شدن.
 */

import { ArrowLeft, CheckCircle2, Lightbulb } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { SpeakButton } from "@/components/book/speak-button";
import { Button } from "@/components/ui/button";
import { hasSpeakableEnglish } from "./feedback-logic";

export interface QuestionFeedbackBannerProps {
  feedbackKey: number;
  correctAnswer: string;
  explanation: string | null;
  delayMs: number;
  paused: boolean;
  onContinue: () => void;
}

export function QuestionFeedbackBanner({
  feedbackKey,
  correctAnswer,
  explanation,
  delayMs,
  paused,
  onContinue,
}: QuestionFeedbackBannerProps) {
  const reduced = useReducedMotion();
  const canSpeakAnswer = hasSpeakableEnglish(correctAnswer);

  return (
    <div
      data-testid="wrong-feedback-banner"
      role="status"
      aria-live="polite"
      className="space-y-2.5 rounded-xl border border-amber-500/40 bg-amber-500/8 p-3 text-right"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 size={14} aria-hidden />
            پاسخ صحیح:
          </span>
          <span dir="ltr" className="font-en text-sm font-black text-foreground">
            {correctAnswer}
          </span>
          {canSpeakAnswer && (
            <SpeakButton
              text={correctAnswer}
              size="md"
              label={`تلفظ پاسخ صحیح ${correctAnswer}`}
            />
          )}
        </div>

        <Button
          type="button"
          size="sm"
          onClick={onContinue}
          data-testid="wrong-feedback-continue"
          className="min-h-10 shrink-0 gap-1.5 px-3.5 text-xs font-black"
        >
          ادامه
          <ArrowLeft size={14} aria-hidden />
        </Button>
      </div>

      {explanation && (
        <p
          data-testid="wrong-feedback-explanation"
          className="flex items-start gap-2 rounded-lg bg-background/75 px-3 py-2 text-xs leading-6 text-foreground/90"
        >
          <Lightbulb size={15} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
          <span>{explanation}</span>
        </p>
      )}

      {!paused && delayMs > 0 && (
        <div aria-hidden className="h-1 w-full overflow-hidden rounded-full bg-amber-500/20">
          <motion.div
            key={feedbackKey}
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: reduced ? 0 : delayMs / 1000, ease: "linear" }}
            style={{ transformOrigin: "100% 50%" }}
            className="h-full w-full bg-amber-500/70"
          />
        </div>
      )}
    </div>
  );
}
