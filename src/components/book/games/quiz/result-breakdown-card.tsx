"use client";

import { BookOpen, Clock, HelpCircle, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { summarizeQuizBreakdown, type CategoryBreakdown } from "./quiz-session-logic";
import type { Question } from "./types";

interface ResultBreakdownCardProps {
  questions: Question[];
  answers: (number | null)[];
  elapsed: number;
}

function BreakdownRow({ label, icon, data }: { label: string; icon: React.ReactNode; data: CategoryBreakdown }) {
  const tone = data.accuracyPct >= 75 ? "bg-primary" : data.accuracyPct >= 50 ? "bg-amber-500" : "bg-destructive";
  const textTone = data.accuracyPct >= 75 ? "text-primary" : data.accuracyPct >= 50 ? "text-amber-700 dark:text-amber-300" : "text-destructive";

  return (
    <div className="space-y-1.5 rounded-xl border bg-muted/25 p-3">
      <div className="flex items-center justify-between gap-2 text-[12px]">
        <span className="inline-flex items-center gap-1.5 font-bold text-foreground">{icon}{label}</span>
        <span className="flex items-center gap-1.5 tabular-nums">
          <span className="text-[11px] text-muted-foreground">{data.correct.toLocaleString("fa-IR")} از {data.total.toLocaleString("fa-IR")}</span>
          <span aria-hidden className="text-muted-foreground">·</span>
          <span className={cn("font-black", textTone)}>{data.accuracyPct.toLocaleString("fa-IR")}٪</span>
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-[width] duration-700", tone)} style={{ width: `${Math.min(100, Math.max(0, data.accuracyPct))}%` }} />
      </div>
    </div>
  );
}

export function ResultBreakdownCard({ questions, answers, elapsed }: ResultBreakdownCardProps) {
  const summary = summarizeQuizBreakdown(questions, answers, elapsed);
  const hasCategories = summary.grammar.total > 0 || summary.vocabulary.total > 0;

  return (
    <Card className="border-border/70 no-print">
      <CardContent className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[13px] font-black text-foreground">تحلیل مهارتی این دور</h3>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] font-semibold tabular-nums text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Clock size={12} aria-hidden />
              میانگین هر سؤال: {summary.avgSecondsPerQuestion.toLocaleString("fa-IR")} ثانیه
            </span>
            <span aria-hidden>·</span>
            <span
              className={cn(
                "inline-flex items-center gap-1",
                summary.unansweredCount > 0 && "font-bold text-amber-700 dark:text-amber-300",
              )}
            >
              <HelpCircle size={12} aria-hidden />
              بی‌پاسخ: {summary.unansweredCount.toLocaleString("fa-IR")}
            </span>
          </div>
        </div>

        {hasCategories && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {summary.grammar.total > 0 && (
              <BreakdownRow
                label="گرامر"
                icon={<Sparkles size={13} className="text-primary" aria-hidden />}
                data={summary.grammar}
              />
            )}
            {summary.vocabulary.total > 0 && (
              <BreakdownRow
                label="واژگان"
                icon={<BookOpen size={13} className="text-amber-600 dark:text-amber-400" aria-hidden />}
                data={summary.vocabulary}
              />
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
