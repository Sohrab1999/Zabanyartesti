"use client";

import { Award, CheckCircle2, Medal, Target, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { ClassChallengeRow } from "./use-class-challenge";

function RankIcon({ index }: { index: number }) {
  if (index === 0) return <Trophy size={15} className="text-amber-600 dark:text-amber-400" aria-hidden />;
  if (index === 1) return <Medal size={15} className="text-slate-500 dark:text-slate-300" aria-hidden />;
  if (index === 2) return <Award size={15} className="text-orange-600 dark:text-orange-400" aria-hidden />;
  return <span className="text-xs font-semibold tabular-nums text-muted-foreground">{faNum(index + 1)}</span>;
}

export function ChallengeLeaderboard({
  rows,
  isMe,
  compact = false,
}: {
  rows: readonly ClassChallengeRow[];
  isMe?: (name: string) => boolean;
  compact?: boolean;
}) {
  return (
    <ol className={cn("space-y-1.5", !compact && "max-h-96 overflow-y-auto pe-1")}>
      {rows.map((r, i) => {
        const mine = isMe?.(r.name) ?? false;
        return (
          <li
            key={`${r.name}-${i}`}
            className={cn(
              "flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl border px-3 py-2",
              mine ? "border-primary/40 bg-primary/8" : "bg-muted/20",
            )}
          >
            <span className="flex w-6 shrink-0 items-center justify-center" aria-label={`رتبه ${faNum(i + 1)}`}>
              <RankIcon index={i} />
            </span>
            <span className="min-w-0 flex-1 truncate text-xs font-bold text-foreground">
              {r.name}
              {mine && <span className="ms-1 text-[11px] font-semibold text-primary">(تو)</span>}
            </span>
            <div className="flex items-center gap-2 text-[11px] tabular-nums text-muted-foreground">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {faNum(r.bestScore)} امتیاز
              </span>
              {!compact && (
                <>
                  <span aria-hidden>·</span>
                  <span>{faNum(r.plays)} دور</span>
                </>
              )}
              <span
                className={cn(
                  "inline-flex items-center gap-1 font-semibold",
                  r.reachedGoal ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400",
                )}
              >
                {r.reachedGoal ? <CheckCircle2 size={13} aria-hidden /> : <Target size={13} aria-hidden />}
                {!compact && (r.reachedGoal ? "رسید به هدف" : "در تلاش")}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
