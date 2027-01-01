"use client";

import { Award, Medal, Trophy, UserRound } from "lucide-react";
import { cn, faNum } from "@/lib/utils";

export interface LeaderRow {
  name: string;
  avatar: string | null;
  xp: number;
  quizzes: number;
  answered: number;
  accuracy: number;
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400" aria-label="ردهٔ ۱">
        <Trophy className="size-4" aria-hidden />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-500/15 text-slate-600 dark:text-slate-300" aria-label="ردهٔ ۲">
        <Medal className="size-4" aria-hidden />
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-400" aria-label="ردهٔ ۳">
        <Award className="size-4" aria-hidden />
      </span>
    );
  }
  return (
    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-muted/60 text-xs font-bold tabular-nums text-muted-foreground" aria-label={`ردهٔ ${faNum(rank)}`}>
      {faNum(rank)}
    </span>
  );
}

export function LeaderboardRowItem({
  row, rank, isMe, equippedAvatarEmoji,
}: {
  row: LeaderRow;
  rank: number;
  isMe: boolean;
  equippedAvatarEmoji?: string | null;
}) {
  const displayAvatar = row.avatar ?? (isMe ? equippedAvatarEmoji : null);

  return (
    <li
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-2xl border bg-background/50 px-3 py-2.5",
        rank <= 3 && "border-amber-500/30 bg-amber-500/5",
        isMe && "border-amber-500/50 ring-2 ring-amber-500/50",
      )}
    >
      <div className="shrink-0">
        <RankBadge rank={rank} />
      </div>

      {displayAvatar ? (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted/40 text-xl leading-none" aria-hidden>
          {displayAvatar}
        </span>
      ) : (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground" aria-hidden>
          <UserRound className="size-4" />
        </span>
      )}

      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        <span className="truncate text-sm font-bold text-foreground">{row.name}</span>
        {isMe && (
          <span className="shrink-0 rounded-md border border-amber-500/35 bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-400">
            جای تو
          </span>
        )}
      </span>

      <span className="flex flex-wrap items-center justify-end gap-x-3 gap-y-0.5 text-[11px] tabular-nums text-muted-foreground">
        <span className="font-bold text-amber-700 dark:text-amber-400">{faNum(row.xp)} XP</span>
        <span>دقت {faNum(Math.round(row.accuracy))}٪</span>
        <span>{faNum(row.quizzes)} آزمون</span>
      </span>
    </li>
  );
}
