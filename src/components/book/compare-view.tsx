"use client";

import { useState } from "react";
import { ArrowLeft, BarChart3, Info, RefreshCw, Users } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useBook } from "@/lib/book-context";
import type { BookId } from "@/data/books/types";
import { cn, faNum } from "@/lib/utils";
import { COMPARE_FILTER_TABS, type CompareFilterGroup } from "./compare/compare-types";
import { CompareBookCard } from "./compare/compare-book-card";
import { CompareBarChartCard, CompareHeatmapCard, CompareTrendChartCard } from "./compare/compare-charts";
import { useCompareData } from "./compare/use-compare-data";

export function CompareView({ onNavigate }: { onNavigate?: (view: string) => void }) {
  const { bookId, setBook } = useBook();
  const [filterGroup, setFilterGroup] = useState<CompareFilterGroup>("all");
  const { phase, payload, retry, rangeDays, rows, totalAttempts, barData, trendMeta, trendData, dayKeys } =
    useCompareData(filterGroup);

  if (phase === "loading") {
    return (
      <div className="space-y-5" aria-busy="true" aria-label="در حال بارگذاری آمار مقایسه‌ای">
        <div className="space-y-2">
          <Skeleton className="h-7 w-44 rounded-lg" />
          <Skeleton className="h-3.5 w-72 max-w-full rounded-md" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-9 w-9 rounded-lg" />
                <Skeleton className="mt-3 h-4 w-2/3 rounded-md" />
                <Skeleton className="mt-2 h-3 w-1/2 rounded-md" />
                <Skeleton className="mt-2.5 h-1.5 w-full rounded-sm" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card><CardContent className="p-5"><Skeleton className="h-[260px] w-full rounded-lg" /></CardContent></Card>
      </div>
    );
  }

  if (phase === "error") {
    return (
      <Alert variant="destructive" aria-label="خطا در دریافت آمار مقایسه‌ای">
        <RefreshCw size={16} aria-hidden />
        <AlertTitle>خطا در دریافت آمار مقایسه‌ای</AlertTitle>
        <AlertDescription>
          <p>اتصال را بررسی کنید و دوباره تلاش کنید.</p>
          <Button type="button" onClick={retry} className="mt-2 min-h-10 gap-1.5 rounded-lg px-4 font-semibold">
            <RefreshCw size={15} aria-hidden /> تلاش دوباره
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  const startQuiz = onNavigate ? () => onNavigate("quiz") : undefined;

  return (
    <div className="space-y-5">
      <header className="rise-in flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <BarChart3 size={20} className="text-primary" aria-hidden /> مقایسهٔ کتاب‌ها و پایه‌ها
          </h1>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            کارنامهٔ کتاب‌های کتابخانه کنار هم — روی هر کتاب بزنید تا کارنامهٔ همان کتاب باز شود.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border/80 bg-muted/60 px-3 py-1.5 text-xs font-semibold tabular-nums text-foreground">
            <Users size={13} aria-hidden /> {faNum(totalAttempts)} آزمون در این بخش
          </span>
          {onNavigate && (
            <Button type="button" variant="outline" size="sm" onClick={() => onNavigate("stats")} className="min-h-9 gap-1.5 rounded-lg text-xs font-semibold">
              کارنامه کتاب فعال <ArrowLeft size={13} aria-hidden />
            </Button>
          )}
        </div>
      </header>

      <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto snap-x snap-mandatory rounded-xl border bg-card/60 p-1.5" role="tablist" aria-label="فیلتر دستهٔ کتاب‌ها">
        {COMPARE_FILTER_TABS.map((tab) => {
          const active = filterGroup === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilterGroup(tab.id)}
              className={cn(
                "flex min-h-9 shrink-0 snap-start items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span>{tab.label}</span>
              <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] tabular-nums", active ? "bg-primary-foreground/20" : "bg-muted")}>
                {faNum(tab.count)}
              </span>
            </button>
          );
        })}
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label="خلاصهٔ آمار هر کتاب">
        {rows.map(({ meta, row }) => (
          <CompareBookCard
            key={meta.id}
            meta={meta}
            row={row}
            isCurrent={bookId === meta.id}
            onSelect={() => { setBook(meta.id as BookId); onNavigate?.("stats"); }}
          />
        ))}
      </section>

      <CompareBarChartCard barData={barData} onStartQuiz={startQuiz} />
      <CompareHeatmapCard rangeDays={rangeDays} rows={rows} heatmap={payload?.heatmap} dayKeys={dayKeys} />
      <CompareTrendChartCard trendData={trendData} trendMeta={trendMeta} onStartQuiz={startQuiz} />

      <p className="flex items-center gap-1.5 text-[11px] leading-5 text-muted-foreground">
        <Info size={13} className="shrink-0" aria-hidden />
        آمار مقایسه‌ای بر اساس مجموع آزمون‌های ثبت‌شده در سرور محاسبه می‌شود (بهترین نمره و تقویم فعالیت از ۹۰ روز اخیر، و روند دقت از ۳۰ روز اخیر).
      </p>
    </div>
  );
}
