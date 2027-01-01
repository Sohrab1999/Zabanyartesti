"use client";

import { lazy, Suspense } from "react";
import { BarChart3, Play, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ChartPoint } from "./analytics-shared";

const LazyAccuracyAreaChart = lazy(() =>
  import("../stats-charts").then((m) => ({ default: m.AccuracyAreaChart })),
);

export function AccuracyChartCard({
  chart,
  onStartQuiz,
}: {
  chart: ChartPoint[];
  onStartQuiz?: () => void;
}) {
  return (
    <Card className="rise-in lg:col-span-3">
      <CardContent className="p-5">
        <p className="mb-3 flex items-center gap-2 text-sm font-bold">
          <TrendingUp size={15} className="text-primary" aria-hidden />
          روند دقت آزمون‌ها (٪)
        </p>
        {chart.length >= 2 ? (
          <div className="h-56" dir="ltr">
            <Suspense
              fallback={
                <div className="h-56 w-full animate-pulse rounded-xl bg-muted/40" />
              }
            >
              <LazyAccuracyAreaChart data={chart} />
            </Suspense>
          </div>
        ) : (
          <div className="flex h-56 flex-col items-center justify-center gap-2.5 text-center text-xs text-muted-foreground">
            <BarChart3 size={24} className="opacity-45" aria-hidden />
            <p>برای دیدن روند دقت، حداقل ۲ آزمون برگزار کن.</p>
            {onStartQuiz && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onStartQuiz}
                className="min-h-9 gap-1.5 rounded-lg text-xs font-semibold focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Play size={13} aria-hidden />
                شروع اولین آزمون
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
