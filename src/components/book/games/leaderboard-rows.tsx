"use client";

import { Gamepad2, Play, Sparkles, Swords, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "./shared";
import { RANK_MEDALS, type GameBoard } from "./leaderboard-helpers";
import { LeaderboardPodium } from "./leaderboard-podium";
import {
  LeaderboardEmptyState,
  LeaderboardErrorState,
  LeaderboardGuestHint,
  LeaderboardLoadingSkeleton,
} from "./leaderboard-states";
import { buildGapMotivationBanner } from "./leaderboard-week";

interface LeaderboardContentProps {
  board: GameBoard | null;
  isFailed: boolean;
  isRefreshing?: boolean;
  hasIdentity?: boolean;
  selectedName: string;
  onRetry: () => void;
  onPlayGame: () => void;
}

export function LeaderboardContent({
  board,
  isFailed,
  isRefreshing = false,
  hasIdentity = true,
  selectedName,
  onRetry,
  onPlayGame,
}: LeaderboardContentProps) {
  if (isFailed) return <LeaderboardErrorState onRetry={onRetry} />;
  if (!board) return <LeaderboardLoadingSkeleton />;
  if (board.rows.length === 0) {
    return (
      <div className={cn("transition-opacity duration-150", isRefreshing && "opacity-60")}>
        <LeaderboardEmptyState selectedName={selectedName} onPlayGame={onPlayGame} />
      </div>
    );
  }

  const showPodium = board.rows.length >= 3;
  const listRows = showPodium ? board.rows.slice(3) : board.rows;
  const listOffset = showPodium ? 4 : 1;
  const gapBanner = buildGapMotivationBanner(board);
  const showGuestHint = !board.me && !hasIdentity;

  return (
    <div
      dir="rtl"
      aria-busy={isRefreshing || undefined}
      className={cn("space-y-3 transition-opacity duration-150", isRefreshing && "opacity-60")}
    >
      {gapBanner && (
        <div
          className={cn(
            "flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs font-bold tabular-nums",
            gapBanner.tone === "leader"
              ? "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300"
              : "border-emerald-500/30 bg-emerald-500/8 text-emerald-800 dark:text-emerald-300",
          )}
        >
          <Sparkles className="size-3.5 shrink-0" aria-hidden />
          <span>{gapBanner.text}</span>
        </div>
      )}

      {showGuestHint && <LeaderboardGuestHint />}

      {showPodium && <LeaderboardPodium rows={board.rows} myRank={board.me?.rank ?? null} />}

      {listRows.length > 0 && (
        <ul className="space-y-2" aria-label={`رده‌بندی هفتگی بازی ${selectedName}`}>
          {listRows.map((row, i) => {
            const rank = listOffset + i;
            const isMe = !!board.me && board.me.rank === rank;
            return (
              <li
                key={`${row.name}-${rank}`}
                className={cn(
                  "flex items-center gap-2 rounded-2xl border bg-background/50 px-3 py-2.5 sm:gap-3",
                  rank <= 3 && "border-amber-500/30 bg-amber-500/5",
                  isMe && "border-amber-500/50 ring-2 ring-amber-500/60",
                )}
              >
                <span
                  className="w-6 shrink-0 text-center text-sm font-extrabold tabular-nums sm:w-7"
                  aria-label={`ردهٔ ${faNum(rank)}`}
                >
                  {rank <= 3 ? (RANK_MEDALS[rank - 1] ?? "") : faNum(rank)}
                </span>
                {row.avatar ? (
                  <span className="text-lg leading-none sm:text-2xl" aria-hidden>
                    {row.avatar}
                  </span>
                ) : (
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground sm:size-8"
                    aria-hidden
                  >
                    <UserRound className="size-3.5 sm:size-4" />
                  </span>
                )}
                <span className="flex min-w-0 flex-1 items-center gap-1.5">
                  <span className="truncate text-sm font-bold text-foreground">{row.name}</span>
                  {isMe && (
                    <span className="shrink-0 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                      جای تو
                    </span>
                  )}
                </span>
                <span className="flex shrink-0 flex-col items-end gap-0.5 text-[11px] tabular-nums text-muted-foreground sm:flex-row sm:items-center sm:gap-x-3">
                  <span className="font-extrabold text-amber-700 dark:text-amber-300">
                    {faNum(row.xp)} XP
                  </span>
                  <span className="flex items-center gap-x-2">
                    <span>بهترین {faNum(row.bestScore ?? 0)}</span>
                    <span aria-hidden>·</span>
                    <span>دقت {faNum(Math.round(row.accuracy))}٪</span>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {board.me && (board.me.rank === 0 || board.me.rank > board.rows.length) && (
        <div className="sticky bottom-2 z-10 flex items-center gap-2 rounded-2xl border border-amber-500/40 bg-card px-3 py-2.5 text-xs font-bold tabular-nums text-amber-800 shadow-sm dark:text-amber-300">
          <Gamepad2 className="size-3.5 shrink-0" aria-hidden />
          <span>
            {board.me.rank > 0
              ? `جای تو: ردهٔ ${faNum(board.me.rank)} — امتیاز این هفته: ${faNum(board.me.xp)} · خارج از ۱۰ برتر`
              : `جای تو — امتیاز این هفته: ${faNum(board.me.xp)} · به ۱۰ برتر نرسیدی`}
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
        <p className="flex items-start gap-1.5 text-[11px] leading-5 text-muted-foreground">
          <Swords className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          تاپ ۱۰ بازی «{selectedName}» از شنبهٔ همین هفته — XP هر دور = پاسخ درست ×۱۰ + ۲۵.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onPlayGame}
          className="min-h-11 shrink-0 gap-1.5 rounded-xl border-emerald-500/35 bg-emerald-500/8 px-3.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-500/15 dark:text-emerald-300"
        >
          <Play className="size-3.5 fill-current" aria-hidden />
          شروع بازی {selectedName}
        </Button>
      </div>
    </div>
  );
}
