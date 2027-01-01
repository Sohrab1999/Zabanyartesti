"use client";

import { useSyncExternalStore } from "react";
import { Compass, Flame, Gamepad2, Target, Trophy } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useBook } from "@/lib/book-context";
import { faNum } from "../shared";
import type { GameKey } from "./catalog";
import { bestLabelOf, subscribeBestData } from "./best-record";
import { deriveGamesHubInsights } from "./games-hub-helpers";
import type { HubSmartPick } from "./hub-smart-pick";
import { HubQuickActions } from "./hub-quick-actions";
import { prefetchGameChunk } from "./use-games-prefetch";

export { OnlineDuelDialogs } from "./hub-duel-dialogs";
export { GamesGrid } from "./hub-games-grid";

/**
 * نمایش بدون قرص (Zero-Pill) بهترین رکورد شخصی با فونت خوانا و tabular-nums
 */
export function BestBadge({ game }: { game: GameKey }) {
  const { bookId } = useBook();
  const best = useSyncExternalStore(
    subscribeBestData,
    () => bestLabelOf(bookId ?? "", game),
    () => null,
  );
  if (!best) return null;
  return (
    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-bold tabular-nums text-amber-600 dark:text-amber-400">
      <Trophy size={12} aria-hidden />
      {best}
    </span>
  );
}

/**
 * کارت هیروی فشرده و تک‌ارتفاع (Single-Elevation) با یک Primary CTA هوشمند متصل به مأموریت/SRS
 */
export function HubHeroCard({
  bookTitle,
  totalPlays,
  plays = {},
  smartPick,
  onSelectGame,
  onOpenLeaderboard,
}: {
  bookTitle: string;
  totalPlays: number;
  plays?: Readonly<Record<string, number>>;
  smartPick?: HubSmartPick;
  onSelectGame?: (key: GameKey) => void;
  onOpenLeaderboard?: () => void;
}) {
  const insights = deriveGamesHubInsights(plays);
  const pickedGame = smartPick?.game ?? insights.recommendedGame;
  const ctaPrefix =
    smartPick?.source === "mission"
      ? "شروع مأموریت"
      : smartPick?.source === "srs"
        ? "تمرین پیشنهادی"
        : insights.unplayedCount > 0
          ? "شروع بازی جدید"
          : "پیشنهاد امروز";

  return (
    <Card className="rise-in overflow-hidden border-primary/20 bg-gradient-to-bl from-primary/8 via-card to-card">
      <CardContent className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Gamepad2 size={22} aria-hidden />
            </span>
            <div className="min-w-0">
              <h1 className="text-base font-black text-foreground sm:text-lg">
                آزمایشگاه بازی‌های فکری
              </h1>
              <p className="truncate text-xs text-muted-foreground">
                تمرین واژگان «{bookTitle}» با ثبت خودکار آمار و مرور خطاها
              </p>
            </div>
          </div>
          <HubQuickActions onOpenLeaderboard={onOpenLeaderboard} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
          <div className="flex flex-wrap items-center gap-2">
            {onSelectGame && (
              <>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onSelectGame(pickedGame.key)}
                  onMouseEnter={() => prefetchGameChunk(pickedGame.key)}
                  className="min-h-10 gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-bold"
                >
                  <Compass size={15} aria-hidden />
                  {ctaPrefix}: {pickedGame.name}
                </Button>
                {smartPick?.reason && (
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {smartPick.reason}
                  </span>
                )}
                {insights.favoriteGame && insights.favoriteGame.key !== pickedGame.key && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => onSelectGame(insights.favoriteGame!.key)}
                    className="min-h-9 gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
                  >
                    <Flame size={14} className="text-amber-500" aria-hidden />
                    محبوب‌ترین: {insights.favoriteGame.name}
                  </Button>
                )}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium tabular-nums text-muted-foreground">
            <span className="font-bold text-foreground">
              پیشرفت کشف آزمایشگاه: {faNum(insights.exploredCount)} از {faNum(insights.totalGames)}
            </span>
            <span aria-hidden>·</span>
            <span>{totalPlays > 0 ? `${faNum(totalPlays)} دور` : "شروع نخستین دور"}</span>
            <span aria-hidden>·</span>
            <span className="font-bold text-primary">{faNum(insights.discoveryPct)}٪</span>
          </div>
        </div>

        <Progress
          value={insights.discoveryPct}
          className="h-1.5"
          aria-label={`پیشرفت کشف آزمایشگاه ${faNum(insights.discoveryPct)} درصد`}
        />

        {smartPick?.activeMission && (
          <div className="flex flex-wrap items-center gap-2 border-t border-border/50 pt-2.5 text-[11px]">
            <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
              <Target size={13} aria-hidden />
              مأموریت امروز:
            </span>
            <span className="font-semibold text-foreground">{smartPick.activeMission.title}</span>
            <span className="tabular-nums text-muted-foreground">
              {faNum(smartPick.activeMission.progress)} از {faNum(smartPick.activeMission.target)} · +{faNum(smartPick.activeMission.xp)} XP
            </span>
            <div className="mr-auto hidden w-24 sm:block">
              <Progress
                value={smartPick.activeMission.pct}
                className="h-1.5"
                aria-label={`پیشرفت مأموریت امروز ${faNum(smartPick.activeMission.pct)} درصد`}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
