"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { faDay, type DayCount } from "./kpi-helpers";
import { fillDailyWindowSeries } from "./kpi-series";

export { KpiLevelBreakdown } from "./kpi-level-breakdown";

/**
 * نمودار میله‌ای پیوستهٔ بازگشت روزانه (شامل روزهای بدون فعالیت با مقدار صفر).
 * هر ستون یک دکمهٔ قابل لمس و فوکوس کیبوردی است و خلاصهٔ روز انتخاب‌شده بالای نمودار نمایش داده می‌شود.
 */
export function KpiDailyChart({
  days,
  windowDays,
  generatedAt,
}: {
  days: DayCount[];
  windowDays: number;
  generatedAt?: string;
}) {
  const series = useMemo(
    () => fillDailyWindowSeries(days, windowDays, generatedAt ?? new Date()),
    [days, windowDays, generatedAt],
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const activeDaysCount = series.filter((d) => d.starts > 0).length;
  const maxDay = Math.max(1, ...series.map((d) => d.starts));

  const defaultDay =
    [...series].reverse().find((d) => d.starts > 0) ?? series[series.length - 1] ?? null;
  const inspected =
    (selectedDate ? series.find((d) => d.date === selectedDate) : null) ?? defaultDay;

  const firstLabel = series[0] ? faDay(series[0].date) : "";
  const lastLabel = series[series.length - 1] ? faDay(series[series.length - 1]!.date) : "";

  return (
    <section className="rounded-2xl border bg-card/60 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[13px] font-black">بازگشت روزانه</h3>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] tabular-nums text-muted-foreground">
          {inspected && (
            <span className="font-bold text-foreground">
              {faDay(inspected.date)} ·{" "}
              {inspected.starts > 0 ? `${faNum(inspected.starts)} دور` : "بدون فعالیت"}
            </span>
          )}
          <span aria-hidden>·</span>
          <span>
            {faNum(activeDaysCount)} روز فعال از {faNum(series.length)} روز
          </span>
        </div>
      </div>

      <div
        className={cn(
          "mt-3 flex h-24 items-end",
          series.length <= 10 ? "gap-1.5" : "gap-0.5",
        )}
        role="group"
        aria-label={`نمودار روزانهٔ ${faNum(series.length)} روز اخیر — برای جزئیات هر روز لمس یا انتخاب کنید`}
      >
        {series.map((d) => {
          const isSelected = inspected?.date === d.date;
          const hasActivity = d.starts > 0;
          const heightPct = hasActivity ? Math.max(12, Math.round((d.starts / maxDay) * 100)) : 0;
          const ariaLabel = hasActivity
            ? `${faDay(d.date)} — ${faNum(d.starts)} دور شروع‌شده`
            : `${faDay(d.date)} — بدون فعالیت`;

          return (
            <button
              key={d.date}
              type="button"
              onClick={() => setSelectedDate(d.date)}
              onMouseEnter={() => setSelectedDate(d.date)}
              onFocus={() => setSelectedDate(d.date)}
              aria-label={ariaLabel}
              aria-pressed={isSelected}
              className={cn(
                "group flex h-full flex-1 items-end rounded-t-md p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60",
                isSelected && "bg-emerald-500/8",
              )}
            >
              <span
                className={cn(
                  "block w-full rounded-t-md transition-colors",
                  hasActivity
                    ? d.starts / maxDay > 0.66
                      ? "bg-emerald-500 group-hover:bg-emerald-600"
                      : d.starts / maxDay > 0.33
                        ? "bg-emerald-500/75 group-hover:bg-emerald-600"
                        : "bg-emerald-500/50 group-hover:bg-emerald-600"
                    : "h-1 bg-muted-foreground/25 group-hover:bg-muted-foreground/45",
                  isSelected && hasActivity && "bg-emerald-600 dark:bg-emerald-400",
                )}
                style={hasActivity ? { height: `${heightPct}%` } : undefined}
              />
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] tabular-nums text-muted-foreground">
        <span>{firstLabel}</span>
        <span>اوج: {faNum(activeDaysCount > 0 ? maxDay : 0)} دور در روز</span>
        <span>{lastLabel}</span>
      </div>
    </section>
  );
}
