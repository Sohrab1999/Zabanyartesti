"use client";

import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, Flame, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";
import { SpeakButton } from "../speak-button";
import { ClickableEnText } from "../word-lookup";
import { EXPLAIN_NONE, formatJalali, formatNotebookCategory, type NotebookQ } from "./notebook-types";

export function NotebookInspectorPane({
  entry, question, starting, onStartSinglePractice, onResolveQuick,
}: {
  entry: { id: string; at: string; count?: number } | null;
  question?: NotebookQ;
  starting: boolean;
  onStartSinglePractice: (id: string) => void;
  onResolveQuick: (id: string) => void;
}) {
  const [hideAnswer, setHideAnswer] = useState(false);
  const [testPick, setTestPick] = useState<number | null>(null);

  if (!entry) {
    return (
      <Card className="border-dashed bg-muted/20">
        <CardContent className="flex min-h-[320px] flex-col items-center justify-center gap-2 p-8 text-center">
          <span className="text-3xl" aria-hidden>👈</span>
          <p className="text-sm font-black">یک خطا را از ستون راست انتخاب کن</p>
          <p className="max-w-xs text-xs leading-6 text-muted-foreground">
            با کلیک روی هر سؤال در لیست خطاها، صورت کامل سؤال، گزینه‌ها، کلید تشریحی و امکان تمرین تک‌سؤالی در این پنل نمایش داده می‌شود.
          </p>
        </CardContent>
      </Card>
    );
  }

  const revealKey = !hideAnswer || testPick !== null;
  const repeatCount = typeof entry.count === "number" ? entry.count : 1;

  return (
    <Card className="border-primary/25 shadow-sm">
      <CardContent className="space-y-4 p-5 lg:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-semibold tabular-nums text-muted-foreground">
            {question && (
              <>
                <span className="font-bold text-foreground">{formatNotebookCategory(question.category)}</span>
                <span aria-hidden>·</span>
                <span>{question.lesson === 0 ? "مرور" : `درس ${faNum(question.lesson)}`}</span>
                <span aria-hidden>·</span>
              </>
            )}
            {repeatCount > 1 && (
              <>
                <span className="inline-flex items-center gap-0.5 font-black text-amber-700 dark:text-amber-300">
                  <Flame size={12} aria-hidden />
                  {faNum(repeatCount)} بار خطا
                </span>
                <span aria-hidden>·</span>
              </>
            )}
            <span>ثبت: {formatJalali(entry.at)}</span>
          </div>

          <Button
            type="button" variant="ghost" size="sm"
            onClick={() => { setHideAnswer((v) => !v); setTestPick(null); }}
            className="h-8 gap-1.5 text-[11.5px] font-bold text-primary"
          >
            {hideAnswer ? <Eye size={14} aria-hidden /> : <EyeOff size={14} aria-hidden />}
            {hideAnswer ? "نمایش کلید" : "مخفی کردن کلید (تست خودم)"}
          </Button>
        </div>

        {question ? (
          <>
            <div className="flex items-start justify-between gap-2 rounded-2xl border bg-muted/30 p-4">
              <div dir="ltr" className="font-en max-w-[65ch] flex-1 text-left text-[15.5px] font-bold leading-7 text-foreground">
                <ClickableEnText text={question.text} />
              </div>
              <SpeakButton text={question.text} size="sm" showSlow />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="گزینه‌های سؤال">
              {question.options.map((opt, i) => {
                const isCorrect = i === question.answer;
                const isPicked = testPick === i;
                return (
                  <button
                    key={i} type="button" disabled={!hideAnswer}
                    onClick={() => hideAnswer && setTestPick(i)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all",
                      revealKey && isCorrect
                        ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                        : revealKey && isPicked && !isCorrect
                          ? "border-destructive bg-destructive/10"
                          : hideAnswer
                            ? "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
                            : "border-border/60 bg-card opacity-75",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-black tabular-nums",
                        revealKey && isCorrect
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/30 text-muted-foreground",
                      )}
                    >
                      {faNum(i + 1)}
                    </span>
                    <span dir="ltr" className={cn("font-en flex-1 text-[13.5px] leading-6", revealKey && isCorrect && "font-bold text-primary")}>
                      {opt}
                    </span>
                    {revealKey && isCorrect && <CheckCircle2 size={16} className="shrink-0 text-primary" aria-hidden />}
                  </button>
                );
              })}
            </div>

            {revealKey && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
                <p className="mb-1 flex items-center gap-1.5 text-[11.5px] font-black text-amber-700 dark:text-amber-300">
                  <Sparkles size={13} aria-hidden />
                  توضیح و نکتهٔ کلیدی
                </p>
                <p className="text-[12.5px] leading-7 text-foreground/90">
                  {question.explanation?.trim() ? question.explanation : EXPLAIN_NONE}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Button type="button" onClick={() => onStartSinglePractice(entry.id)} disabled={starting} className="flex-1 gap-2 rounded-xl">
                <Target size={15} aria-hidden />
                تمرین در محیط آزمون 🎯
              </Button>
              <Button
                type="button" variant="outline"
                onClick={() => onResolveQuick(entry.id)}
                className="gap-1.5 rounded-xl border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-600 dark:text-emerald-400"
              >
                <CheckCircle2 size={15} aria-hidden />
                یاد گرفتم (حذف از دفتر)
              </Button>
            </div>
          </>
        ) : (
          <p className="py-8 text-center text-xs text-muted-foreground">
            در حال بارگذاری جزئیات سؤال…
          </p>
        )}
      </CardContent>
    </Card>
  );
}
