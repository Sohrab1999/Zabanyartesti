"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Play, Trophy, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { PlayableGameKey } from "@/lib/games-catalog";
import { GAME_LABELS, type GameRow } from "./kpi-helpers";
import { computeGameAbandonPct, resolveLaunchableGameKey } from "./kpi-series";

const INITIAL_VISIBLE_GAMES = 5;

interface KpiGameListProps {
  perGame: GameRow[];
  onLaunchGame?: (game: PlayableGameKey) => void;
  onOpenLeaderboard?: () => void;
}

/**
 * فهرست «به تفکیک بازی» بدون اسکرول تودرتو (نمایش ۵ بازی اول + دکمهٔ «نمایش همه»)،
 * با درصد رهاکردن هر بازی و اقدام‌های سریع شروع بازی یا مشاهدهٔ رده‌بندی.
 */
export function KpiGameList({
  perGame,
  onLaunchGame,
  onOpenLeaderboard,
}: KpiGameListProps) {
  const [expanded, setExpanded] = useState(false);

  const maxGameStarts = Math.max(1, ...perGame.map((r) => r.starts));
  const hiddenCount = Math.max(0, perGame.length - INITIAL_VISIBLE_GAMES);
  const visibleRows = expanded ? perGame : perGame.slice(0, INITIAL_VISIBLE_GAMES);

  return (
    <section className="rounded-2xl border bg-card/60 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-[13px] font-black">به تفکیک بازی</h3>
        <span className="text-[11px] tabular-nums text-muted-foreground">
          {faNum(perGame.length)} بازی · پرتکرارترین‌ها اول
        </span>
      </div>

      {perGame.length === 0 ? (
        <p className="mt-3 text-[12px] text-muted-foreground">هنوز بازی‌ای در این بازه ثبت نشده است.</p>
      ) : (
        <>
          <ul className="mt-3 space-y-2">
            {visibleRows.map((g) => {
              const abandonPct = computeGameAbandonPct(g);
              const highAbandon = abandonPct !== null && abandonPct > 20 && g.abandons > 0;
              const playableKey = resolveLaunchableGameKey(g.game);
              const title = GAME_LABELS[g.game] ?? g.game;

              return (
                <li
                  key={g.game}
                  className="rounded-xl bg-muted/45 px-3 py-2.5 transition-colors hover:bg-muted/75"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-bold text-foreground">{title}</span>
                      <span className="text-[11px] tabular-nums text-muted-foreground">
                        {faNum(g.starts)} شروع
                        {g.srsWrong > 0 && ` · ${faNum(g.srsWrong)} خطا`}
                      </span>
                      {abandonPct !== null && g.abandons > 0 && (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 text-[11px] font-semibold tabular-nums",
                            highAbandon
                              ? "text-amber-700 dark:text-amber-300"
                              : "text-muted-foreground",
                          )}
                        >
                          {highAbandon && <TriangleAlert size={12} aria-hidden />}
                          {faNum(abandonPct)}٪ رها
                        </span>
                      )}
                    </div>

                    {playableKey && (onLaunchGame || onOpenLeaderboard) && (
                      <div className="flex shrink-0 items-center gap-1">
                        {onLaunchGame && (
                          <button
                            type="button"
                            onClick={() => onLaunchGame(playableKey)}
                            aria-label={`شروع بازی ${title}`}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-emerald-600/10 px-2.5 text-[11px] font-bold text-emerald-700 transition-colors hover:bg-emerald-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:text-emerald-300"
                          >
                            <Play size={12} className="fill-current" aria-hidden />
                            شروع
                          </button>
                        )}
                        {onOpenLeaderboard && (
                          <button
                            type="button"
                            onClick={onOpenLeaderboard}
                            aria-label={`رده‌بندی بازی ${title}`}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-background/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                          >
                            <Trophy size={12} className="text-amber-700 dark:text-amber-300" aria-hidden />
                            رده‌بندی
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-background/80">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        highAbandon
                          ? "bg-gradient-to-l from-amber-400 to-amber-500"
                          : "bg-gradient-to-l from-emerald-400 to-teal-500",
                      )}
                      style={{ width: `${Math.max(4, (g.starts / maxGameStarts) * 100)}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>

          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="mt-2.5 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-border/70 bg-background/60 px-3 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {expanded ? (
                <>
                  نمایش کمتر
                  <ChevronUp size={14} aria-hidden />
                </>
              ) : (
                <>
                  نمایش همه ({faNum(hiddenCount)} بازی دیگر)
                  <ChevronDown size={14} aria-hidden />
                </>
              )}
            </button>
          )}
        </>
      )}
    </section>
  );
}
