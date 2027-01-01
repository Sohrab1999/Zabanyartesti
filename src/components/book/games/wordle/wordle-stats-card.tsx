"use client";

import { BarChart3 } from "lucide-react";
import { cn, faNum } from "@/lib/utils";
import type { WordleBookStats } from "./types";

interface WordleStatsCardProps {
  stats: WordleBookStats;
  activeStreak: number;
  highlightRow: number | null;
}

export function WordleStatsCard({
  stats,
  activeStreak,
  highlightRow,
}: WordleStatsCardProps) {
  if (stats.played === 0) return null;
  const winRate = Math.round((stats.won / stats.played) * 100);
  const maxDist = Math.max(1, ...stats.dist);

  return (
    <section
      aria-label="آمار و توزیع حدس‌های وردل این کتاب"
      className="mx-auto mt-3 max-w-xl rounded-2xl border bg-card p-4 shadow-xs"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400">
            <BarChart3 size={16} aria-hidden />
          </span>
          <h3 className="text-xs font-black text-foreground">توزیع حدس‌های این کتاب</h3>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold tabular-nums text-muted-foreground">
          <span className="whitespace-nowrap">بازی: {faNum(stats.played)}</span>
          <span className="whitespace-nowrap">برد: {faNum(winRate)}٪</span>
          <span className="whitespace-nowrap">زنجیره: {faNum(activeStreak)}</span>
        </div>
      </div>

      <ul className="space-y-1.5" aria-label="نمودار فراوانی برد در حدس ۱ تا ۶">
        {stats.dist.map((count, idx) => {
          const rowNum = idx + 1;
          const isHighlight = highlightRow === rowNum;
          const pct = count > 0 ? Math.max(10, Math.round((count / maxDist) * 100)) : 0;
          return (
            <li key={rowNum} className="flex items-center gap-2 text-xs">
              <span className="w-4 shrink-0 text-center font-black tabular-nums text-muted-foreground">
                {faNum(rowNum)}
              </span>
              <div className="h-6 flex-1 overflow-hidden rounded-md bg-muted/50">
                {count > 0 ? (
                  <div
                    className={cn(
                      "flex h-full items-center justify-end rounded-md px-2 text-xs font-black tabular-nums transition-all duration-500",
                      isHighlight
                        ? "bg-emerald-600 text-white"
                        : "bg-primary/25 text-foreground",
                    )}
                    style={{ width: `${pct}%` }}
                  >
                    {faNum(count)}
                  </div>
                ) : (
                  <div className="flex h-full items-center px-2 text-xs tabular-nums text-muted-foreground/70">
                    {faNum(0)}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
