"use client";

import { CheckCircle2, Lightbulb, Loader2, RefreshCw, SearchCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { faNum } from "@/components/book/games/shared";
import { AI_FALLBACK_LABEL } from "./ai-pipeline";
import { ErrorDrillCard } from "./error-drill-card";
import { useErrorAnalysis } from "./use-error-analysis";

export function ErrorAnalysisPanel({ onGoQuiz }: { onGoQuiz?: () => void } = {}) {
  const ea = useErrorAnalysis();

  if (ea.count === 0) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-muted/35 px-3.5 py-2.5 text-xs text-muted-foreground">
        <CheckCircle2 size={14} className="shrink-0 text-primary" aria-hidden />
        <span>هنوز اشتباهی ثبت نشده — دفتر خطاها سبز است.</span>
      </div>
    );
  }

  return (
    <Card className="border-primary/20 bg-card/60">
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[13px] font-black">
            <SearchCheck size={15} className="text-primary" aria-hidden />
            تحلیل هوشمند خطاها
          </p>
          <span className="text-xs font-bold tabular-nums text-muted-foreground">
            دفتر خطاها: {faNum(ea.count)} مورد
          </span>
        </div>
        <p className="text-xs leading-6 text-muted-foreground">
          الگوی اشتباه‌های اخیرت را می‌یابد و تمرین اختصاصی می‌سازد
        </p>

        <Button
          type="button"
          className="min-h-11 w-full gap-2 rounded-xl"
          onClick={() => void ea.analyze()}
          disabled={ea.loading}
          aria-busy={ea.loading}
        >
          {ea.loading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <SearchCheck size={16} aria-hidden />}
          تحلیل اشتباهاتم ({faNum(ea.count)} مورد)
        </Button>

        {ea.loading && (
          <div role="status" className="flex items-center justify-center gap-2 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-[13px] font-bold text-primary">
            <Loader2 size={16} className="animate-spin" aria-hidden />
            دارم اشتباه‌هایت را تحلیل می‌کنم…
          </div>
        )}

        {ea.analysis && !ea.loading && (
          <div className="space-y-3 pt-1">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold">
                <span className="font-black text-emerald-700 dark:text-emerald-300">الگوی خطا</span>
                {ea.cached && <span className="text-muted-foreground">· تحلیل ذخیره‌شده</span>}
                {ea.isFallback && <span className="text-muted-foreground">· {AI_FALLBACK_LABEL}</span>}
              </div>
              <p className="mt-2 text-[14px] font-black leading-7 text-emerald-800 dark:text-emerald-200">
                {ea.analysis.pattern}
              </p>
              <p className="mt-1.5 text-[13px] leading-7 text-foreground">{ea.analysis.summary}</p>
            </div>

            <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-black text-amber-800 dark:text-amber-200">
                <Lightbulb size={14} aria-hidden />
                نکتهٔ طلایی
              </p>
              <p className="mt-1.5 text-[13px] leading-7 text-foreground">{ea.analysis.tip}</p>
            </div>

            <ErrorDrillCard
              current={ea.current}
              drillIdx={ea.drillIdx}
              total={ea.drill.length}
              pick={ea.pick}
              answered={ea.answered}
              finished={ea.finished}
              correctCount={ea.correctCount}
              canAdvance={ea.answered && ea.drillIdx < ea.drill.length}
              advanceLabel={ea.drillIdx < ea.drill.length - 1 ? "سؤال بعدی" : "مشاهده نتیجه تمرین"}
              onAnswer={ea.answerDrill}
              onAdvance={() => ea.setDrillIdx((i) => i + 1)}
              onRestartDrill={ea.restartDrill}
              onGoQuiz={onGoQuiz}
            />

            <Button
              type="button"
              variant="secondary"
              className="min-h-11 w-full gap-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20"
              onClick={() => void ea.analyze()}
              disabled={ea.loading}
              aria-label="اجرای دوبارهٔ تحلیل خطاها"
            >
              <RefreshCw size={14} aria-hidden />
              تحلیل دوباره
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
