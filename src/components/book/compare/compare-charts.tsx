"use client";

import { lazy, Suspense } from "react";
import { LineChart as LineChartIcon, Play, Target, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { BookMetaRow } from "./compare-types";

export { CompareHeatmapCard } from "./compare-heatmap-card";

const LazyCompareBarChart = lazy(() =>
  import("./compare-recharts-inner").then((m) => ({ default: m.CompareBarChartInner })),
);

const LazyCompareTrendChart = lazy(() =>
  import("./compare-recharts-inner").then((m) => ({ default: m.CompareTrendChartInner })),
);

export function CompareBarChartCard({
  barData,
  onStartQuiz,
}: {
  barData: { short: string; gradeLabel: string; accuracy: number; hex: string }[];
  onStartQuiz?: () => void;
}) {
  return (
    <Card className="rise-in" aria-label="نمودار ستونی میانگین دقت هر پایه">
      <CardContent className="p-5">
        <p className="mb-3 flex items-center gap-2 text-sm font-bold">
          <Target size={15} className="text-primary" aria-hidden />
          میانگین دقت هر کتاب (٪)
        </p>
        {barData.length > 0 ? (
          <div className="h-[280px]" dir="ltr">
            <Suspense fallback={<div className="h-[280px] w-full animate-pulse rounded-xl bg-muted/40" />}>
              <LazyCompareBarChart barData={barData} />
            </Suspense>
          </div>
        ) : (
          <div className="flex h-[240px] flex-col items-center justify-center gap-2.5 text-center text-xs text-muted-foreground">
            <Target size={24} className="opacity-45" aria-hidden />
            <p>هنوز در هیچ کتابی آزمونی ثبت نشده است.</p>
            {onStartQuiz && (
              <Button type="button" variant="outline" size="sm" onClick={onStartQuiz} className="min-h-9 gap-1.5 rounded-lg text-xs font-semibold">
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

export function CompareTrendChartCard({
  trendData,
  trendMeta,
  onStartQuiz,
}: {
  trendData: Record<string, number | string>[];
  trendMeta: BookMetaRow[];
  onStartQuiz?: () => void;
}) {
  return (
    <Card className="rise-in" aria-label="نمودار خطی روند دقت ۳۰ روز اخیر به تفکیک کتاب">
      <CardContent className="p-5">
        <p className="mb-3 flex items-center gap-2 text-sm font-bold">
          <TrendingUp size={15} className="text-primary" aria-hidden />
          روند دقت ۳۰ روز اخیر (٪)
        </p>
        {trendData.length > 0 && trendMeta.length > 0 ? (
          <div className="h-[260px]" dir="ltr">
            <Suspense fallback={<div className="h-[260px] w-full animate-pulse rounded-xl bg-muted/40" />}>
              <LazyCompareTrendChart trendData={trendData} trendMeta={trendMeta} />
            </Suspense>
          </div>
        ) : (
          <div className="flex h-44 flex-col items-center justify-center gap-2.5 text-center text-xs text-muted-foreground">
            <LineChartIcon size={24} className="opacity-45" aria-hidden />
            <p>برای رسم روند، در ۳۰ روز اخیر آزمون برگزار کنید.</p>
            {onStartQuiz && (
              <Button type="button" variant="outline" size="sm" onClick={onStartQuiz} className="min-h-9 gap-1.5 rounded-lg text-xs font-semibold">
                <Play size={13} aria-hidden />
                شروع آزمون
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
