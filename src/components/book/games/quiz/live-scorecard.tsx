"use client";

import { Flag, Keyboard, ListChecks, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { fmtTime } from "./helpers";
import type { FeedbackMode, Question } from "./types";

export interface QuizLiveScorecardProps {
  questions: Question[];
  answers: (number | null)[];
  index: number;
  correctCount: number;
  elapsed: number;
  feedbackMode?: FeedbackMode;
  hasQStar?: (id: string) => boolean;
  onSelectQuestion?: (targetIdx: number) => void;
  onRequestFinish?: () => void;
}

export function QuizLiveScorecard({
  questions, answers, index, correctCount, elapsed,
  feedbackMode = "instant", hasQStar, onSelectQuestion, onRequestFinish,
}: QuizLiveScorecardProps) {
  const isExam = feedbackMode === "exam";
  const answeredCount = answers.filter((a) => a !== null).length;
  const remainingCount = Math.max(0, questions.length - answeredCount);
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const dotStatus = (i: number): "correct" | "wrong" | "answered" | "pending" => {
    if (answers[i] == null) return "pending";
    if (isExam) return "answered";
    return answers[i] === questions[i]?.answer ? "correct" : "wrong";
  };

  return (
    <aside aria-label="پالت ناوبری و کارنامهٔ زندهٔ آزمون" className="hidden space-y-3.5 lg:sticky lg:top-20 lg:block">
      <Card className="border-primary/25 bg-gradient-to-b from-primary/8 to-transparent">
        <CardContent className="space-y-3.5 p-4">
          <p className="flex items-center gap-1.5 text-[12px] font-black">
            <ListChecks size={15} className="text-primary" aria-hidden />
            {isExam ? "برگهٔ پاسخ‌نامه (شبیه‌ساز امتحان)" : "پالت سؤالات و کارنامهٔ زنده"}
          </p>

          <div className="grid grid-cols-2 gap-2 text-center" role="status">
            <div className="rounded-xl border bg-card p-2.5">
              <p className="font-en text-xl font-black leading-7 text-primary tabular-nums">
                {(isExam ? answeredCount : correctCount).toLocaleString("fa-IR")}
              </p>
              <p className="text-[11px] font-bold text-muted-foreground">
                {isExam ? "پاسخ‌داده‌شده" : "پاسخ صحیح"}
              </p>
            </div>
            <div className="rounded-xl border bg-card p-2.5">
              <p className="font-en text-xl font-black leading-7 text-amber-600 tabular-nums dark:text-amber-400">
                {isExam ? remainingCount.toLocaleString("fa-IR") : `٪${accuracy.toLocaleString("fa-IR")}`}
              </p>
              <p className="text-[11px] font-bold text-muted-foreground">
                {isExam ? "سؤال مانده" : "دقت تا اینجا"}
              </p>
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-bold text-muted-foreground">
              ناوبری سریع سؤال‌ها (۱ تا {questions.length.toLocaleString("fa-IR")})
            </p>
            <div className="grid grid-cols-5 gap-1.5" role="navigation" aria-label="پالت پرش به سؤال‌ها">
              {questions.map((qq, i) => {
                const st = dotStatus(i);
                const starred = hasQStar?.(qq.id) ?? false;
                const statusLabel = st === "correct" ? "صحیح" : st === "wrong" ? "غلط" : st === "answered" ? "پاسخ‌داده‌شده" : "مانده";
                return (
                  <button
                    key={qq.id ?? i} type="button" onClick={() => onSelectQuestion?.(i)}
                    aria-current={i === index ? "step" : undefined}
                    title={`پرش به سؤال ${(i + 1).toLocaleString("fa-IR")}: ${statusLabel}`}
                    className={cn(
                      "relative flex h-8 items-center justify-center rounded-lg text-[11px] font-black tabular-nums transition-all hover:scale-105",
                      st === "correct" && "bg-primary/15 text-primary",
                      st === "wrong" && "bg-destructive/15 text-destructive",
                      st === "answered" && "bg-violet-500/20 text-violet-700 dark:text-violet-300",
                      st === "pending" && "bg-muted text-muted-foreground/80 hover:bg-muted/80",
                      i === index && "ring-2 ring-primary ring-offset-1 ring-offset-background",
                    )}
                  >
                    {(i + 1).toLocaleString("fa-IR")}
                    {starred && <Star size={9} className="absolute -top-1 -left-1 fill-yellow-500 text-yellow-500" aria-hidden />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            {isExam ? (
              <>
                <span className="flex items-center gap-1"><span aria-hidden className="h-2.5 w-2.5 rounded bg-violet-500/50" /> پاسخ‌داده‌شده</span>
                <span className="flex items-center gap-1"><span aria-hidden className="h-2.5 w-2.5 rounded bg-muted-foreground/30" /> مانده</span>
              </>
            ) : (
              <>
                <span className="flex items-center gap-1"><span aria-hidden className="h-2.5 w-2.5 rounded bg-primary/50" /> صحیح</span>
                <span className="flex items-center gap-1"><span aria-hidden className="h-2.5 w-2.5 rounded bg-destructive/50" /> غلط</span>
                <span className="flex items-center gap-1"><span aria-hidden className="h-2.5 w-2.5 rounded bg-muted-foreground/30" /> مانده</span>
              </>
            )}
          </div>

          <div className="space-y-1.5 rounded-xl border bg-card px-3 py-2.5 text-[11.5px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">پاسخ‌داده</span>
              <span className="font-black tabular-nums">{answeredCount.toLocaleString("fa-IR")} از {questions.length.toLocaleString("fa-IR")}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">زمان سپری‌شده</span>
              <span className="font-en font-black tabular-nums" dir="ltr">{fmtTime(elapsed)}</span>
            </div>
          </div>

          {onRequestFinish && (isExam || answeredCount > 0) && (
            <Button variant={isExam ? "default" : "outline"} size="sm" onClick={onRequestFinish} className="min-h-9 w-full gap-1.5 text-[11.5px] font-bold">
              <Flag size={13} aria-hidden />
              {isExam ? "پایان و تصحیح آزمون" : "پایان و ثبت آزمون"}
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-2 p-4">
          <p className="flex items-center gap-1.5 text-[11.5px] font-black">
            <Keyboard size={14} className="text-primary" aria-hidden /> میان‌برهای کیبورد آزمون
          </p>
          <ul className="space-y-1.5 text-[11px] leading-5 text-muted-foreground">
            <li className="flex items-center justify-between">
              <span>انتخاب گزینه ۱ تا ۴</span>
              <span className="flex gap-1 font-en text-[11px] font-bold">
                <kbd className="rounded border bg-muted px-1.5 py-0.5">1</kbd><span>..</span><kbd className="rounded border bg-muted px-1.5 py-0.5">4</kbd>
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span>سؤال بعدی / قبلی</span>
              <kbd className="rounded border bg-muted px-1.5 py-0.5 font-en text-[11px] font-bold">Enter / ←→</kbd>
            </li>
            <li className="flex items-center justify-between">
              <span>{isExam ? "نشانه‌گذاری سؤال" : "ستاره / توضیح هوشمند"}</span>
              <kbd className="rounded border bg-muted px-1.5 py-0.5 font-en text-[11px] font-bold">{isExam ? "S" : "S / E"}</kbd>
            </li>
          </ul>
        </CardContent>
      </Card>
    </aside>
  );
}
