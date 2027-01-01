"use client";

import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  SpellCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { AttemptFeedback, ReasoningLogEntry } from "@/lib/grammar-practice/session-types";
import type { PracticeItem } from "@/lib/grammar-practice/types";
import { ReasoningCheckBox } from "./reasoning-check-box";

interface FeedbackAndReasoningProps {
  item: PracticeItem;
  feedback: AttemptFeedback;
  existingLog?: ReasoningLogEntry;
  onRetry: () => void;
  onAdvance: () => void;
  onSaveReasoning: (entry: ReasoningLogEntry) => void;
}

export function FeedbackAndReasoning({
  item,
  feedback,
  existingLog,
  onRetry,
  onAdvance,
  onSaveReasoning,
}: FeedbackAndReasoningProps) {
  const showReasoning =
    Boolean(item.reasoningQuestionFa && item.reasoningChoicesFa?.length) &&
    (feedback.status === "correct" || feedback.hintLevel === 3);

  const isCorrect = feedback.status === "correct";
  const isSpelling = feedback.status === "spelling-mistake";
  const isAmbiguous = feedback.status === "ambiguous";

  const statusTone = isCorrect
    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100"
    : isSpelling
      ? "border-sky-500/40 bg-sky-500/10 text-sky-900 dark:text-sky-100"
      : isAmbiguous
        ? "border-border bg-muted/40 text-foreground"
        : "border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-100";

  const statusTitle = isCorrect
    ? "پاسخ درست است"
    : isSpelling
      ? "نکتهٔ املایی (نه خطای گرامری)"
      : isAmbiguous
        ? "بازبینی ساختاری پیشنهادی"
        : feedback.hintLevel === 3
          ? "راهنمای نهایی و پاسخ درست"
          : `راهنمای گرامری · پله ${faNum(feedback.hintLevel)} از ۳`;

  const StatusIcon = isCorrect
    ? CheckCircle2
    : isSpelling
      ? SpellCheck
      : isAmbiguous
        ? HelpCircle
        : feedback.hintLevel === 3
          ? AlertTriangle
          : Lightbulb;

  return (
    <div className="space-y-3">
      <div role="status" className={cn("space-y-2 rounded-xl border p-3.5 text-xs", statusTone)}>
        <div className="flex items-center gap-1.5 font-black">
          <StatusIcon size={15} className="shrink-0" aria-hidden />
          <span>{statusTitle}</span>
        </div>

        <p className="leading-6">{feedback.messageFa}</p>

        {feedback.revealedAnswerEn && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border/70 bg-card px-3 py-2 text-foreground">
            <span className="font-bold text-muted-foreground">پاسخ درست:</span>
            <span dir="ltr" className="font-en text-left font-bold text-emerald-700 dark:text-emerald-300">
              {feedback.revealedAnswerEn}
            </span>
          </div>
        )}

        {feedback.transferQueuedItemId && (
          <p className="text-[11.5px] font-semibold opacity-90">
            یک تمرین تازه با بافت متفاوت به صف اضافه شد تا یادگیری واقعی شما سنجیده شود.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          {feedback.canRetry && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onRetry}
              className="min-h-10 shrink-0 gap-1.5 whitespace-nowrap rounded-lg bg-card px-3.5 text-xs font-bold text-foreground sm:h-9 sm:min-h-0"
            >
              <RotateCcw size={13} aria-hidden />
              <span>تلاش مجدد</span>
            </Button>
          )}
          {feedback.canAdvance && (
            <Button
              type="button"
              size="sm"
              onClick={onAdvance}
              className="min-h-10 shrink-0 gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-black sm:h-9 sm:min-h-0"
            >
              <span>{feedback.transferQueuedItemId ? "تمرین تازه برای تثبیت" : "تمرین بعدی"}</span>
              <ArrowLeft size={14} aria-hidden />
            </Button>
          )}
        </div>
      </div>

      {showReasoning && item.reasoningQuestionFa && item.reasoningChoicesFa && (
        <ReasoningCheckBox
          itemId={item.id}
          questionFa={item.reasoningQuestionFa}
          choicesFa={item.reasoningChoicesFa}
          existingLog={existingLog}
          onSaveReasoning={onSaveReasoning}
        />
      )}
    </div>
  );
}
