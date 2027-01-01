"use client";

import { useEffect } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Lightbulb, Target, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";
import type { ViewId } from "../app-header";
import { HabitProgressBanner } from "../habit-progress-banner";
import { SpeakButton } from "../speak-button";
import { ClickableEnText } from "../word-lookup";
import { EXPLAIN_NONE, formatNotebookCategory, type PracticeSession } from "./notebook-types";

const DIGIT_KEYS: Record<string, number> = {
  "1": 0, "2": 1, "3": 2, "4": 3,
  "۱": 0, "۲": 1, "۳": 2, "۴": 3,
};

export function NotebookPracticeView({
  session, idx, onPickOption, onNextQuestion, onRetryRemaining, onBackToNotebook, onNavigate,
}: {
  session: PracticeSession;
  idx: number;
  onPickOption: (optionIndex: number) => void;
  onNextQuestion: () => void;
  onRetryRemaining: () => void;
  onBackToNotebook: () => void;
  onNavigate?: (v: ViewId) => void;
}) {
  const { qs, picks } = session;
  const q = qs[idx];
  const pick = idx < picks.length ? (picks[idx] ?? null) : null;
  const answered = pick !== null;
  const finished = !q;
  const optionCount = q?.options.length ?? 0;
  const correctCount = qs.reduce((acc, qq, i) => acc + (picks[i] === qq.answer ? 1 : 0), 0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.key === "Escape") { e.preventDefault(); onBackToNotebook(); return; }
      if (finished) return;
      if (answered) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onNextQuestion(); }
        return;
      }
      const mapped = DIGIT_KEYS[e.key];
      if (mapped !== undefined && mapped < optionCount) {
        e.preventDefault();
        onPickOption(mapped);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finished, answered, optionCount, onPickOption, onNextQuestion, onBackToNotebook]);

  return (
    <section aria-label="دفتر خطاها — تمرین" className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBackToNotebook} aria-label="بازگشت به دفتر خطاها" className="h-9 gap-1.5 rounded-full px-3 text-[12px] font-bold">
          <ArrowRight size={15} aria-hidden />
          بازگشت به دفتر
          <kbd className="hidden rounded border bg-muted px-1 font-en text-[11px] font-semibold text-muted-foreground sm:inline">Esc</kbd>
        </Button>
        {!finished && (
          <span className="text-[12px] font-bold tabular-nums text-muted-foreground">
            سؤال {faNum(idx + 1)} از {faNum(qs.length)}
          </span>
        )}
      </div>

      {!finished && <Progress value={((idx + (answered ? 1 : 0)) / qs.length) * 100} className="h-1.5" aria-label="پیشرفت تمرین" />}

      {!finished && q && (
        <Card className="border-primary/20 bg-card/70">
          <CardContent className="space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-semibold text-muted-foreground">
              <span className="font-bold text-foreground">{formatNotebookCategory(q.category)}</span>
              <span aria-hidden>·</span>
              <span className="tabular-nums">{q.lesson === 0 ? "مرور" : `درس ${faNum(q.lesson)}`}</span>
            </div>

            <div className="flex items-start justify-between gap-2 rounded-xl bg-muted/50 p-3.5">
              <div dir="ltr" className="font-en flex-1 break-words text-left text-[14.5px] font-semibold leading-7">
                {answered ? <ClickableEnText text={q.text} /> : q.text}
              </div>
              <SpeakButton text={q.text} size="sm" />
            </div>

            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={`گزینه‌های سؤال ${faNum(idx + 1)}`}>
              {q.options.map((opt, i) => {
                const isCorrect = i === q.answer;
                const isChosen = pick === i;
                return (
                  <button
                    key={i} type="button" role="radio" aria-checked={isChosen}
                    onClick={() => onPickOption(i)} disabled={answered}
                    className={cn(
                      "flex min-h-11 w-full items-center gap-2.5 rounded-xl border bg-card px-3 py-2.5 text-right transition-all",
                      !answered && "hover:border-primary/50 hover:bg-primary/5 active:scale-[0.99]",
                      answered && isCorrect && "border-primary bg-primary/10 shadow-sm",
                      answered && isChosen && !isCorrect && "border-destructive bg-destructive/10",
                      answered && !isChosen && !isCorrect && "opacity-55",
                    )}
                  >
                    <span className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-[11px] font-black tabular-nums",
                      answered && isCorrect && "border-primary bg-primary text-primary-foreground",
                      answered && isChosen && !isCorrect && "border-destructive bg-destructive text-destructive-foreground",
                      (!answered || (!isCorrect && !isChosen)) && "border-muted-foreground/30 text-muted-foreground",
                    )}>
                      {faNum(i + 1)}
                    </span>
                    <span dir="ltr" className={cn(
                      "font-en flex-1 text-left text-[13.5px] leading-6",
                      answered && isCorrect && "font-bold text-primary",
                      answered && isChosen && !isCorrect && "text-destructive",
                    )}>
                      {opt}
                    </span>
                    {answered && isCorrect && <CheckCircle2 size={16} className="shrink-0 text-primary" aria-hidden />}
                    {answered && isChosen && !isCorrect && <XCircle size={16} className="shrink-0 text-destructive" aria-hidden />}
                    {!answered && <kbd className="hidden rounded border bg-muted/70 px-1 font-en text-[11px] font-bold text-muted-foreground sm:inline">{i + 1}</kbd>}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div aria-live="polite" className="space-y-3 rise-in">
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[12.5px] leading-6">
                  <p className="mb-1 flex items-center gap-1.5 text-[11.5px] font-black text-amber-800 dark:text-amber-300">
                    <Lightbulb size={13} aria-hidden /> نکته و کلید تشریحی
                  </p>
                  <p>{q.explanation?.trim() ? q.explanation : EXPLAIN_NONE}</p>
                </div>
                <Button className="min-h-11 w-full gap-2 rounded-xl sm:w-auto sm:px-8" onClick={onNextQuestion}>
                  {idx < qs.length - 1 ? "سؤال بعدی" : "دیدن نتیجه"}
                  <kbd className="hidden rounded border border-primary/30 bg-primary/10 px-1.5 font-en text-[11px] font-bold sm:inline">↵</kbd>
                  <ArrowLeft size={15} aria-hidden />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {finished && (
        <div className="space-y-4">
          <Card className="border-emerald-500/30 bg-emerald-500/5">
            <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
              <span className="text-5xl" aria-hidden>{correctCount === qs.length ? "🎉" : "💪"}</span>
              <p className="text-[16px] font-black tabular-nums text-emerald-800 dark:text-emerald-200">
                {faNum(correctCount)} از {faNum(qs.length)} درست بود
              </p>
              <p className="max-w-sm text-[12.5px] leading-7 text-muted-foreground">
                {correctCount === qs.length
                  ? "دفتر از این خطاها پاک شد — همین‌قدر پیوسته تمرین کن!"
                  : "پاسخ‌های درست از دفتر حذف شدند؛ باقی‌مانده‌ها را دوباره تمرین کن تا دفتر سبز شود."}
              </p>
              <div className="flex w-full flex-col gap-2 pt-1 sm:flex-row sm:justify-center">
                <Button onClick={onRetryRemaining} className="min-h-11 gap-2 rounded-xl px-6" disabled={correctCount === qs.length}>
                  <Target size={16} aria-hidden />
                  تمرین دوباره (از باقی‌مانده‌ها)
                </Button>
                <Button variant="secondary" onClick={onBackToNotebook} className="min-h-11 rounded-xl bg-primary/10 px-6 text-primary hover:bg-primary/20">
                  بازگشت به دفتر
                </Button>
              </div>
            </CardContent>
          </Card>
          <HabitProgressBanner currentView="review" earnedPoints={3} onNavigate={onNavigate} />
        </div>
      )}
    </section>
  );
}
