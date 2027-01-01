"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "./shared";
import {
  ACTIVE_LEADERBOARD_GAMES,
  type ActiveLeaderboardGameKey,
} from "./leaderboard-helpers";
import {
  filterLeaderboardGames,
  type GamePickerFilter,
} from "./leaderboard-week";

export function LeaderboardPicker({
  selected,
  activeCounts,
  onSelect,
}: {
  selected: ActiveLeaderboardGameKey;
  activeCounts?: Record<string, number>;
  onSelect: (game: ActiveLeaderboardGameKey) => void;
}) {
  const [filterMode, setFilterMode] = useState<GamePickerFilter>("all");
  const [query, setQuery] = useState("");

  const activeGameCount = useMemo(
    () =>
      ACTIVE_LEADERBOARD_GAMES.filter((g) => (activeCounts?.[g.key] ?? 0) > 0).length,
    [activeCounts],
  );

  const visibleGames = useMemo(
    () => filterLeaderboardGames(ACTIVE_LEADERBOARD_GAMES, activeCounts, filterMode, query),
    [activeCounts, filterMode, query],
  );

  return (
    <div dir="rtl" className="min-w-0 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="فیلتر بازی‌های رده‌بندی"
          className="inline-flex rounded-xl border border-border/70 bg-muted/40 p-0.5"
        >
          <button
            type="button"
            aria-pressed={filterMode === "all"}
            onClick={() => setFilterMode("all")}
            className={cn(
              "min-h-9 rounded-lg px-2.5 text-[11px] font-bold transition-colors tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              filterMode === "all"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            همه ({faNum(ACTIVE_LEADERBOARD_GAMES.length)})
          </button>
          <button
            type="button"
            aria-pressed={filterMode === "active"}
            onClick={() => setFilterMode("active")}
            className={cn(
              "min-h-9 rounded-lg px-2.5 text-[11px] font-bold transition-colors tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              filterMode === "active"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            دارای رکورد ({faNum(activeGameCount)})
          </button>
        </div>

        <div className="relative min-w-0 flex-1 sm:max-w-[210px]">
          <Search
            className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجوی بازی…"
            aria-label="جست‌وجوی بازی در رده‌بندی"
            className="h-9 w-full rounded-xl border border-border/70 bg-background/70 pr-8 pl-9 text-xs outline-none transition-colors placeholder:text-muted-foreground/80 focus-visible:border-emerald-500/60 focus-visible:ring-2 focus-visible:ring-emerald-500/35"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="پاک کردن جست‌وجوی بازی"
              className="absolute left-0.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          )}
        </div>
      </div>

      {visibleGames.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-border/70 bg-muted/20 px-3 py-2.5 text-xs text-muted-foreground">
          <span>
            {filterMode === "active" && !query
              ? "این هفته هنوز در هیچ بازی رکوردی ثبت نشده است."
              : "بازی مطابق با جست‌وجو پیدا نشد."}
          </span>
          <button
            type="button"
            onClick={() => {
              setFilterMode("all");
              setQuery("");
            }}
            className="inline-flex min-h-9 items-center rounded-lg px-2.5 font-bold text-primary transition-colors hover:bg-primary/10 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            نمایش همهٔ بازی‌ها
          </button>
        </div>
      ) : (
        <div className="relative min-w-0">
          <div
            role="group"
            aria-label="انتخاب بازی برای رده‌بندی"
            className="flex w-full max-w-full gap-2 overflow-x-auto pb-1.5 pr-4 pl-6 [scrollbar-width:thin]"
          >
            {visibleGames.map((g) => {
              const count = activeCounts?.[g.key] ?? 0;
              const isSelected = selected === g.key;
              return (
                <button
                  key={g.key}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelect(g.key)}
                  className={cn(
                    "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60",
                    isSelected
                      ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                      : "border-border bg-background/50 text-muted-foreground hover:border-emerald-500/40 hover:text-foreground",
                  )}
                >
                  <span>{g.name}</span>
                  {count > 0 && (
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-[11px] font-extrabold leading-none tabular-nums",
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
                      )}
                      aria-label={`${faNum(count)} بازیکن فعال این هفته`}
                    >
                      {faNum(count)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-card/90 to-transparent"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-card/95 to-transparent"
          />
        </div>
      )}
    </div>
  );
}
