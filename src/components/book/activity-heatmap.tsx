"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { BookOpen, CalendarCheck, CalendarDays, RotateCcw, Target } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn, faNum } from "@/lib/utils";
import { useGoalData } from "@/lib/goal-store";
import { useLocalDay } from "@/lib/local-day";
import {
  LEVEL_CLASS, WEEKDAY_LABELS, buildHeatmapGrid, buildJalaliMonthHeaders, dayLabel, type DayCell,
} from "./kpi/heatmap-math";

const WIDE_QUERY = "(min-width: 1024px)";
function subscribeWide(cb: () => void) {
  const mq = window.matchMedia(WIDE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function ActivityHeatmap() {
  const data = useGoalData();
  const today = useLocalDay();
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_QUERY).matches, () => false);
  const weeks = wide ? 26 : 12;
  const totalDays = weeks * 7;

  const grid = useMemo(
    () => buildHeatmapGrid(data.log, data.sessionLog, weeks, today, data.srsLog, data.textLog),
    [data.log, data.sessionLog, data.srsLog, data.textLog, weeks, today],
  );
  const monthHeaders = useMemo(() => buildJalaliMonthHeaders(grid.cols, grid.today), [grid.cols, grid.today]);

  const [pickedDay, setPickedDay] = useState<number | null>(null);
  const selectedCell: DayCell | null = useMemo(() => {
    const flat = grid.cols.flat().filter((c) => c.day <= grid.today);
    if (pickedDay !== null) {
      const hit = flat.find((c) => c.day === pickedDay);
      if (hit) return hit;
    }
    return flat.find((c) => c.day === grid.today) ?? flat[flat.length - 1] ?? null;
  }, [grid, pickedDay]);

  const sessionAndTextLabel = grid.totalTexts > 0
    ? `${faNum(grid.totalSessions)} آزمون · ${faNum(grid.totalTexts)} متن`
    : "جلسه آزمون و متن";

  const tiles = [
    { icon: CalendarCheck, label: "روز فعال", value: `${faNum(grid.activeDays)} از ${faNum(totalDays)}`, color: "text-primary", bg: "bg-primary/10" },
    { icon: BookOpen, label: "واژه یادگرفته", value: faNum(grid.totalWords), color: "text-teal-600 dark:text-teal-400", bg: "bg-teal-500/10" },
    { icon: RotateCcw, label: "مرور SRS", value: faNum(grid.totalSrs), color: "text-violet-600 dark:text-violet-400", bg: "bg-violet-500/10" },
    { icon: Target, label: sessionAndTextLabel, value: faNum(grid.totalSessions + grid.totalTexts), color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500/10" },
  ];

  return (
    <Card className="rise-in rise-in-2">
      <CardContent className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <p className="flex items-center gap-2 text-sm font-bold text-foreground">
              <CalendarDays size={15} className="text-primary" aria-hidden="true" />
              تقویم فعالیت {faNum(weeks)} هفته اخیر
            </p>
            <p className="text-[11px] text-muted-foreground">فعالیت ثبت‌شده در همین کتاب</p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>کم</span>
            {([0, 1, 2, 3, 4] as const).map((l) => (
              <span key={l} className={cn("h-3 w-3 rounded-[4px] border border-black/5 dark:border-white/5", LEVEL_CLASS[l])} />
            ))}
            <span>زیاد</span>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-center lg:gap-6">
          <div className="heatmap-scroll overflow-x-auto pb-1.5">
            <div className="inline-flex min-w-max flex-col gap-1.5 pl-2">
              <div className="flex items-end gap-[3px] pr-6">
                {monthHeaders.map((label, wi) => (
                  <span key={wi} className="relative h-4 w-4 shrink-0 text-[11px] font-medium text-muted-foreground lg:w-3.5">
                    {label && (
                      <span className={cn("absolute top-0 whitespace-nowrap", wi >= monthHeaders.length - 2 ? "left-0" : "right-0")}>
                        {label}
                      </span>
                    )}
                  </span>
                ))}
              </div>
              <div className="flex gap-[3px]" role="grid" aria-label="تقویم روزانه فعالیت یادگیری">
                <div className="ml-1 flex flex-col gap-[3px]">
                  {WEEKDAY_LABELS.map((w, i) => (
                    <span key={w} className={cn("flex h-4 w-5 items-center justify-center text-[11px] leading-none text-muted-foreground lg:h-3.5", i % 2 === 1 && "opacity-55")}>{w}</span>
                  ))}
                </div>
                {grid.cols.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-[3px]" role="row">
                    {week.map((cell) => {
                      const isToday = cell.day === grid.today;
                      const isFuture = cell.day > grid.today;
                      const isSelected = selectedCell?.day === cell.day;
                      if (isFuture) {
                        return <span key={cell.day} aria-hidden="true" className="block h-4 w-4 rounded-[4px] border border-dashed border-black/10 bg-transparent opacity-35 dark:border-white/10 lg:h-3.5 lg:w-3.5" />;
                      }
                      const tip = `${dayLabel(cell.day)} — ${cell.score > 0 ? `${faNum(cell.words)} واژه، ${faNum(cell.srs)} مرور SRS، ${faNum(cell.sessions)} آزمون${cell.texts > 0 ? `، ${faNum(cell.texts)} متن` : ""}` : "بدون فعالیت"}`;
                      return (
                        <button
                          key={cell.day} type="button" title={tip} aria-label={tip} aria-pressed={isSelected} onClick={() => setPickedDay(cell.day)}
                          className={cn(
                            "hm-cell block h-4 w-4 rounded-[4px] border border-black/5 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 dark:border-white/5 lg:h-3.5 lg:w-3.5",
                            LEVEL_CLASS[cell.level], isToday && "ring-1 ring-primary/70",
                            isSelected && "scale-110 ring-2 ring-foreground ring-offset-1 ring-offset-background",
                          )}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {tiles.map((t) => (
              <div key={t.label} className="flex min-w-0 items-center gap-2.5 rounded-xl border border-border/70 bg-card p-3 transition-colors hover:border-primary/40">
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", t.bg, t.color)}>
                  <t.icon size={16} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-none tabular-nums sm:text-base">{t.value}</p>
                  <p className="mt-1 truncate text-[11px] text-muted-foreground">{t.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedCell && (
          <div role="status" aria-live="polite" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/40 px-3.5 py-2 text-xs">
            <span className="font-semibold text-foreground">
              {dayLabel(selectedCell.day)}
              {selectedCell.day === grid.today && <span className="mr-1.5 text-primary">(امروز)</span>}
            </span>
            <span className="tabular-nums text-muted-foreground">
              {selectedCell.score > 0
                ? `${faNum(selectedCell.words)} واژه · ${faNum(selectedCell.srs)} مرور SRS · ${faNum(selectedCell.sessions)} آزمون${selectedCell.texts > 0 ? ` · ${faNum(selectedCell.texts)} متن` : ""}`
                : "فعالیتی در این روز ثبت نشده است"}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
