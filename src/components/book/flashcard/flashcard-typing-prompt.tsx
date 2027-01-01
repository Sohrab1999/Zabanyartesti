"use client";

import { useRef } from "react";
import { AlertCircle, CheckCircle2, CornerDownLeft, Keyboard, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, faNum } from "@/lib/utils";
import type { SpellingEvaluation } from "./srs-spelling-check";

export interface FlashcardTypingPromptProps {
  value: string;
  onChange: (next: string) => void;
  flipped: boolean;
  evaluation: SpellingEvaluation | null;
  onSubmitFlip: () => void;
}

/**
 * ورودی اختیاری تست املای فعال (Active Recall Typing) در حالت معکوس (`fa-en`):
 * - پیش از برگرداندن کارت: فیلد انگلیسی با ثبت سریع از طریق Enter (بدون تداخل با میان‌برها).
 * - پس از برگرداندن کارت: نمایش مقایسهٔ دقیق پاسخ کاربر با املای صحیح و درصد شباهت.
 */
export function FlashcardTypingPrompt({
  value,
  onChange,
  flipped,
  evaluation,
  onSubmitFlip,
}: FlashcardTypingPromptProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  if (!flipped) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          inputRef.current?.blur();
          onSubmitFlip();
        }}
        className="flex items-center gap-2 rounded-2xl border border-primary/25 bg-card p-2.5 shadow-xs"
        aria-label="تست املای انگلیسی واژه"
      >
        <Keyboard size={16} className="mr-1 shrink-0 text-primary" aria-hidden />
        <input
          ref={inputRef}
          type="text"
          dir="ltr"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="املای انگلیسی را بنویس و Enter بزن..."
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-label="پاسخ املای انگلیسی"
          className="h-9 min-w-0 flex-1 bg-transparent font-en text-[14px] font-bold text-foreground outline-none placeholder:text-right placeholder:font-sans placeholder:text-[12px] placeholder:font-normal placeholder:text-muted-foreground"
        />
        <Button type="submit" size="sm" variant="secondary" className="h-9 shrink-0 gap-1 whitespace-nowrap px-3 text-[12px] font-bold">
          بررسی
          <CornerDownLeft size={13} aria-hidden />
        </Button>
      </form>
    );
  }

  if (!evaluation) return null;

  const tone =
    evaluation.status === "exact"
      ? {
          wrap: "border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200",
          icon: <CheckCircle2 size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />,
          title: "املای دقیق و کامل!",
        }
      : evaluation.status === "close"
        ? {
            wrap: "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200",
            icon: <AlertCircle size={16} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />,
            title: "نزدیک بود — خطای املایی جزئی",
          }
        : {
            wrap: "border-destructive/35 bg-destructive/10 text-destructive",
            icon: <XCircle size={16} className="shrink-0 text-destructive" aria-hidden />,
            title: evaluation.normalizedTyped ? "املا نیاز به تمرین بیشتر دارد" : "پاسخی تایپ نشد",
          };

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("space-y-1.5 rounded-2xl border px-3.5 py-2.5 text-[12px]", tone.wrap)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-black">
          {tone.icon}
          {tone.title}
        </span>
        <span className="text-[11px] font-bold tabular-nums opacity-85">
          شباهت: {faNum(evaluation.similarity)}٪
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
        <span>
          پاسخ تو:{" "}
          <strong dir="ltr" className="inline-block font-en text-[12px] font-bold">
            {evaluation.normalizedTyped || "—"}
          </strong>
        </span>
        {evaluation.status !== "exact" && (
          <span>
            املای صحیح:{" "}
            <strong dir="ltr" className="inline-block font-en text-[12px] font-black text-foreground">
              {evaluation.normalizedExpected}
            </strong>
          </span>
        )}
      </div>
    </div>
  );
}
