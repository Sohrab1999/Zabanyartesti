"use client";

import { Crown, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "./shared";
import { RANK_MEDALS, type GameRow } from "./leaderboard-helpers";

const PODIUM_SLOTS = [1, 0, 2] as const;

const PLACE_STYLES = {
  1: {
    box: "min-h-[164px] border-amber-500/45 bg-gradient-to-b from-amber-500/16 via-amber-500/6 to-background/70 dark:to-card/85 pt-5 pb-3.5 sm:min-h-[178px] sm:pb-4",
    chip: "bg-amber-500 text-amber-950",
    xp: "text-base text-amber-700 dark:text-amber-300 sm:text-lg",
  },
  2: {
    box: "min-h-[142px] border-slate-400/40 bg-gradient-to-b from-slate-400/12 via-slate-400/4 to-background/70 dark:to-card/85 py-3 sm:min-h-[152px]",
    chip: "bg-slate-400 text-slate-950",
    xp: "text-sm text-foreground sm:text-base",
  },
  3: {
    box: "min-h-[132px] border-orange-700/35 bg-gradient-to-b from-orange-700/12 via-orange-700/4 to-background/70 dark:to-card/85 py-3 sm:min-h-[140px]",
    chip: "bg-orange-700 text-white",
    xp: "text-sm text-foreground sm:text-base",
  },
} as const;

export function LeaderboardPodium({
  rows,
  myRank,
}: {
  rows: GameRow[];
  myRank: number | null;
}) {
  if (rows.length < 3) return null;

  return (
    <div
      dir="rtl"
      aria-label="سه نفر برتر هفته"
      className="grid grid-cols-3 items-end gap-1.5 sm:gap-3"
    >
      {PODIUM_SLOTS.map((slot) => {
        const row = rows[slot];
        if (!row) return null;
        const place = (slot + 1) as 1 | 2 | 3;
        const style = PLACE_STYLES[place];
        const isMe = myRank === place;

        return (
          <div
            key={`${row.name}-${place}`}
            className={cn(
              "relative flex min-w-0 flex-col items-center justify-between rounded-2xl border px-2 text-center transition-colors sm:px-3",
              style.box,
              isMe && "ring-2 ring-amber-500/70",
            )}
          >
            {place === 1 && (
              <Crown
                className="absolute left-2 top-2 size-3.5 text-amber-500 sm:size-4"
                aria-hidden
              />
            )}

            <div className="flex w-full flex-col items-center">
              <div className="flex items-center justify-center gap-1">
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full text-xs font-extrabold sm:size-7 sm:text-sm",
                    style.chip,
                  )}
                  aria-label={`ردهٔ ${faNum(place)}`}
                >
                  {RANK_MEDALS[place - 1]}
                </span>
                {row.avatar ? (
                  <span className="text-lg leading-none sm:text-xl" aria-hidden>
                    {row.avatar}
                  </span>
                ) : (
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
                    aria-hidden
                  >
                    <UserRound className="size-3.5" />
                  </span>
                )}
              </div>

              <p className="mt-1.5 flex w-full items-center justify-center gap-1 text-xs font-extrabold text-foreground sm:text-[13px]">
                <span className="truncate">{row.name}</span>
              </p>

              {isMe && (
                <span className="mt-0.5 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                  جای تو
                </span>
              )}
            </div>

            <div className="mt-2">
              <p className={cn("font-black leading-none tabular-nums", style.xp)}>
                {faNum(row.xp)}{" "}
                <span className="text-[11px] font-bold">XP</span>
              </p>

              <p className="mt-1 text-[11px] tabular-nums text-foreground/75 dark:text-muted-foreground">
                دقت {faNum(Math.round(row.accuracy))}٪
                {typeof row.bestScore === "number" && row.bestScore > 0
                  ? ` · بهترین ${faNum(row.bestScore)}`
                  : ""}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
