"use client";

/**
 * power-hand-bar.tsx — نوار تاکتیکی دست کارت‌های قدرت، انرژی (`⚡`)، وضعیت انجماد تایمر و شمارندهٔ نواحی (`Zones`)
 * برای بازی «تطبیق حافظه» (`Phase 3 Card-Game UI`).
 */

import { Layers, Shield, Snowflake, Sparkles, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn, faNum } from "@/lib/utils";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { POWER_CARD_SPECS } from "./power-cards";
import type { useMemoryPowerHand } from "./use-memory-power-hand";

export interface MemoryPowerHandBarProps {
  power: ReturnType<typeof useMemoryPowerHand>;
  paused: boolean;
}

export function MemoryPowerHandBar({ power, paused }: MemoryPowerHandBarProps) {
  const { zones, freezeSecsLeft, comboShield, playCardAt } = power;

  return (
    <div
      dir="rtl"
      aria-label="نوار کارت‌های قدرت تاکتیکی"
      className="mb-3 space-y-2.5 rounded-2xl border border-primary/20 bg-gradient-to-l from-primary/8 via-card to-amber-500/8 p-3 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline" className="gap-1 border-amber-500/50 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-black text-amber-700 dark:text-amber-300">
            <Zap size={12} className="fill-amber-500 text-amber-500" />
            انرژی تاکتیکی: {faNum(zones.energy)} / {faNum(zones.maxEnergy)}
          </Badge>
          <div className="flex items-center gap-1" aria-hidden>
            {Array.from({ length: zones.maxEnergy }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-2 w-4 rounded-full transition-all duration-300",
                  i < zones.energy ? "bg-amber-400 shadow-xs shadow-amber-400/60" : "bg-muted-foreground/20",
                )}
              />
            ))}
          </div>
          {freezeSecsLeft > 0 && (
            <Badge className="animate-pulse gap-1 bg-sky-500 text-[10px] font-black text-slate-950">
              <Snowflake size={11} />
              انجماد زمان: {faNum(freezeSecsLeft)}ث
            </Badge>
          )}
          {comboShield > 0 && (
            <Badge variant="outline" className="gap-1 border-emerald-500/50 bg-emerald-500/15 text-[10px] font-black text-emerald-600 dark:text-emerald-300">
              <Shield size={11} />
              سپر کمبو: {faNum(comboShield)}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <Layers size={12} className="text-primary" />
          <span>دسته: {faNum(zones.deck.length)}</span>
          <span>·</span>
          <span>مصرف‌شده: {faNum(zones.discard.length)}</span>
        </div>
      </div>

      {zones.hand.length === 0 ? (
        <p className="py-1 text-center text-[11px] text-muted-foreground">
          دست کارت‌هایت خالی است — یک کمبوی ۲تایی بزن تا کارت قدرت جدید بکشی! ✨
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {zones.hand.map((inst, idx) => {
            const spec = POWER_CARD_SPECS[inst.cardId];
            const canAfford = zones.energy >= spec.cost && !paused;
            return (
              <SquashStretchBox key={inst.uid} tier="small" triggerOnPress={canAfford}>
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => playCardAt(idx)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right transition-all",
                    canAfford
                      ? "cursor-pointer border-primary/35 bg-card hover:border-amber-400/70 hover:bg-amber-500/5 shadow-xs"
                      : "cursor-not-allowed border-border/50 bg-muted/30 opacity-55",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">{spec.badge}</span>
                      <span className="truncate text-[12px] font-black">{spec.titleFa}</span>
                      <span className="rounded bg-muted px-1.5 py-0.5 text-[9px] font-bold text-muted-foreground">
                        کلید {faNum(idx + 1)}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-[10px] text-muted-foreground">{spec.descFa}</p>
                  </div>
                  <Badge
                    variant={canAfford ? "default" : "secondary"}
                    className={cn("shrink-0 gap-0.5 text-[10px] font-black", canAfford && "bg-amber-500 text-slate-950 hover:bg-amber-400")}
                  >
                    <Sparkles size={10} />
                    {faNum(spec.cost)}⚡
                  </Badge>
                </button>
              </SquashStretchBox>
            );
          })}
        </div>
      )}
    </div>
  );
}
