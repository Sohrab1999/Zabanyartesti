"use client";

/**
 * mistake-review-card — پنل «نکات برای مرور (N مورد)» در صفحهٔ پایان مسابقه (`DoneView` — فاز ۴.۳).
 * نمایش گزینهٔ انتخاب‌شده، پاسخ صحیح، توضیح فارسی و دکمهٔ تلفظ صوتی نسل دوم (`SpeakButton`) با رعایت DS_CLEAN_ZERO.
 */

import { useState } from "react";
import { BookOpenCheck, CheckCircle2, ChevronDown, Lightbulb, XCircle } from "lucide-react";
import { SpeakButton } from "@/components/book/speak-button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import { formatQuestionSpeechText, hasSpeakableEnglish } from "./feedback-logic";
import { lessonLabel, type MatchMistake } from "./types";

export interface MistakeReviewCardProps {
  mistakes: readonly MatchMistake[];
  showPlayerName?: boolean;
}

export function MistakeReviewCard({ mistakes, showPlayerName = false }: MistakeReviewCardProps) {
  const [open, setOpen] = useState(true);

  if (mistakes.length === 0) return null;

  return (
    <Card data-testid="mistake-review-card" className="border-amber-500/35">
      <CardContent className="p-4">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          data-testid="mistake-review-toggle"
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-1 text-right transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="flex items-center gap-2 text-sm font-black text-foreground">
            <BookOpenCheck size={17} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
            نکات برای مرور ({faNum(mistakes.length)} مورد)
          </span>
          <ChevronDown
            size={16}
            aria-hidden
            className={cn("shrink-0 text-muted-foreground transition-transform duration-200", open && "rotate-180")}
          />
        </button>

        {open && (
          <ul className="mt-3 space-y-2.5" aria-label="فهرست اشتباهات مسابقه برای مرور">
            {mistakes.map((m, idx) => {
              const promptSpeech = formatQuestionSpeechText(m.prompt, m.correct);
              const canSpeakPrompt = hasSpeakableEnglish(promptSpeech);
              const canSpeakCorrect = hasSpeakableEnglish(m.correct);

              return (
                <li
                  key={`${m.qNum}-${idx}`}
                  data-testid="mistake-review-item"
                  className="space-y-2 rounded-xl border border-border/75 bg-muted/35 p-3 text-right"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <div className="flex flex-wrap items-center gap-1.5 font-semibold">
                      <span>{lessonLabel(m.lesson)}</span>
                      <span aria-hidden>·</span>
                      <span>{m.category === "vocabulary" ? "واژگان" : "گرامر"}</span>
                      {showPlayerName && (
                        <>
                          <span aria-hidden>·</span>
                          <span className="font-bold text-foreground/80">{m.playerName}</span>
                        </>
                      )}
                    </div>
                    {canSpeakPrompt && (
                      <SpeakButton
                        text={promptSpeech}
                        size="md"
                        label={`تلفظ جملهٔ سؤال ${faNum(idx + 1)}`}
                      />
                    )}
                  </div>

                  <p dir="ltr" className="font-en text-xs font-bold leading-6 text-foreground sm:text-sm">
                    {m.prompt}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-destructive">
                      <XCircle size={14} className="shrink-0" aria-hidden />
                      <span>انتخاب تو:</span>
                      <span dir="ltr" className="font-en font-bold line-through">
                        {m.chosen}
                      </span>
                    </span>

                    <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 size={14} className="shrink-0" aria-hidden />
                      <span>پاسخ صحیح:</span>
                      <span dir="ltr" className="font-en font-black text-foreground">
                        {m.correct}
                      </span>
                      {canSpeakCorrect && (
                        <SpeakButton
                          text={m.correct}
                          size="md"
                          label={`تلفظ پاسخ صحیح ${m.correct}`}
                        />
                      )}
                    </span>
                  </div>

                  {m.explanation && (
                    <p className="flex items-start gap-2 rounded-lg bg-card/90 px-3 py-2 text-xs leading-6 text-muted-foreground">
                      <Lightbulb size={14} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
                      <span>{m.explanation}</span>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
