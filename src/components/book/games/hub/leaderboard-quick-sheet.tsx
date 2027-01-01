"use client";

import dynamic from "next/dynamic";
import { ArrowUpLeft, Trophy } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { requestRewardsTab } from "@/lib/nav-store";
import type { BookId } from "@/data/books/types";
import type { ActiveLeaderboardGameKey } from "../leaderboard-helpers";

const LazyGameLeaderboard = dynamic(
  () => import("@/components/book/game-leaderboard").then((m) => m.GameLeaderboard),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-3" aria-busy="true" aria-label="در حال بارگیری رده‌بندی">
        <div className="h-10 animate-pulse rounded-xl bg-muted/70" />
        <div className="h-28 animate-pulse rounded-2xl bg-muted/70" />
        <div className="h-36 animate-pulse rounded-2xl bg-muted/70" />
      </div>
    ),
  },
);

interface LeaderboardQuickSheetProps {
  open: boolean;
  book: BookId;
  initialGame: ActiveLeaderboardGameKey;
  onOpenChange: (open: boolean) => void;
  onLaunchGame: (game: ActiveLeaderboardGameKey) => void;
}

/**
 * شیت سریع درجا برای مشاهدهٔ رده‌بندی هفتگی بازی‌ها بدون خروج از آزمایشگاه بازی‌ها.
 * بارگیری کامپوننت رده‌بندی کاملاً Lazy است و حجم باندل اولیهٔ هاب را افزایش نمی‌دهد.
 */
export function LeaderboardQuickSheet({
  open,
  book,
  initialGame,
  onOpenChange,
  onLaunchGame,
}: LeaderboardQuickSheetProps) {
  function handleOpenRewards() {
    onOpenChange(false);
    requestRewardsTab("games");
  }

  function handlePlay(game: ActiveLeaderboardGameKey) {
    onOpenChange(false);
    onLaunchGame(game);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        dir="rtl"
        className="max-w-2xl max-h-[90dvh] gap-4 overflow-y-auto rounded-3xl p-5 sm:p-6"
      >
        <DialogHeader className="text-right">
          <DialogTitle className="flex items-center gap-2 text-lg font-black">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400"
              aria-hidden
            >
              <Trophy size={18} />
            </span>
            رده‌بندی سریع بازی‌ها
          </DialogTitle>
          <DialogDescription className="text-[12.5px] leading-6">
            رتبهٔ هفتگی خودت را در هر بازی ببین و مستقیم وارد رقابت شو — بدون خروج از آزمایشگاه
          </DialogDescription>
        </DialogHeader>

        {open && (
          <LazyGameLeaderboard
            book={book}
            initialGame={initialGame}
            onPlayGame={handlePlay}
            embedded
          />
        )}

        <div className="flex items-center justify-between gap-2 border-t pt-3">
          <span className="text-[11px] text-muted-foreground">
            نمای کامل‌تر و رده‌بندی کل کتاب در بخش جایزه‌هاست
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleOpenRewards}
            className="h-9 gap-1.5 rounded-lg px-2.5 text-xs font-bold text-primary"
          >
            مشاهده در بخش جایزه‌ها
            <ArrowUpLeft size={14} aria-hidden />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
