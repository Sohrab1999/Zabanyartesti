"use client";

import { useMemo } from "react";
import { BookOpen, Brain, ClipboardList, Flame, Medal, Star, Target, Trophy } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useSRSData } from "@/lib/srs-store";
import { useLocalDay } from "@/lib/local-day";
import { cn, faNum } from "@/lib/utils";
import { ACHIEVEMENTS, isSameLeaderName, type AchContext, type LeaderRow } from "@/lib/stats-helpers";
import { summarizeSrsRecords } from "./srs-stats-logic";

export interface StatsKpiStripProps {
  achContext: AchContext;
  accuracy: number;
  streakCount: number;
  vocabTotal: number;
  unlocked: number;
  starredQCount: number;
  sortedLeaders: readonly LeaderRow[];
  userName: string;
}

export function StatsKpiStrip({
  achContext, accuracy, streakCount, vocabTotal, unlocked, starredQCount, sortedLeaders, userName,
}: StatsKpiStripProps) {
  const srs = useSRSData();
  const localDay = useLocalDay();
  const srsSummary = useMemo(() => {
    void localDay;
    return summarizeSrsRecords(srs);
  }, [srs, localDay]);

  const masteryPct = vocabTotal > 0 ? Math.min(100, Math.round((achContext.learned / vocabTotal) * 100)) : 0;
  const rankIdx = userName ? sortedLeaders.findIndex((row) => isSameLeaderName(row.name, userName)) : -1;
  const rankLabel = rankIdx >= 0 ? `#${faNum(rankIdx + 1)}` : "—";

  const primaryKpis = [
    { icon: BookOpen, label: "تسلط کتاب", value: `${faNum(masteryPct)}٪`, hint: `${faNum(achContext.learned)} از ${faNum(vocabTotal)} واژه`, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10" },
    { icon: Target, label: "میانگین دقت", value: `${faNum(accuracy)}٪`, hint: `${faNum(achContext.sumTotal)} پاسخ ثبت‌شده`, color: "text-teal-600 dark:text-teal-400", bg: "bg-teal-500/10" },
    { icon: Flame, label: "زنجیره روزانه", value: `${faNum(streakCount)} روز`, hint: `رکورد: ${faNum(achContext.streakBest)} روز`, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-500/10" },
    { icon: Brain, label: "آماده مرور SRS", value: `${faNum(srsSummary.due)} کارت`, hint: `${faNum(srsSummary.inCycle)} کارت در چرخه`, color: "text-primary", bg: "bg-primary/10" },
  ];

  const secondaryItems = [
    { icon: ClipboardList, label: "آزمون‌ها", value: faNum(achContext.attempts) },
    { icon: Trophy, label: "بهترین نمره", value: `${faNum(achContext.best)}٪` },
    { icon: Medal, label: "رتبه", value: rankLabel },
    { icon: Medal, label: "نشان‌ها", value: `${faNum(unlocked)} از ${faNum(ACHIEVEMENTS.length)}` },
    { icon: Star, label: "ستاره‌دار", value: faNum(starredQCount) },
  ];

  return (
    <section className="space-y-3" aria-label="شاخص‌های کلیدی یادگیری">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {primaryKpis.map((item) => (
          <Card key={item.label} className="overflow-hidden border-border/80">
            <CardContent className="p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-muted-foreground">{item.label}</p>
                <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", item.bg, item.color)}>
                  <item.icon size={16} aria-hidden />
                </span>
              </div>
              <p className="mt-2.5 text-xl font-bold leading-none tabular-nums text-foreground">{item.value}</p>
              <p className="mt-1.5 text-[11px] leading-4 tabular-nums text-muted-foreground">{item.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/70 bg-card/60 px-3.5 py-2.5 sm:grid-cols-5">
        {secondaryItems.map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-xs">
            <item.icon size={14} className="shrink-0 text-muted-foreground" aria-hidden />
            <span className="text-[11px] text-muted-foreground">{item.label}:</span>
            <span className="font-semibold tabular-nums text-foreground">{item.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
