"use client";

import { CheckCircle2, ClipboardCheck, Layers, Mic } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { ViewId } from "../shell/nav-config";
import type { ReaderThemeTokens } from "./story-media";

interface ReadingCompletionCardProps {
  titleFa: string;
  isCompleted: boolean;
  targetVocabCount: number;
  estimatedMinutes: number;
  tokens: ReaderThemeTokens;
  onComplete: () => void;
  onNavigate?: (view: ViewId) => void;
}

export function ReadingCompletionCard({
  titleFa,
  isCompleted,
  targetVocabCount,
  estimatedMinutes,
  tokens,
  onComplete,
  onNavigate,
}: ReadingCompletionCardProps) {
  return (
    <section
      aria-label="جمع‌بندی و ثبت پایان مطالعه"
      className={cn("space-y-4 rounded-2xl border p-5 text-center sm:p-6", tokens.divider, tokens.subtlePanel)}
    >
      <div className="space-y-1.5">
        <p className={cn("text-[11.5px] font-bold tabular-nums", tokens.mutedText)}>
          <span>~{faNum(estimatedMinutes)} دقیقه مطالعه</span>
          {targetVocabCount > 0 && (
            <>
              <span aria-hidden="true"> · </span>
              <span>{faNum(targetVocabCount)} واژهٔ کلیدی در متن</span>
            </>
          )}
        </p>
        <h3 className={cn("text-[16px] font-black sm:text-[17px]", tokens.proseText)}>
          {isCompleted ? `مطالعهٔ «${titleFa}» تکمیل شد` : `به پایان «${titleFa}» رسیدی!`}
        </h3>
        <p className={cn("mx-auto max-w-[52ch] text-[12.5px] leading-6", tokens.mutedText)}>
          {isCompleted
            ? "این متن در سابقهٔ مطالعهٔ تو ثبت شده است؛ حالا با یکی از تمرین‌های زیر تثبیتش کن."
            : "با زدن دکمهٔ زیر این ریدینگ را در کارنامهٔ امروز ثبت کن و سراغ قدم بعدی برو."}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onComplete}
          disabled={isCompleted}
          className={cn(
            "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-5 text-[13px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:cursor-default",
            isCompleted
              ? "border border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              : tokens.activeControl,
          )}
        >
          <CheckCircle2 size={16} aria-hidden />
          {isCompleted ? "مطالعهٔ این متن ثبت شد" : "متن را تمام کردم"}
        </button>

        {onNavigate && (
          <>
            <button
              type="button"
              onClick={() => onNavigate("flashcards")}
              className={cn("inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-4 text-[12px] font-bold transition-colors hover:bg-current/5", tokens.divider, tokens.proseText)}
            >
              <Layers size={14} className={tokens.accentText} aria-hidden /> فلش‌کارت
            </button>
            <button
              type="button"
              onClick={() => onNavigate("quiz")}
              className={cn("inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-4 text-[12px] font-bold transition-colors hover:bg-current/5", tokens.divider, tokens.proseText)}
            >
              <ClipboardCheck size={14} className={tokens.accentText} aria-hidden /> آزمون
            </button>
            <button
              type="button"
              onClick={() => onNavigate("speaking")}
              className={cn("inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-4 text-[12px] font-bold transition-colors hover:bg-current/5", tokens.divider, tokens.proseText)}
            >
              <Mic size={14} className={tokens.accentText} aria-hidden /> سایه‌خوانی
            </button>
          </>
        )}
      </div>
    </section>
  );
}
