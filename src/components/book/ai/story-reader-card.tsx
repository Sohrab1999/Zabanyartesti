"use client";

import { BookOpenCheck, Check, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";
import { SpeakButton } from "../speak-button";
import { ClickableEnText } from "../word-lookup";
import { AI_FALLBACK_LABEL } from "./ai-pipeline";
import { buildSpans, type StoryResult } from "./use-story-maker";

export interface StoryReaderCardProps {
  result: StoryResult;
  targetWords: readonly string[];
  picked: number | null;
  onPickAnswer: (idx: number) => void;
  onNewStory: () => void;
}

export function StoryReaderCard({
  result,
  targetWords,
  picked,
  onPickAnswer,
  onNewStory,
}: StoryReaderCardProps) {
  const spans = buildSpans(result.story, [...targetWords]);
  const revealed = picked !== null;

  return (
    <Card className="border-amber-500/25 bg-card/70">
      <CardContent className="space-y-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
          <div>
            <p className="flex items-center gap-1.5 text-[13px] font-black">
              <BookOpenCheck size={15} className="text-primary" aria-hidden />
              <span>داستان تو</span>
            </p>
            {(result.cached || result.fallback) && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {result.cached ? "از حافظه" : ""}
                {result.cached && result.fallback ? " · " : ""}
                {result.fallback ? AI_FALLBACK_LABEL : ""}
              </p>
            )}
          </div>
          <SpeakButton text={result.story} showSlow size="md" label="روخوانی داستان" />
        </div>

        <p
          dir="ltr"
          className="font-en whitespace-pre-line text-left text-[15px] leading-8 text-foreground"
          aria-label="متن داستان"
        >
          {spans.map((span, i) =>
            span.hit ? (
              <mark
                key={i}
                className="rounded bg-amber-500/20 text-foreground underline decoration-amber-500/60 underline-offset-2 px-0.5"
              >
                <ClickableEnText text={span.text} />
              </mark>
            ) : (
              <ClickableEnText key={i} text={span.text} />
            ),
          )}
        </p>

        <div className="space-y-2.5 rounded-xl border border-primary/20 bg-primary/5 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-black text-foreground">سؤال درک مطلب</p>
            <SpeakButton text={result.question} size="sm" label="شنیدن متن سؤال درک مطلب" />
          </div>
          <p dir="ltr" className="text-left font-en text-[13.5px] leading-7 text-foreground">
            <ClickableEnText text={result.question} />
          </p>

          <div className="space-y-1.5" role="group" aria-label="گزینه‌های سؤال">
            {result.options.map((option, i) => {
              const isAnswer = i === result.answer;
              const isPicked = picked === i;
              return (
                <button
                  key={i}
                  type="button"
                  dir="ltr"
                  onClick={() => onPickAnswer(i)}
                  disabled={revealed}
                  aria-pressed={isPicked}
                  className={cn(
                    "flex min-h-11 w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left font-en text-[13px] transition-colors",
                    !revealed && "bg-card hover:border-primary/40",
                    revealed && isAnswer && "border-emerald-500/50 bg-emerald-500/10 font-bold text-emerald-800 dark:text-emerald-200",
                    revealed && isPicked && !isAnswer && "border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-200",
                    revealed && !isAnswer && !isPicked && "opacity-55",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold tabular-nums",
                      revealed && isAnswer && "border-emerald-500 bg-emerald-500 text-white",
                      revealed && isPicked && !isAnswer && "border-amber-500 bg-amber-500 text-white",
                      !(revealed && (isAnswer || isPicked)) && "border-muted-foreground/40 text-muted-foreground",
                    )}
                  >
                    {revealed && isAnswer ? (
                      <Check size={12} aria-hidden />
                    ) : revealed && isPicked ? (
                      <X size={12} aria-hidden />
                    ) : (
                      faNum(i + 1)
                    )}
                  </span>
                  <span className="flex-1">{option}</span>
                </button>
              );
            })}
          </div>

          {revealed && (
            <p
              role="status"
              className={cn(
                "rounded-xl border px-3 py-2 text-xs leading-6",
                picked === result.answer
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
                  : "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200",
              )}
            >
              {picked === result.answer
                ? "آفرین! پاسخ کاملاً درست بود."
                : "اشتباه شد — گزینهٔ درست با تیک سبز مشخص شده است."}
            </p>
          )}
        </div>

        <Button
          type="button"
          variant="secondary"
          className="min-h-11 w-full gap-2 rounded-xl"
          onClick={onNewStory}
        >
          <RotateCcw size={14} aria-hidden />
          داستان جدید
        </Button>
      </CardContent>
    </Card>
  );
}
