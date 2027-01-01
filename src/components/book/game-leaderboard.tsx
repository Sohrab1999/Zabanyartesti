"use client";

import { Activity, Calendar, Clock, RefreshCw, Swords, Trophy } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { BookId } from "@/data/books/types";
import { openKpiDashboard } from "@/lib/kpi-events";
import { requestGameLaunch, requestRewardsTab } from "@/lib/nav-store";
import {
  ACTIVE_LEADERBOARD_GAMES,
  type ActiveLeaderboardGameKey,
} from "./games/leaderboard-helpers";
import { LeaderboardPicker } from "./games/leaderboard-picker";
import { LeaderboardContent } from "./games/leaderboard-rows";
import {
  formatPersianWeekRange,
  formatSaturdayResetCountdown,
} from "./games/leaderboard-week";
import { useGameLeaderboard } from "./games/use-game-leaderboard";

export interface GameLeaderboardProps {
  book: BookId;
  initialGame?: ActiveLeaderboardGameKey;
  onPlayGame?: (game: ActiveLeaderboardGameKey) => void;
  embedded?: boolean;
}

export function GameLeaderboard({
  book,
  initialGame = "memory",
  onPlayGame,
  embedded = false,
}: GameLeaderboardProps) {
  const vm = useGameLeaderboard({ book, initialGame });
  const selected =
    ACTIVE_LEADERBOARD_GAMES.find((g) => g.key === vm.game) ?? ACTIVE_LEADERBOARD_GAMES[0]!;

  const weekStartIso = vm.board?.weekStart || "";
  const weekRange = weekStartIso ? formatPersianWeekRange(weekStartIso) : "هفتهٔ جاری";
  const resetInfo = weekStartIso ? formatSaturdayResetCountdown(weekStartIso) : null;

  const content = (
    <div dir="rtl" className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="min-w-0 space-y-1">
          {!embedded && (
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-foreground sm:text-base">
              <Swords className="size-4 shrink-0 text-primary" aria-hidden />
              رده‌بندی بازی‌ها
            </h3>
          )}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] tabular-nums text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3 shrink-0" aria-hidden />
              هفتهٔ {weekRange}
            </span>
            <span aria-hidden>·</span>
            <span className="font-semibold text-foreground/80">تاپ ۱۰</span>
            {resetInfo && (
              <>
                <span aria-hidden className="hidden sm:inline">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                  <Clock className="size-3 shrink-0" aria-hidden />
                  {resetInfo.label}
                </span>
              </>
            )}
            {vm.isRefreshing && (
              <>
                <span aria-hidden className="hidden sm:inline">·</span>
                <span className="inline-flex items-center gap-1 text-primary" aria-live="polite">
                  <RefreshCw className="size-3 animate-spin" aria-hidden />
                  در حال به‌روزرسانی…
                </span>
              </>
            )}
          </div>
        </div>

        {!embedded && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={openKpiDashboard}
              title="داشبورد سلامت و اثر یادگیری بازی‌ها (نمای معلم و خانواده)"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border/70 bg-background/70 px-2.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-emerald-500/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <Activity className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden />
              سلامت بازی‌ها
            </button>
            <button
              type="button"
              onClick={() => requestRewardsTab("board")}
              className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-border/70 bg-background/70 px-2.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <Trophy className="size-3.5 text-amber-500" aria-hidden />
              رده‌بندی کل کتاب
            </button>
          </div>
        )}
      </div>

      <LeaderboardPicker
        selected={vm.game}
        activeCounts={vm.activeCounts}
        onSelect={vm.selectGame}
      />

      <LeaderboardContent
        board={vm.board}
        isFailed={vm.isFailed}
        isRefreshing={vm.isRefreshing}
        hasIdentity={vm.hasIdentity}
        selectedName={selected.name}
        onRetry={vm.retry}
        onPlayGame={() => (onPlayGame ? onPlayGame(vm.game) : requestGameLaunch(vm.game))}
      />
    </div>
  );

  if (embedded) return content;

  return (
    <Card dir="rtl" className="w-full min-w-0 overflow-hidden border-border/60 bg-card/60">
      <CardContent className="min-w-0 p-4 sm:p-6">{content}</CardContent>
    </Card>
  );
}
