"use client";

import { ArrowLeft, Swords } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import type { GameInfo, GameKey } from "./catalog";
import { BestBadge } from "./hub-cards";
import { prefetchGameChunk } from "./use-games-prefetch";

export interface HubFeaturedRowProps {
  featuredGames: readonly GameInfo[];
  plays: Readonly<Record<string, number>>;
  missionGameKey?: GameKey | null;
  onOpenDuel: () => void;
  onSelectGame: (key: GameKey) => void;
}

/**
 * ردیف شاخص ۲-سطحی (Featured Bento): ادغام «آرنای دوئل» با بازی‌های شاخص
 * (`tier === "featured"`) در یک نوار فشرده برای حفظ فضای Above-the-Fold.
 */
export function HubFeaturedRow({
  featuredGames,
  plays,
  missionGameKey = null,
  onOpenDuel,
  onSelectGame,
}: HubFeaturedRowProps) {
  return (
    <div
      className="grid gap-3 md:grid-cols-3"
      aria-label="تجربه‌های شاخص آزمایشگاه"
    >
      <button
        type="button"
        onClick={onOpenDuel}
        aria-label="باز کردن آرنای دوئل — رقابت زنده، ربات آفلاین و دونفره"
        className={cn(
          "group flex flex-col justify-between rounded-2xl border border-emerald-500/30 bg-gradient-to-bl from-emerald-500/12 via-card to-card p-3.5 text-right transition-all duration-150",
          "hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-md hover:shadow-emerald-500/10 active:translate-y-0",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600",
        )}
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 transition-transform duration-150 group-hover:scale-105 dark:text-emerald-400">
            <Swords size={20} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="truncate text-[14.5px] font-black text-foreground">آرنای دوئل</h2>
              <ArrowLeft
                size={14}
                className="shrink-0 text-emerald-600 transition-transform duration-150 group-hover:-translate-x-0.5 dark:text-emerald-400"
                aria-hidden
              />
            </div>
            <p className="mt-0.5 truncate text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              زنده · ربات آفلاین · چالش دونفره
            </p>
            <p className="mt-1 line-clamp-2 text-[12px] leading-5 text-muted-foreground">
              اتاق زنده با کد دعوت، تمرین فوری با ربات یا ارسال رکورد نوبتی.
            </p>
          </div>
        </div>
      </button>

      {featuredGames.slice(0, 2).map((g) => {
        const count = plays[g.key] ?? 0;
        const isMissionTarget = missionGameKey === g.key;
        return (
          <button
            key={g.key}
            type="button"
            onClick={() => onSelectGame(g.key)}
            onMouseEnter={() => prefetchGameChunk(g.key)}
            onFocus={() => prefetchGameChunk(g.key)}
            aria-label={`شروع بازی شاخص ${g.name}${isMissionTarget ? " — مأموریت امروز" : ""}`}
            className={cn(
              "group flex flex-col justify-between rounded-2xl border bg-card p-3.5 text-right transition-all duration-150",
              "hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md hover:shadow-primary/8 active:translate-y-0",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              isMissionTarget && "border-emerald-500/50 bg-emerald-500/[0.03]",
            )}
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
                  <h2 className="truncate text-[14.5px] font-black text-foreground">{g.name}</h2>
                  {isMissionTarget ? (
                    <span className="shrink-0 whitespace-nowrap text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      مأموریت امروز
                    </span>
                  ) : count === 0 ? (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-primary/80"
                      title="کشف‌نشده"
                      aria-hidden
                    />
                  ) : (
                    <BestBadge game={g.key} />
                  )}
                </div>
                <p className="mt-0.5 truncate text-[11px] font-medium tabular-nums text-muted-foreground">
                  {g.skill} · {g.durationLabel}
                  {count > 0 ? ` · ${faNum(count)} دور` : ""}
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
  );
}
