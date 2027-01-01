"use client";

import { Bot, Flame, Sparkles, Users } from "lucide-react";
import { cn, faNum } from "@/lib/utils";
import {
  computeTugOfWarRatio,
  DUEL_BOT_PERSONAS,
  type DuelBotPersona,
  type DuelOpponentMode,
} from "./duel-bot-ai";

export interface DuelModeSelectorProps {
  mode: DuelOpponentMode;
  onModeChange: (mode: DuelOpponentMode) => void;
  persona: DuelBotPersona;
  onPersonaChange: (persona: DuelBotPersona) => void;
}

export function DuelModeSelector({
  mode, onModeChange, persona, onPersonaChange,
}: DuelModeSelectorProps) {
  return (
    <div dir="rtl" className="space-y-2.5 rounded-xl border border-primary/20 bg-primary/5 p-3">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={mode === "bot"}
          onClick={() => onModeChange("bot")}
          className={cn(
            "flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-all",
            mode === "bot"
              ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-800 shadow-xs dark:text-emerald-300"
              : "border-border/60 bg-background/70 text-muted-foreground hover:bg-muted/60",
          )}
        >
          <Bot className="h-4 w-4 shrink-0" aria-hidden />
          تک‌نفره با ربات هوشمند
        </button>
        <button
          type="button"
          aria-pressed={mode === "human"}
          onClick={() => onModeChange("human")}
          className={cn(
            "flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-all",
            mode === "human"
              ? "border-amber-500/60 bg-amber-500/15 text-amber-800 shadow-xs dark:text-amber-300"
              : "border-border/60 bg-background/70 text-muted-foreground hover:bg-muted/60",
          )}
        >
          <Users className="h-4 w-4 shrink-0" aria-hidden />
          دونفره روی یک دستگاه
        </button>
      </div>

      {mode === "bot" && (
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
          {DUEL_BOT_PERSONAS.map((p) => {
            const active = persona === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => onPersonaChange(p.id)}
                className={cn(
                  "min-h-11 rounded-lg border p-2.5 text-right transition-all",
                  active
                    ? "border-emerald-500/50 bg-emerald-500/10 text-foreground shadow-xs"
                    : "border-border/50 bg-background/60 text-muted-foreground hover:bg-muted/40",
                )}
              >
                <div className="flex items-center justify-between gap-1 text-xs font-bold">
                  <span className="truncate">{p.nameFa}</span>
                  <span className="shrink-0 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">{p.badgeFa}</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{p.subtitleFa}</p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export interface DuelTugOfWarBarProps {
  name1: string;
  name2: string;
  wins1: number;
  wins2: number;
  streak1: number;
  streak2: number;
  totalRounds: number;
  isBot: boolean;
  botStatusFa: string;
  compact?: boolean;
  delta1?: number | null;
  delta2?: number | null;
  centerLabel?: string;
}

export function DuelTugOfWarBar({
  name1, name2, wins1, wins2, streak1, streak2, totalRounds,
  isBot, botStatusFa, compact = false, delta1 = null, delta2 = null, centerLabel,
}: DuelTugOfWarBarProps) {
  const ratio = computeTugOfWarRatio(wins1, wins2, totalRounds);
  const middleText = centerLabel || (isBot ? botStatusFa : "");

  return (
    <div dir="rtl" className={cn("min-w-0 space-y-1.5 rounded-xl border border-border/70 bg-card/95 shadow-xs", compact ? "p-2.5" : "p-3")}>
      <div className="flex min-w-0 items-center justify-between gap-2 text-xs font-bold">
        <span className="flex min-w-0 items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
          <span className="truncate">{name1}</span>
          <span className="shrink-0 font-black tabular-nums">{faNum(wins1)}</span>
          {delta1 !== null && delta1 > 0 && (
            <span className="shrink-0 text-[11px] font-black tabular-nums text-emerald-700 dark:text-emerald-300">
              +{faNum(delta1)}
            </span>
          )}
          {streak1 >= 2 && (
            <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] tabular-nums">
              <Flame className="h-3 w-3" aria-hidden />×{faNum(streak1)}
            </span>
          )}
        </span>

        {middleText && (
          <span className="hidden shrink-0 items-center gap-1 text-[11px] font-bold text-muted-foreground sm:inline-flex">
            <Sparkles className="h-3 w-3 text-amber-700 dark:text-amber-300" aria-hidden />
            {middleText}
          </span>
        )}

        <span className="flex min-w-0 items-center gap-1.5 text-amber-800 dark:text-amber-300">
          {streak2 >= 2 && (
            <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] tabular-nums">
              <Flame className="h-3 w-3" aria-hidden />×{faNum(streak2)}
            </span>
          )}
          {delta2 !== null && delta2 > 0 && (
            <span className="shrink-0 text-[11px] font-black tabular-nums text-amber-800 dark:text-amber-300">
              +{faNum(delta2)}
            </span>
          )}
          <span className="shrink-0 font-black tabular-nums">{faNum(wins2)}</span>
          <span className="truncate">{name2}</span>
        </span>
      </div>

      <div className={cn("relative w-full overflow-hidden rounded-full bg-amber-500/25", compact ? "h-2.5" : "h-3")}>
        <div
          className="h-full bg-gradient-to-l from-emerald-500 to-teal-400 transition-all duration-300"
          style={{ width: `${ratio}%` }}
        />
        <div
          className="absolute top-0 bottom-0 w-1 -translate-x-1/2 bg-white shadow-sm transition-all duration-300"
          style={{ right: `${ratio}%` }}
        />
      </div>
    </div>
  );
}
