"use client";

import { useState, type FormEvent } from "react";
import { Check, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AttemptFeedback } from "@/lib/grammar-practice/session-types";
import type { PracticeItem } from "@/lib/grammar-practice/types";
import { SpeakButton } from "../../speak-button";
import { WordOrderBuilder } from "./word-order-builder";

interface PracticeItemViewsProps {
  item: PracticeItem;
  feedback: AttemptFeedback | null;
  onSubmit: (payload: { rawInput: string; selectedOptionIndex?: number }) => void;
}

const DIFFICULTY_LABELS: Readonly<Record<PracticeItem["difficulty"], string>> = {
  easy: "سطح ساده",
  medium: "سطح متوسط",
  hard: "سطح دشوار",
};

const FORMAT_LABELS: Readonly<Record<PracticeItem["format"], string>> = {
  mcq: "چندگزینه‌ای",
  "fill-blank": "تکمیل جای‌خالی",
  "word-order": "مرتب‌سازی واژه‌ها",
};

export function PracticeItemViews({ item, feedback, onSubmit }: PracticeItemViewsProps) {
  const [textValue, setTextValue] = useState("");
  const [lastPickedMcq, setLastPickedMcq] = useState<number | null>(null);

  const isLocked = feedback !== null && !feedback.canRetry;
  const showSpeak = feedback?.status === "correct" || feedback?.hintLevel === 3;
  const originLabel = item.origin === "textbook" ? "مثال کتاب" : "تمرین تکمیلی";

  function handleTextSubmit(e: FormEvent) {
    e.preventDefault();
    if (isLocked || !textValue.trim()) return;
    onSubmit({ rawInput: textValue });
  }

  function handleMcqClick(idx: number, optText: string) {
    if (isLocked) return;
    setLastPickedMcq(idx);
    onSubmit({ rawInput: optText, selectedOptionIndex: idx });
  }

  return (
    <div className="space-y-3 rounded-xl border border-border/80 bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] font-semibold text-muted-foreground">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-foreground">{originLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{DIFFICULTY_LABELS[item.difficulty]}</span>
          <span aria-hidden="true">·</span>
          <span>{FORMAT_LABELS[item.format]}</span>
        </div>
        {showSpeak && <SpeakButton text={item.fullSentenceEn} />}
      </div>

      <div className="space-y-1.5">
        <p
          dir={item.format === "word-order" ? "rtl" : "ltr"}
          className={cn(
            "text-sm font-bold leading-7 text-foreground",
            item.format !== "word-order" && "font-en text-left",
          )}
        >
          {item.promptEn}
        </p>
        {item.promptFa && (
          <p className="text-xs leading-6 text-muted-foreground">{item.promptFa}</p>
        )}
      </div>

      {item.format === "mcq" && item.options && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" dir="ltr">
          {item.options.map((opt, idx) => {
            const isPicked = lastPickedMcq === idx;
            const isCorrectPick = isPicked && feedback?.status === "correct";
            const isWrongPick = isPicked && feedback !== null && feedback.status !== "correct";
            return (
              <button
                key={`${item.id}-opt-${idx}`}
                type="button"
                disabled={isLocked}
                onClick={() => handleMcqClick(idx, opt)}
                className={cn(
                  "font-en flex min-h-11 items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-left text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                  isCorrectPick && "border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
                  isWrongPick && "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200",
                  !isCorrectPick && !isWrongPick && "border-border/80 bg-muted/20 text-foreground hover:border-primary/50 hover:bg-primary/5",
                  isLocked && !isCorrectPick && !isWrongPick && "opacity-65",
                )}
              >
                <span>{opt}</span>
                {isCorrectPick && <Check size={14} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />}
              </button>
            );
          })}
        </div>
      )}

      {item.format === "fill-blank" && (
        <form onSubmit={handleTextSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            dir="ltr"
            value={textValue}
            disabled={isLocked}
            onChange={(e) => setTextValue(e.target.value)}
            aria-label="پاسخ انگلیسی جای‌خالی"
            placeholder="پاسخ انگلیسی را اینجا بنویسید..."
            className="font-en min-h-11 flex-1 rounded-lg border border-border bg-background px-3.5 py-2 text-left text-sm font-semibold text-foreground placeholder:text-right placeholder:font-sans placeholder:text-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-60"
          />
          <Button
            type="submit"
            size="sm"
            disabled={isLocked || !textValue.trim()}
            className="min-h-11 shrink-0 gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-black sm:min-h-10"
          >
            <Send size={13} aria-hidden />
            <span>بررسی پاسخ</span>
          </Button>
        </form>
      )}

      {item.format === "word-order" && item.wordBank && (
        <WordOrderBuilder
          wordBank={item.wordBank}
          disabled={isLocked}
          onSubmit={(rawInput) => onSubmit({ rawInput })}
        />
      )}
    </div>
  );
}
