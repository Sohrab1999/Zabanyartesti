"use client";

import {
  ArrowLeft, BookOpen, CalendarCheck, CalendarRange,
  ClipboardList, FileText, Library, NotebookPen, Star,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useBookData } from "@/lib/book-context";
import type { useDailyInfo } from "@/lib/daily-store";
import type { useWeeklyInfo } from "@/lib/weekly-store";
import type { HomePulses } from "@/hooks/use-home-attempts-and-pulses";
import type { NextActionId } from "@/lib/next-action";
import { setViewIntent } from "@/lib/view-intent";
import { faNum } from "@/lib/utils";
import type { ViewId } from "../app-header";
import { ChallengeRowButton } from "./challenge-row-button";

/** ردیف فشردهٔ «چالش‌های جمعی کلاس» بدون تکرار وقتی چالش روزانه یا هفتگی اقدام #۱ باشد. */
export function HomeChallengeCards({
  dailyInfo, weekly, pulses, primaryActionId, onNavigate,
}: {
  dailyInfo: ReturnType<typeof useDailyInfo>;
  weekly: ReturnType<typeof useWeeklyInfo>;
  pulses: HomePulses;
  primaryActionId?: NextActionId;
  onNavigate: (v: ViewId) => void;
}) {
  const dailyFeatured = primaryActionId === "daily-challenge" || primaryActionId === "welcome";
  const weeklyFeatured = primaryActionId === "weekly-challenge";
  const dailySubtitle = pulses.daily && pulses.daily.players > 0
    ? `امروز ${faNum(pulses.daily.players)} نفر شرکت کردند${pulses.daily.avg !== null ? ` · میانگین ${faNum(pulses.daily.avg)}٪` : ""}`
    : dailyInfo.doneToday
      ? `رکورد امروز ${faNum(dailyInfo.bestToday ?? 0)}٪ · مجموع ${faNum(dailyInfo.totalDone)} چالش`
      : "۵ سؤال یکسان برای همهٔ کلاس";
  const weeklySubtitle = pulses.weekly && pulses.weekly.players > 0
    ? `این هفته ${faNum(pulses.weekly.players)} نفر شرکت کردند${pulses.weekly.avg !== null ? ` · میانگین ${faNum(pulses.weekly.avg)}٪` : ""}`
    : weekly.doneThisWeek
      ? `رکورد این هفته ${faNum(weekly.bestThisWeek ?? 0)}٪ · تا شنبه فرصت ارتقا داری`
      : "۱۰ سؤال قطعی این هفته برای همهٔ کلاس";

  return (
    <section aria-label="چالش‌های جمعی کلاس" className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <h2 className="font-bold text-foreground">چالش‌های جمعی کلاس</h2>
        {dailyFeatured && <span>چالش روزانه در برنامهٔ امروز آماده است</span>}
        {weeklyFeatured && <span>چالش هفتگی در برنامهٔ امروز آماده است</span>}
      </div>
      <div className={!dailyFeatured && !weeklyFeatured ? "grid grid-cols-1 gap-3 lg:grid-cols-2" : "grid grid-cols-1 gap-3"}>
        {!dailyFeatured && (
          <ChallengeRowButton
            title="چالش روزانه"
            meta="· ۵ سؤال · امروز"
            subtitle={dailySubtitle}
            done={dailyInfo.doneToday}
            bestPct={dailyInfo.bestToday}
            tone="amber"
            icon={CalendarCheck}
            onClick={() => { setViewIntent({ view: "quiz", action: "daily" }); onNavigate("quiz"); }}
          />
        )}
        {!weeklyFeatured && (
          <ChallengeRowButton
            title="چالش هفتگی"
            meta={`· هفتهٔ ${faNum(weekly.weekIndex)} شمسی · ۱۰ سؤال`}
            subtitle={weeklySubtitle}
            done={weekly.doneThisWeek}
            bestPct={weekly.bestThisWeek}
            tone="violet"
            icon={CalendarRange}
            onClick={() => { setViewIntent({ view: "quiz", action: "weekly" }); onNavigate("quiz"); }}
          />
        )}
      </div>
    </section>
  );
}

export function HomeStatsRow() {
  const data = useBookData();
  const items = [
    { icon: BookOpen, label: "واژه", value: data.stats.words, color: "text-primary" },
    { icon: ClipboardList, label: "تست", value: data.stats.questions, color: "text-amber-500" },
    { icon: FileText, label: "متن و مکالمه", value: data.stats.readings + data.stats.conversations, color: "text-teal-500" },
    { icon: Library, label: "مدخل دیکشنری", value: data.stats.dictionary, color: "text-orange-500" },
  ];
  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((s, i) => (
        <Card key={s.label} className={`rise-in rise-in-${i + 1} border/60`}>
          <CardContent className="flex items-center gap-3 p-4">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-muted ${s.color}`}>
              <s.icon size={19} aria-hidden="true" />
            </span>
            <div>
              <p className="text-xl font-bold leading-none tabular-nums">{faNum(s.value)}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{s.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

export function HomeMistakesAndStarredRow({
  mistakeCount, starredQCount, onNavigate,
}: {
  mistakeCount: number; starredQCount: number; onNavigate: (v: ViewId) => void;
}) {
  if (mistakeCount <= 0 && starredQCount <= 0) return null;
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      {mistakeCount > 0 && (
        <button type="button" onClick={() => onNavigate("notebook")} className="rise-in group flex min-h-14 w-full min-w-0 max-w-full items-center gap-3 overflow-hidden rounded-2xl border border-amber-500/35 bg-card p-4 text-right transition-colors hover:border-amber-500/60 hover:bg-amber-500/5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
            <NotebookPen size={19} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-[13px] font-bold">
              <span>دفتر اشتباهات تو</span>
              <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300 tabular-nums">· {faNum(mistakeCount)} سؤال</span>
            </span>
            <span className="mt-0.5 block truncate text-[11.5px] text-muted-foreground">
              با «مرور هوشمند» هر سؤال را درست پاسخ دهی از دفتر حذف می‌شود.
            </span>
          </span>
          <ArrowLeft size={16} className="shrink-0 text-amber-600 transition-transform group-hover:-translate-x-0.5 dark:text-amber-400" aria-hidden="true" />
        </button>
      )}
      {starredQCount > 0 && (
        <button type="button" onClick={() => { setViewIntent({ view: "quiz", action: "starred" }); onNavigate("quiz"); }} className="rise-in group flex min-h-14 w-full min-w-0 max-w-full items-center gap-3 overflow-hidden rounded-2xl border border-yellow-500/35 bg-card p-4 text-right transition-colors hover:border-yellow-500/60 hover:bg-yellow-500/5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-500/12 text-yellow-600 dark:text-yellow-400">
            <Star size={19} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-[13px] font-bold">
              <span>سؤال‌های ستاره‌دار تو</span>
              <span className="text-[11px] font-medium text-yellow-700 dark:text-yellow-300 tabular-nums">· {faNum(starredQCount)} سؤال</span>
            </span>
            <span className="mt-0.5 block truncate text-[11.5px] text-muted-foreground">
              نکته‌های سخت نشانه‌گذاری‌شده — مستقیم در یک دور تمرینی مرور کن.
            </span>
          </span>
          <ArrowLeft size={16} className="shrink-0 text-yellow-600 transition-transform group-hover:-translate-x-0.5 dark:text-yellow-400" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
