"use client";

import { ArrowRight, Flag, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum } from "@/lib/class-store";
import { summarizeLiveAnswers } from "./class-v2-helpers";
import type { AnswerRecord } from "./use-live-player";

export function LivePlayerFinished({
  sawLive,
  totalQuestions,
  answers,
  onExit,
}: {
  sawLive: boolean;
  totalQuestions: number;
  answers: Record<number, AnswerRecord>;
  onExit: () => void;
}) {
  if (!sawLive) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-8 text-center">
        <Flag size={24} className="text-muted-foreground" aria-hidden />
        <p className="text-[13.5px] text-muted-foreground">آزمون زنده‌ای در جریان نیست — شاید معلم تمام کرده باشد.</p>
        <Button variant="outline" onClick={onExit} className="min-h-11 gap-1.5 font-semibold">
          <ArrowRight size={16} aria-hidden /> بازگشت به کلاس
        </Button>
      </div>
    );
  }

  const summary = summarizeLiveAnswers(answers, totalQuestions);
  return (
    <div className="rise-in flex flex-col items-center gap-4 rounded-2xl border bg-card p-6 text-center sm:p-8">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Trophy size={24} aria-hidden />
      </div>
      <div className="space-y-1">
        <h2 className="text-lg font-bold">آزمون زنده تمام شد</h2>
        <p className="text-[12.5px] text-muted-foreground">نتیجه کامل در جدول برنده‌های کلاس نمایش داده می‌شود.</p>
      </div>
      {summary.totalQuestions > 0 && (
        <div className="grid w-full max-w-md grid-cols-3 gap-2 rounded-xl border bg-muted/30 p-3 tabular-nums">
          <div>
            <p className="text-[11px] text-muted-foreground">پاسخ درست</p>
            <p className="text-base font-bold text-emerald-700 dark:text-emerald-400">
              {faNum(summary.correct)}/{faNum(summary.totalQuestions)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">دقت</p>
            <p className="text-base font-bold text-primary">{faNum(summary.accuracy)}٪</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">میانگین زمان</p>
            <p className="text-base font-bold">{summary.avgSeconds != null ? `${faNum(summary.avgSeconds)} ث` : "—"}</p>
          </div>
        </div>
      )}
      <Button variant="outline" onClick={onExit} className="min-h-11 gap-1.5 font-semibold">
        <ArrowRight size={16} aria-hidden /> بازگشت به کلاس
      </Button>
    </div>
  );
}
