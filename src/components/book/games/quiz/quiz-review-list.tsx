"use client";

import { useState } from "react";
import { BookMarked, CheckCircle2, Lightbulb, Loader2, NotebookPen, Play, Star, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useBookData } from "@/lib/book-context";
import { cn } from "@/lib/utils";
import { SpeakButton } from "../../speak-button";
import { ClickableEnText } from "../../word-lookup";
import { fmtTime } from "./helpers";
import type { Mode, Question } from "./types";

export interface QuizReviewListProps {
  questions: Question[]; answers: (number | null)[]; correctCount: number; scorePct: number;
  elapsed: number; mode: Mode; userName: string; loading: boolean;
  hasQStar: (id: string) => boolean; toggleQStar: (id: string) => void; startQuiz: (nextMode?: Mode) => void;
}

export function QuizReviewList({
  questions, answers, correctCount, scorePct, elapsed, mode,
  userName, loading, hasQStar, toggleQStar, startQuiz,
}: QuizReviewListProps) {
  const bookData = useBookData();
  const wrongCount = questions.length - correctCount;
  const [filter, setFilter] = useState<"wrong" | "all">(wrongCount > 0 ? "wrong" : "all");
  const bookLabel = bookData.info.title || "کتاب جامع زبان انگلیسی";

  const visibleItems = questions
    .map((q, i) => ({ q, i, isCorrect: answers[i] === q.answer }))
    .filter((item) => (filter === "wrong" ? !item.isCorrect : true));

  return (
    <>
      {wrongCount > 0 && (
        <div className="relative overflow-hidden rounded-2xl border border-amber-500/40 bg-gradient-to-l from-amber-500/10 via-amber-500/5 to-transparent p-4 no-print rise-in">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <NotebookPen size={19} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-black tabular-nums">
                {mode === "review"
                  ? `${wrongCount.toLocaleString("fa-IR")} سؤال هنوز در دفتر اشتباهات باقی مانده`
                  : `${wrongCount.toLocaleString("fa-IR")} سؤال در دفتر اشتباهات ثبت شد`}
              </p>
              <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                همین حالا فقط اشتباه‌هایت را مرور کن؛ با هر پاسخ درست از دفتر حذف می‌شوند.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => startQuiz("review")}
              disabled={loading}
              className="min-h-10 shrink-0 gap-1.5 bg-amber-500 text-white hover:bg-amber-600"
            >
              {loading ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Play size={14} aria-hidden />}
              مرور اشتباهات این دور
            </Button>
          </div>
        </div>
      )}

      {questions.length > 0 && (
        <Card className="no-print">
          <CardContent className="p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-black">
                <BookMarked size={16} className="text-amber-500" aria-hidden />
                مرور پاسخ‌ها (با کلید تشریحی و دیکشنری)
              </h3>
              <div className="flex items-center gap-1 rounded-xl border bg-muted/40 p-0.5" role="group" aria-label="فیلتر لیست مرور پاسخ‌ها">
                {wrongCount > 0 && (
                  <button type="button" aria-pressed={filter === "wrong"} onClick={() => setFilter("wrong")} className={cn("rounded-lg px-2.5 py-1 text-[11px] font-bold tabular-nums transition-all", filter === "wrong" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}>
                    فقط اشتباهات ({wrongCount.toLocaleString("fa-IR")})
                  </button>
                )}
                <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")} className={cn("rounded-lg px-2.5 py-1 text-[11px] font-bold tabular-nums transition-all", filter === "all" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}>
                  همهٔ سؤالات ({questions.length.toLocaleString("fa-IR")})
                </button>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {visibleItems.map(({ q, i, isCorrect }) => (
                <div key={q.id} className={cn("flex flex-col justify-between rounded-xl border bg-card p-3.5", isCorrect && "border-primary/30 bg-primary/5")}>
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div dir="ltr" className="font-en flex-1 text-left text-[12.5px] font-semibold leading-6">
                        <ClickableEnText text={q.text} />
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <SpeakButton text={q.text} size="sm" />
                        <button
                          type="button"
                          onClick={() => toggleQStar(q.id)}
                          aria-label={hasQStar(q.id) ? "حذف ستاره سؤال" : "ستاره‌دار کردن سؤال"}
                          aria-pressed={hasQStar(q.id)}
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all hover:scale-110",
                            hasQStar(q.id) ? "text-yellow-500" : "text-muted-foreground/50 hover:text-yellow-500",
                          )}
                        >
                          <Star size={14} className={cn(hasQStar(q.id) && "fill-yellow-500 star-pop")} />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px]">
                      {!isCorrect && (
                        <>
                          <span className="inline-flex items-center gap-1 font-bold text-destructive">
                            <XCircle size={12} aria-hidden />
                            پاسخ شما:{" "}
                            <span dir="ltr" className="font-en">
                              {answers[i] === -1 ? "وقت تمام شد" : answers[i] !== null ? q.options[answers[i] as number] : "بی‌پاسخ"}
                            </span>
                          </span>
                          <span aria-hidden className="text-muted-foreground">·</span>
                        </>
                      )}
                      <span className="inline-flex items-center gap-1 font-bold text-primary">
                        <CheckCircle2 size={12} aria-hidden />
                        {isCorrect ? "پاسخ صحیح شما:" : "صحیح:"}{" "}
                        <span dir="ltr" className="font-en">{q.options[q.answer]}</span>
                      </span>
                    </div>
                  </div>
                  {q.explanation?.trim() && (
                    <div className="mt-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11.5px] leading-6">
                      <span className="inline-flex items-center gap-1 font-bold text-amber-800 dark:text-amber-300">
                        <Lightbulb size={11} aria-hidden /> نکته:
                      </span>{" "}
                      {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="print-area hidden">
        <div className="print-card rounded-xl bg-white p-6 text-right">
          <div className="mb-4 flex items-center justify-between border-b pb-3">
            <p className="text-sm font-black">{bookLabel} — کارنامه آزمون</p>
            <p className="print-muted text-[12px] tabular-nums">
              {new Date().toLocaleDateString("fa-IR")} — {new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
          <div className="mb-4 grid grid-cols-4 gap-3 text-center">
            <div className="print-card rounded-lg border p-3"><p className="text-lg font-black tabular-nums">{scorePct.toLocaleString("fa-IR")}٪</p><p className="print-muted text-[11px]">دقت</p></div>
            <div className="print-card rounded-lg border p-3"><p className="text-lg font-black tabular-nums">{correctCount.toLocaleString("fa-IR")}</p><p className="print-muted text-[11px]">صحیح</p></div>
            <div className="print-card rounded-lg border p-3"><p className="text-lg font-black tabular-nums">{wrongCount.toLocaleString("fa-IR")}</p><p className="print-muted text-[11px]">نادرست</p></div>
            <div className="print-card rounded-lg border p-3"><p className="text-lg font-black tabular-nums">{fmtTime(elapsed)}</p><p className="print-muted text-[11px]">زمان</p></div>
          </div>
          {userName && <p className="print-muted mb-2 text-[12px]">دانش‌آموز: {userName}</p>}
          <p className="mb-1 text-[13px] font-black">پاسخ‌های نادرست برای مرور:</p>
          <ol className="list-decimal space-y-2 pr-5">
            {questions.map((q, i) =>
              answers[i] === q.answer ? null : (
                <li key={q.id} className="text-[11.5px] leading-6">
                  <span dir="ltr" className="font-en block font-semibold">{q.text}</span>
                  <span className="print-muted">
                    پاسخ درست: <b dir="ltr" className="font-en">{q.options[q.answer]}</b>
                    {answers[i] === -1 ? " — بدون پاسخ (وقت تمام شد)" : answers[i] !== null ? <> — پاسخ شما: <span dir="ltr" className="font-en">{q.options[answers[i] as number]}</span></> : " — بی‌پاسخ"}
                  </span>
                </li>
              ),
            )}
          </ol>
          <p className="print-muted mt-4 text-center text-[11px]">{bookLabel}</p>
        </div>
      </div>
    </>
  );
}
