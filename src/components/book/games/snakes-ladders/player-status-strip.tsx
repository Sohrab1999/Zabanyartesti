"use client";

/**
 * player-status-strip — نوار واحد وضعیت بازیکن‌ها، موجودی آیتم‌ها (منبع حقیقت واحد) و میانبر تختهٔ موبایل (فاز ۳.۱ و ۳.۳).
 */

import { memo, useMemo } from "react";
import {
  Dices,
  MapPin,
  Maximize2,
  Minimize2,
  Shield,
  Star,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import { findNearestBoardFeature, getPlayerTokenMark } from "./board-accessibility";
import { TOKEN_BG, type BoardDefinition, type Player, type PlayerInventory } from "./types";

export interface PlayerStatusStripProps {
  players: readonly Player[];
  positions: readonly number[];
  inventories: readonly PlayerInventory[];
  cur: number;
  activeBoard: Pick<BoardDefinition, "ladders" | "snakes">;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onJumpToBoard: () => void;
}

export const PlayerStatusStrip = memo(function PlayerStatusStrip({
  players,
  positions,
  inventories,
  cur,
  activeBoard,
  isFullscreen,
  onToggleFullscreen,
  onJumpToBoard,
}: PlayerStatusStripProps) {
  const activePos = positions[cur] ?? 0;
  const nearby = useMemo(() => findNearestBoardFeature(activePos, activeBoard), [activePos, activeBoard]);

  return (
    <div className="space-y-2" aria-label="موقعیت مهره‌ها و موجودی آیتم‌ها">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {players.map((pl, i) => {
            const inv = inventories[i];
            const isActive = i === cur;
            const pos = positions[i] ?? 0;
            const mark = getPlayerTokenMark(pl, i);

            return (
              <div
                key={i}
                data-testid={isActive ? "active-player-card" : undefined}
                className={cn(
                  "flex flex-wrap items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition-colors",
                  isActive
                    ? "border-primary/60 bg-primary/8 font-bold text-foreground shadow-xs"
                    : "border-border/80 bg-card text-muted-foreground",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-black text-white ring-2 ring-white dark:ring-slate-950",
                    TOKEN_BG[pl.ci],
                  )}
                >
                  {mark}
                </span>
                <span className="font-bold text-foreground">{pl.name}</span>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {pos === 0 ? "شروع" : `خانهٔ ${faNum(pos)}`}
                </span>
                {isActive && inv && (
                  <span
                    className="flex items-center gap-2 border-r border-border/70 pr-2 text-xs font-semibold tabular-nums"
                    aria-label="موجودی آیتم‌های بازیکن فعال"
                  >
                    <span className={cn("inline-flex items-center gap-1", inv.shields > 0 ? "text-sky-700 dark:text-sky-300" : "text-muted-foreground/70")}>
                      <Shield size={13} aria-hidden />
                      {faNum(inv.shields)}
                    </span>
                    <span className={cn("inline-flex items-center gap-1", inv.loadedDice > 0 ? "text-amber-700 dark:text-amber-300" : "text-muted-foreground/70")}>
                      <Dices size={13} aria-hidden />
                      {faNum(inv.loadedDice)}
                    </span>
                    {inv.stars > 0 && (
                      <span className="inline-flex items-center gap-1 text-yellow-700 dark:text-yellow-300">
                        <Star size={13} aria-hidden />
                        {faNum(inv.stars)}
                      </span>
                    )}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onToggleFullscreen}
          className="min-h-10 gap-1.5 px-3 text-xs font-bold"
          title={isFullscreen ? "خروج از حالت تمام‌صفحه" : "نمای تمام‌صفحه بدون اسکرول"}
        >
          {isFullscreen ? <Minimize2 size={14} aria-hidden /> : <Maximize2 size={14} aria-hidden />}
          {isFullscreen ? "نمای عادی" : "تمام‌صفحه"}
        </Button>
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-muted/40 px-3 py-1.5 text-xs lg:hidden"
        data-testid="mobile-tactical-bar"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-muted-foreground tabular-nums">
          {nearby.nearestLadder && (
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
              <TrendingUp size={13} aria-hidden />
              پله: {faNum(nearby.nearestLadder.distance)} خانه جلوتر
            </span>
          )}
          {nearby.nearestSnake && (
            <span className="inline-flex items-center gap-1 text-destructive">
              <TrendingDown size={13} aria-hidden />
              مار: {faNum(nearby.nearestSnake.distance)} خانه جلوتر
            </span>
          )}
          {!nearby.nearestLadder && !nearby.nearestSnake && (
            <span>{faNum(nearby.tilesToGoal)} خانه تا خانهٔ ۱۰۰</span>
          )}
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onJumpToBoard}
          className="min-h-10 gap-1.5 px-3 text-xs font-bold"
        >
          <MapPin size={14} aria-hidden />
          نمایش تخته
        </Button>
      </div>
    </div>
  );
});
