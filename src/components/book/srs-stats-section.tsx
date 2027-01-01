"use client";

import { lazy, Suspense, useMemo } from "react";
import {
  AlertTriangle, Brain, CalendarClock, CalendarDays, Gauge, Play, Repeat, TrendingDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSRSData } from "@/lib/srs-store";
import { useLocalDay } from "@/lib/local-day";
import { faNum } from "@/lib/utils";
import { summarizeSrsRecords } from "./stats/srs-stats-logic";

const LazySrsLoadBarChart = lazy(() =>
  import("./stats-charts").then((m) => ({ default: m.SrsLoadBarChart })),
);
const LazySrsCurveAreaChart = lazy(() =>
  import("./stats-charts").then((m) => ({ default: m.SrsCurveAreaChart })),
);

export function SrsStatsSection({ onNavigate }: { onNavigate?: (v: string) => void }) {
  const srs = useSRSData();
  const localDay = useLocalDay();
  const s = useMemo(() => {
    void localDay;
    return summarizeSrsRecords(srs);
  }, [srs, localDay]);

  const metrics = [
    { label: "سررسید امروز", value: faNum(s.due), icon: CalendarClock, color: "text-primary", iconColor: "text-primary/70" },
    { label: "کارت در چرخه", value: faNum(s.inCycle), icon: Repeat, color: "text-teal-600 dark:text-teal-400", iconColor: "text-teal-500/70" },
    { label: "دردسرساز", value: faNum(s.leech), icon: AlertTriangle, color: "text-amber-600 dark:text-amber-400", iconColor: "text-amber-500/70" },
    { label: "میانگین تسلط", value: `${faNum(s.mastery)}٪`, icon: Gauge, color: "text-emerald-600 dark:text-emerald-400", iconColor: "text-emerald-500/70" },
  ];

  return (
    <section className="space-y-3" aria-label="مرور فاصله‌دار (SRS)">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Brain size={17} className="text-emerald-500" aria-hidden />
            مرور فاصله‌دار (SRS)
          </h2>
          <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
            · {faNum(s.inCycle)} کارت در چرخه
          </span>
        </div>
        <Button type="button" size="sm" className="min-h-9 gap-1.5 rounded-lg text-xs font-semibold" onClick={() => onNavigate?.("review")}>
          <Play size={14} aria-hidden />
          شروع مرور امروز
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="list" aria-label="خلاصهٔ وضعیت مرور فاصله‌دار">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl border p-3" role="listitem">
            <div className="flex items-center justify-between gap-2">
              <p className={`text-xl font-bold leading-none tabular-nums ${m.color}`}>{m.value}</p>
              <m.icon size={15} className={`shrink-0 ${m.iconColor}`} aria-hidden />
            </div>
            <p className="mt-1.5 text-[11px] leading-4 text-muted-foreground">{m.label}</p>
          </div>
        ))}
      </div>

      {s.inCycle === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2.5 p-8 text-center">
            <Brain size={26} className="text-muted-foreground opacity-45" aria-hidden />
            <p className="text-xs leading-5 text-muted-foreground">
              هنوز کارتی در چرخهٔ مرور نیست — با فلش‌کارت‌ها یا «مرور امروز» شروع کن.
            </p>
            <Button type="button" variant="outline" size="sm" className="min-h-9 gap-1.5 rounded-lg text-xs font-semibold" onClick={() => onNavigate?.("review")}>
              <Play size={14} aria-hidden />
              رفتن به مرور امروز
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          <Card className="rise-in" aria-label="نمودار ستونی بار مرور ۷ روز آینده">
            <CardContent className="p-5">
              <p className="mb-3 flex items-center gap-2 text-sm font-bold">
                <CalendarDays size={15} className="text-emerald-500" aria-hidden />
                بار مرور ۷ روز آینده
              </p>
              <div dir="ltr" className="h-[200px]">
                <Suspense fallback={<div className="h-[200px] w-full animate-pulse rounded-xl bg-muted/40" />}>
                  <LazySrsLoadBarChart data={s.load} />
                </Suspense>
              </div>
            </CardContent>
          </Card>

          <Card className="rise-in rise-in-1" aria-label="نمودار سطحی منحنی فراموشی شخصی">
            <CardContent className="p-5">
              <p className="mb-3 flex items-center gap-2 text-sm font-bold">
                <TrendingDown size={15} className="text-amber-500" aria-hidden />
                منحنی فراموشی شخصی
              </p>
              <div dir="ltr" className="h-[200px]">
                <Suspense fallback={<div className="h-[200px] w-full animate-pulse rounded-xl bg-muted/40" />}>
                  <LazySrsCurveAreaChart data={s.curve} />
                </Suspense>
              </div>
              <p className="mt-2 text-center text-[11px] leading-4 text-muted-foreground">
                بر مبنای فاصلهٔ میانگین مرورهای فعلی تو — هرچه مرورها فاصله‌دارتر، افت کندتر.
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </section>
  );
}
