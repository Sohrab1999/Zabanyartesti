"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { cn, faNum } from "@/lib/utils";
import type { useDailyGoal } from "@/lib/goal-store";
import { faWeekday, WEEKDAY_LABELS } from "../../kpi/heatmap-math";

const RING_CIRCUMFERENCE = 326.7;
const GOAL_PRESETS = [5, 10, 15, 20] as const;

/**
 * حلقهٔ پیشرفت امتیاز روزانه + کنترل سگمنتد لمسی + نوار ۷ روز اخیر قابل‌لمس.
 * منطبق با استاندارد دسترس‌پذیری لمسی و تایپوگرافی خوانا.
 */
export function TodayGoalRing({
  daily, compact = false, suppressGoalEcho = false,
}: {
  daily: ReturnType<typeof useDailyGoal>;
  compact?: boolean;
  suppressGoalEcho?: boolean;
}) {
  const todayEntry = daily.week[daily.week.length - 1];
  const [pickedDay, setPickedDay] = useState<number | null>(null);
  const selectedDay = daily.week.find((d) => d.day === pickedDay) ?? todayEntry ?? null;

  const done = daily.todayPoints >= daily.goal;
  const remaining = Math.max(0, daily.goal - daily.todayPoints);
  const dash = daily.pct > 0 ? (daily.pct / 100) * RING_CIRCUMFERENCE : 0;

  const headingLabel = done
    ? "هدف امروز کامل شد"
    : suppressGoalEcho
      ? `امتیاز امروز (این کتاب) · ${faNum(remaining)} مانده`
      : `هدف روزانه (این کتاب) · ${faNum(remaining)} مانده`;

  return (
    <div className={cn("flex flex-col justify-between gap-3", compact ? "p-0" : "h-full")}>
      <div className="flex items-center gap-3">
        <div className={cn("relative shrink-0", compact ? "h-16 w-16" : "h-20 w-20")}>
          <svg
            viewBox="0 0 120 120"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`پیشرفت امتیاز امروز: ${faNum(daily.todayPoints)} از ${faNum(daily.goal)} امتیاز`}
          >
            <circle cx="60" cy="60" r="52" fill="none" strokeWidth="11" className="stroke-muted" />
            {dash > 0 && (
              <circle
                cx="60" cy="60" r="52" fill="none" strokeWidth="11" strokeLinecap="round"
                className={done ? "stroke-amber-500" : "stroke-primary"}
                strokeDasharray={`${dash} ${RING_CIRCUMFERENCE}`}
                style={{ transition: "stroke-dasharray 0.6s cubic-bezier(0.22,1,0.36,1)" }}
              />
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
            <span className={cn("font-bold leading-none", compact ? "text-xs" : "text-sm")}>
              {faNum(daily.todayPoints)}/{faNum(daily.goal)}
            </span>
            <span className="mt-0.5 text-[11px] font-medium leading-none text-muted-foreground">امتیاز</span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
            {done && <CheckCircle2 size={14} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />}
            <span className="truncate">{headingLabel}</span>
          </p>
          <p className="text-[11px] leading-4 text-muted-foreground tabular-nums">
            واژه ({faNum(daily.todayCount)}) · مرور ({faNum(daily.todaySrs)}) · آزمون ({faNum(daily.todaySessions)})
            {daily.todayTexts > 0 ? ` · متن (${faNum(daily.todayTexts)})` : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1 rounded-xl border border-border/70 bg-muted/40 p-1" role="group" aria-label="تنظیم سقف هدف روزانه">
        {GOAL_PRESETS.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => daily.setGoal(n)}
            aria-pressed={daily.goal === n}
            className={cn(
              "min-h-10 rounded-lg text-xs font-bold tabular-nums transition-colors",
              daily.goal === n
                ? "bg-background text-primary shadow-sm ring-1 ring-primary/35"
                : "text-muted-foreground hover:bg-background/70 hover:text-foreground",
            )}
          >
            {faNum(n)}
          </button>
        ))}
      </div>

      <div className="space-y-1.5 border-t border-border/50 pt-2.5">
        <div className="grid grid-cols-7 gap-1" role="group" aria-label="فعالیت ۷ روز اخیر">
          {daily.week.map((d) => {
            const hit = d.count >= daily.goal;
            const active = d.count > 0;
            const isToday = d.day === todayEntry?.day;
            const isSelected = selectedDay?.day === d.day;
            const label = WEEKDAY_LABELS[faWeekday(d.day)] ?? "";
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => setPickedDay(d.day)}
                aria-pressed={isSelected}
                aria-label={`${label}${isToday ? " (امروز)" : ""}: ${faNum(d.count)} امتیاز`}
                className={cn(
                  "flex min-h-10 flex-col items-center justify-center gap-1 rounded-lg border border-transparent transition-colors",
                  isToday && "ring-1 ring-primary/60",
                  isSelected ? "border-border bg-muted/70 text-foreground" : "text-muted-foreground hover:bg-muted/40",
                )}
              >
                <span className={cn("h-2 w-5 rounded-sm transition-colors", hit ? "bg-amber-500" : active ? "bg-primary/70" : "bg-muted-foreground/25")} />
                <span className={cn("text-[11px] leading-none", isToday ? "font-bold text-primary" : "font-medium")}>{label}</span>
              </button>
            );
          })}
        </div>

        {selectedDay && (
          <p className="truncate text-[11px] text-muted-foreground tabular-nums" role="status" aria-live="polite">
            <span className="font-semibold text-foreground">
              {WEEKDAY_LABELS[faWeekday(selectedDay.day)]}{selectedDay.day === todayEntry?.day ? " (امروز)" : ""}
            </span>
            {selectedDay.count > 0
              ? ` · ${faNum(selectedDay.count)} امتیاز (${faNum(selectedDay.words)} واژه، ${faNum(selectedDay.srs)} مرور، ${faNum(selectedDay.sessions)} آزمون${selectedDay.texts > 0 ? `، ${faNum(selectedDay.texts)} متن` : ""})`
              : " · فعالیتی ثبت نشده"}
          </p>
        )}
      </div>
    </div>
  );
}
