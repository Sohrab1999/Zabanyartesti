"use client";

import { useMemo } from "react";
import { CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { evaluateDraftKeywords } from "./sentence-match";

interface ReadingDraftFeedbackProps {
  draft: string;
  answerEn: string;
}

export function ReadingDraftFeedback({ draft, answerEn }: ReadingDraftFeedbackProps) {
  const feedback = useMemo(() => {
    if (draft.trim().length < 2) return null;
    return evaluateDraftKeywords(draft, answerEn);
  }, [draft, answerEn]);

  if (!feedback || feedback.totalKeywords === 0) return null;

  const isStrong = feedback.readiness === "strong";
  const isPartial = feedback.readiness === "partial";

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border px-3 py-2 text-[11.5px]",
        isStrong && "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200",
        isPartial && "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200",
        !isStrong && !isPartial && "border-border bg-muted/50 text-muted-foreground",
      )}
    >
      <span className="inline-flex items-center gap-1 font-black tabular-nums">
        {isStrong ? <CheckCircle2 size={13} aria-hidden /> : <Info size={13} aria-hidden />}
        هم‌پوشانی کلیدواژه: {faNum(feedback.overlapPct)}٪ ({faNum(feedback.matched.length)} از {faNum(feedback.totalKeywords)})
      </span>

      {feedback.matched.length > 0 && (
        <span className="font-semibold">
          درست اشاره کردی:{" "}
          <span dir="ltr" className="font-en">{feedback.matched.slice(0, 4).join(", ")}</span>
        </span>
      )}

      {!isStrong && feedback.missing.length > 0 && (
        <span className="opacity-90">
          پیشنهاد تکمیل: {faNum(feedback.missing.length)} کلیدواژهٔ اصلی دیگر در پاسخ نمونه هست (مثلاً{" "}
          <span dir="ltr" className="font-en font-bold">{feedback.missing[0].slice(0, 2)}…</span>).
        </span>
      )}
    </div>
  );
}
