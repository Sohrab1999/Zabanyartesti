"use client";

import { Award, Medal, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum, type TeacherLivePayload } from "@/lib/class-store";

function RankIcon({ index }: { index: number }) {
  if (index === 0) return <Trophy size={15} className="text-amber-500" aria-hidden />;
  if (index === 1) return <Medal size={15} className="text-slate-400" aria-hidden />;
  if (index === 2) return <Award size={15} className="text-amber-700 dark:text-amber-400" aria-hidden />;
  return <span className="text-[12px] font-semibold text-muted-foreground tabular-nums">{faNum(index + 1)}</span>;
}

export function LeaderboardRows({ rows }: { rows: TeacherLivePayload["leaderboard"] }) {
  if (rows.length === 0) {
    return (
      <p className="rounded-xl bg-muted/50 p-3 text-center text-[12px] text-muted-foreground">
        هنوز کسی پاسخ نداده است…
      </p>
    );
  }
  return (
    <ol className="max-h-72 space-y-1.5 overflow-y-auto pe-1" aria-label="جدول برنده‌ها">
      {rows.map((r, i) => (
        <li
          key={`${r.displayName}-${i}`}
          className={cn(
            "flex items-center gap-2 rounded-xl border px-3 py-2",
            i === 0 && "border-amber-500/40 bg-amber-500/10",
            i === 1 && "bg-muted/40",
            i === 2 && "border-amber-500/20 bg-amber-500/5",
            i > 2 && "bg-card",
          )}
        >
          <span className="flex w-6 shrink-0 items-center justify-center">
            <RankIcon index={i} />
          </span>
          <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{r.displayName}</span>
          <span className="shrink-0 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
            {faNum(r.correct)} درست
          </span>
          <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
            {faNum(Number((r.totalMs / 1000).toFixed(1)))} ثانیه
          </span>
        </li>
      ))}
    </ol>
  );
}
