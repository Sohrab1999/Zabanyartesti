"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import { ALL_GAMES, type GameInfo, type GameKey } from "./catalog";
import { getGameCategoryMeta, type GameCategoryFilter } from "./games-hub-helpers";
import { BestBadge } from "./hub-cards";
import { HUB_TABPANEL_ID, hubTabElementId } from "./hub-filter-bar";
import { prefetchGameChunk } from "./use-games-prefetch";

export interface GamesGridProps {
  plays: Readonly<Record<string, number>>;
  onSelect: (key: GameKey) => void;
  games?: readonly GameInfo[];
  activeCategory?: GameCategoryFilter;
  missionGameKey?: GameKey | null;
  onResetFilters?: () => void;
}

/**
 * گرید تمیز و بدون قرص (Zero-Pill) کارت‌های بازی با هدر تک‌خطی، متادیتای >= 11px،
 * هایلایت ظریف مأموریت امروز (حداکثر ۱ کارت) و سقف تأخیر انیمیشن 180ms.
 */
export function GamesGrid({
  plays,
  onSelect,
  games = ALL_GAMES,
  activeCategory = "all",
  missionGameKey = null,
  onResetFilters,
}: GamesGridProps) {
  return (
    <div
      id={HUB_TABPANEL_ID}
      role="tabpanel"
      aria-labelledby={hubTabElementId(activeCategory)}
    >
      {games.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/50 p-8 text-center">
          <p className="text-xs text-muted-foreground">
            هیچ بازی‌ای با این فیلتر یا عبارت جست‌وجو پیدا نشد.
          </p>
          {onResetFilters && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onResetFilters}
              className="min-h-9 gap-1.5 rounded-xl text-xs font-bold"
            >
              <RotateCcw size={13} aria-hidden />
              نمایش همه بازی‌ها
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {games.map((g, i) => {
            const meta = getGameCategoryMeta(g.key);
            const playCount = plays[g.key] ?? 0;
            const isMissionTarget = missionGameKey === g.key;
            return (
              <button
                key={g.key}
                type="button"
                onClick={() => onSelect(g.key)}
                onMouseEnter={() => prefetchGameChunk(g.key)}
                onFocus={() => prefetchGameChunk(g.key)}
                aria-label={`شروع بازی ${g.name} — ${meta.skillLabel}${isMissionTarget ? " — مأموریت امروز" : ""}`}
                className={cn(
                  "group rise-in rounded-2xl border bg-card p-3.5 text-right transition-all duration-150",
                  "hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md hover:shadow-primary/8 active:translate-y-0 active:scale-[0.99]",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  isMissionTarget && "border-emerald-500/50 bg-emerald-500/[0.03]",
                )}
                style={{ animationDelay: `${Math.min(i, 6) * 30}ms` }}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105",
                      g.tile,
                    )}
                  >
                    <g.icon size={20} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-[14.5px] font-black text-foreground">
                        {g.name}
                      </h3>
                      {isMissionTarget ? (
                        <span className="shrink-0 whitespace-nowrap text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                          مأموریت امروز
                        </span>
                      ) : playCount === 0 ? (
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-primary/75"
                          title="کشف‌نشده"
                          aria-hidden
                        />
                      ) : (
                        <BestBadge game={g.key} />
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-[11px] font-medium tabular-nums text-muted-foreground">
                      {meta.skillLabel} · {g.durationLabel}
                      {playCount > 0 ? ` · ${faNum(playCount)} دور` : ""}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[12px] leading-5 text-muted-foreground">
                      {g.desc}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
