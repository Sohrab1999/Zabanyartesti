"use client";

/**
 * setup-board-picker — کارت‌های ساده و خوانای انتخاب تخته (حداکثر ۲ شاخص ۱۲px بدون تگ ۹پیکسلی — فاز ۳.۲ و ۳.۳).
 */

import { Compass, Sparkles, Star, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import type { DailySeededRecord } from "./daily-challenge";
import type { BoardDefinition, BoardId } from "./types";

export interface SetupBoardPickerProps {
  boards: readonly BoardDefinition[];
  selectedId: BoardId;
  dailyBest?: DailySeededRecord | null;
  onSelect: (id: BoardId) => void;
}

export function SetupBoardPicker({ boards, selectedId, dailyBest, onSelect }: SetupBoardPickerProps) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-foreground">
        <Compass size={15} className="text-primary" aria-hidden />
        انتخاب نقشهٔ تخته
      </p>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="انتخاب بورد بازی">
        {boards.map((b) => {
          const active = selectedId === b.id;
          const ladderCount = Object.keys(b.ladders).length;
          const snakeCount = Object.keys(b.snakes).length;
          const specialCount = Object.keys(b.specials).length;
          const showDailyBest = b.id === "daily-seeded" && dailyBest !== null && dailyBest !== undefined;

          return (
            <button
              key={b.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(b.id)}
              className={cn(
                "flex min-h-24 flex-col justify-between gap-2 rounded-xl border p-3.5 text-right transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                active
                  ? "border-2 border-primary bg-primary/8 shadow-xs"
                  : "border-border/80 bg-card hover:bg-muted/40",
              )}
            >
              <div className="space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-black text-foreground">{b.title}</span>
                  <span className={cn("text-xs font-bold", active ? "text-primary" : "text-muted-foreground")}>
                    {b.badge}
                  </span>
                </div>
                <p className="text-xs leading-5 text-muted-foreground">{b.subtitle}</p>
                {showDailyBest && (
                  <p
                    data-testid="setup-daily-best"
                    className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 tabular-nums dark:text-amber-300"
                  >
                    <Star size={12} className="fill-amber-400 text-amber-400" aria-hidden />
                    رکورد امروز: {faNum(dailyBest.moves)} حرکت · {faNum(dailyBest.stars)} ستاره
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2 text-xs font-semibold tabular-nums">
                <span className="inline-flex items-center gap-1 text-foreground/85">
                  <TrendingUp size={13} className="text-emerald-600 dark:text-emerald-400" aria-hidden />
                  {faNum(ladderCount)} پله · {faNum(snakeCount)} مار
                </span>
                <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                  <Sparkles size={13} aria-hidden />
                  {faNum(specialCount)} ویژه
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
