"use client";

import { Bot, CheckCircle2, Clock, XCircle } from "lucide-react";
import { cn, faNum } from "@/lib/utils";
import { getDuelBotMeta, type DuelBotPersona } from "./duel-bot-ai";
import type { RoundOutcome } from "./engine";

export interface DuelBotStatusBarProps {
  persona: DuelBotPersona;
  botWins: number;
  botPicked: boolean;
  statusFa: string;
  result: RoundOutcome | null;
}

/**
 * نوار فشردهٔ وضعیت حریف ربات برای حالت تک‌نفره —
 * جایگزین ستون ۴دکمه‌ای غیرفعال تا کل صفحهٔ بازی در موبایل بالای فولد جا بگیرد.
 */
export function DuelBotStatusBar({
  persona,
  botWins,
  botPicked,
  statusFa,
  result,
}: DuelBotStatusBarProps) {
  const meta = getDuelBotMeta(persona);

  let stateText = statusFa || "در حال تحلیل گزینه‌ها…";
  let stateTone = "border-border/80 bg-muted/60 text-slate-700 dark:text-slate-200";
  let StateIcon = Clock;

  if (result) {
    if (result.c2) {
      stateText = result.winner === 1 ? "درست و سریع‌تر زد!" : "درست زد";
      stateTone = "border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-300";
      StateIcon = CheckCircle2;
    } else {
      stateText = "اشتباه زد!";
      stateTone = "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300";
      StateIcon = XCircle;
    }
  } else if (botPicked) {
    stateText = "پاسخ ربات ثبت شد!";
    stateTone = "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300";
    StateIcon = CheckCircle2;
  }

  return (
    <div
      dir="rtl"
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-card/80 px-3 py-2"
      aria-label={`وضعیت حریف: ${meta.nameFa}`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
          <Bot size={16} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold">
            <span>{meta.nameFa}</span>
            <span className="mx-1.5 text-muted-foreground" aria-hidden>·</span>
            <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">{meta.badgeFa}</span>
          </p>
          <p className="text-[11px] tabular-nums text-muted-foreground">امتیاز حریف: {faNum(botWins)} برد</p>
        </div>
      </div>

      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors",
          stateTone,
        )}
      >
        <StateIcon size={13} aria-hidden className="shrink-0" />
        <span className="max-w-[200px] truncate">{stateText}</span>
      </span>
    </div>
  );
}
