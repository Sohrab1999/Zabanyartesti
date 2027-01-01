"use client";

import {
  CalendarCheck, CalendarRange, Gauge, Hourglass, Layers,
  ListChecks, Loader2, Play, Printer, RotateCcw, Star, Timer, Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ViewId } from "../../app-header";
import { HabitProgressBanner } from "../../habit-progress-banner";
import { Confetti, fmtTime } from "./helpers";
import { QuizReviewList } from "./quiz-review-list";
import { ResultBreakdownCard } from "./result-breakdown-card";
import type { Mode, Question } from "./types";

export interface ResultViewProps {
  questions: Question[];
  answers: (number | null)[];
  correctCount: number;
  scorePct: number;
  elapsed: number;
  mode: Mode;
  level: string;
  timed: number;
  userName: string;
  loading: boolean;
  hasQStar: (id: string) => boolean;
  toggleQStar: (id: string) => void;
  reset: () => void;
  startQuiz: (nextMode?: Mode) => void;
  onRepeatSame?: () => void;
  onNavigate?: (v: ViewId) => void;
}

export function ResultView({
  questions, answers, correctCount, scorePct, elapsed, mode,
  level, timed, userName, loading, hasQStar, toggleQStar, reset, startQuiz, onRepeatSame, onNavigate,
}: ResultViewProps) {
  const liveScore = `نمرهٔ شما ${scorePct.toLocaleString("fa-IR")} درصد است؛ از ${questions.length.toLocaleString("fa-IR")} سؤال، به ${correctCount.toLocaleString("fa-IR")} سؤال پاسخ درست دادید.`;
  const message =
    scorePct >= 90
      ? "فوق‌العاده بود! تو آماده‌ی کنکوری 🏆"
      : scorePct >= 70
        ? "خیلی خوب! فقط کمی تمرین بیشتر 💪"
        : scorePct >= 50
          ? "قابل قبول؛ درسنامه‌ها را یک مرور کن 📖"
          : "نگران نباش! از واژگان و گرامر شروع کن و دوباره امتحان بده ✨";

  const handleRepeat = () => {
    if (onRepeatSame) onRepeatSame();
    else startQuiz(mode);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4 rise-in xl:max-w-3xl">
      <Card className="result-pop relative overflow-hidden border-primary/30 no-print">
        {scorePct >= 80 && <Confetti />}
        <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
          <p role="status" aria-live="polite" className="sr-only">{liveScore}</p>
          <div className="relative h-36 w-36">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle cx="60" cy="60" r="52" fill="none" strokeWidth="12" className="stroke-muted" />
              <circle
                cx="60" cy="60" r="52" fill="none" strokeWidth="12" strokeLinecap="round"
                className={cn(
                  "transition-all duration-1000",
                  scorePct >= 70 ? "stroke-primary" : scorePct >= 50 ? "stroke-amber-500" : "stroke-destructive",
                )}
                strokeDasharray={`${(scorePct / 100) * 326.7} 326.7`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
              <p className="text-3xl font-black">{scorePct.toLocaleString("fa-IR")}٪</p>
              <p className="text-[11px] text-muted-foreground">
                {correctCount.toLocaleString("fa-IR")} از {questions.length.toLocaleString("fa-IR")}
              </p>
            </div>
          </div>
          <p className="text-sm font-bold">{message}</p>
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 text-[12px] tabular-nums text-muted-foreground">
            <span className="flex items-center gap-1"><Timer size={13} aria-hidden /> {fmtTime(elapsed)}</span>
            <span className="flex items-center gap-1"><ListChecks size={13} aria-hidden /> {questions.length.toLocaleString("fa-IR")} سؤال</span>
            <span className="flex items-center gap-1"><Trophy size={13} aria-hidden /> {correctCount.toLocaleString("fa-IR")} صحیح</span>
            {mode === "daily" && (
              <span className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                <CalendarCheck size={13} aria-hidden /> چالش روزانه {new Date().toLocaleDateString("fa-IR", { month: "short", day: "numeric" })}
              </span>
            )}
            {mode === "weekly" && (
              <span className="flex items-center gap-1 font-bold text-violet-600 dark:text-violet-400">
                <CalendarRange size={13} aria-hidden /> چالش هفتگی {new Date().toLocaleDateString("fa-IR", { month: "short", day: "numeric" })}
              </span>
            )}
            {mode === "starred" && (
              <span className="flex items-center gap-1 font-bold text-yellow-600 dark:text-yellow-400">
                <Star size={13} aria-hidden /> تمرین ستاره‌دارها
              </span>
            )}
            {mode === "combined" && (
              <span className="flex items-center gap-1 font-bold text-teal-600 dark:text-teal-400">
                <Layers size={13} aria-hidden /> مرور ترکیبی
              </span>
            )}
            {mode === "normal" && level !== "all" && (
              <span className="flex items-center gap-1 font-bold"><Gauge size={13} aria-hidden /> سطح {level}</span>
            )}
            {timed > 0 && mode !== "daily" && mode !== "weekly" && (
              <span className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                <Hourglass size={13} aria-hidden /> حالت زمان‌دار ({timed.toLocaleString("fa-IR")} ثانیه‌ای)
              </span>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-2 no-print">
            <Button onClick={handleRepeat} disabled={loading} className="min-h-10 gap-2">
              {loading ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Play size={15} aria-hidden />}
              دور جدید با همین تنظیمات
            </Button>
            <Button onClick={reset} variant="outline" className="min-h-10 gap-2">
              <RotateCcw size={15} aria-hidden />آزمون جدید
            </Button>
            <Button onClick={() => window.print()} variant="outline" className="min-h-10 gap-2">
              <Printer size={15} aria-hidden />چاپ کارنامه
            </Button>
          </div>
        </CardContent>
      </Card>

      <ResultBreakdownCard questions={questions} answers={answers} elapsed={elapsed} />
      <HabitProgressBanner currentView="quiz" earnedPoints={3} onNavigate={onNavigate} />

      <QuizReviewList
        questions={questions}
        answers={answers}
        correctCount={correctCount}
        scorePct={scorePct}
        elapsed={elapsed}
        mode={mode}
        userName={userName}
        loading={loading}
        hasQStar={hasQStar}
        toggleQStar={toggleQStar}
        startQuiz={startQuiz}
      />
    </div>
  );
}
