"use client";

/**
 * loaded-dice-panel — پنل بازطراحی‌شدهٔ «تاس طلایی» (فاز ۲.۲ + ارتقای تایپوگرافی ۱۲px و لمسی ۴۰px فاز ۳.۲).
 */

import { memo, useEffect, useState } from "react";
import { Dices, Sparkles, Timer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import type { DiceModeOptionSummary, DiceRiskTone } from "./dice-tactics";
import type { DiceChoiceMode } from "./types";

export interface LoadedDicePanelProps {
  diceMode: DiceChoiceMode;
  awaitingDiceChoice: boolean;
  countdownMs: number | null;
  countdownKey: number;
  paused: boolean;
  options: readonly DiceModeOptionSummary[];
  onSelectMode: (mode: DiceChoiceMode) => void;
  onChooseAndRoll: (mode: DiceChoiceMode) => void;
  onCancelPreselect: () => void;
}

const TONE_CLS: Record<DiceRiskTone, string> = {
  goal: "text-emerald-700 dark:text-emerald-300",
  good: "text-emerald-700 dark:text-emerald-300",
  caution: "text-amber-700 dark:text-amber-300",
  danger: "text-rose-700 dark:text-rose-300",
  neutral: "text-muted-foreground",
};

export const LoadedDicePanel = memo(function LoadedDicePanel({
  diceMode,
  awaitingDiceChoice,
  countdownMs,
  countdownKey,
  paused,
  options,
  onSelectMode,
  onChooseAndRoll,
  onCancelPreselect,
}: LoadedDicePanelProps) {
  const [remainingMs, setRemainingMs] = useState<number>(countdownMs ?? 0);

  useEffect(() => {
    if (!awaitingDiceChoice || countdownMs === null) return;
    setRemainingMs(countdownMs);
  }, [awaitingDiceChoice, countdownMs, countdownKey]);

  useEffect(() => {
    if (!awaitingDiceChoice || countdownMs === null || paused) return;
    const stepMs = 100;
    const iv = window.setInterval(() => {
      setRemainingMs((prev) => Math.max(0, prev - stepMs));
    }, stepMs);
    return () => window.clearInterval(iv);
  }, [awaitingDiceChoice, countdownMs, paused, countdownKey]);

  const preselected = !awaitingDiceChoice && diceMode !== "standard";
  const selectedMeta = options.find((o) => o.mode === diceMode);
  const progressPct =
    awaitingDiceChoice && countdownMs && countdownMs > 0
      ? Math.max(0, Math.min(100, (remainingMs / countdownMs) * 100))
      : 0;
  const secsLeft = Math.max(1, Math.ceil(remainingMs / 1000));

  return (
    <div
      className={cn(
        "space-y-2 rounded-xl border p-3 transition-colors",
        awaitingDiceChoice
          ? "border-amber-500/70 bg-amber-500/15 shadow-xs"
          : "border-amber-500/40 bg-amber-500/10",
      )}
      data-testid="loaded-dice-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-black text-amber-900 dark:text-amber-200">
          <Sparkles size={14} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
          {awaitingDiceChoice
            ? "تاس طلایی — بازهٔ پرتاب را انتخاب کن (کلید ۱ تا ۳)"
            : "تاس طلایی آماده است — پیش‌نمایش مقصد روی تخته"}
        </p>

        {awaitingDiceChoice && countdownMs !== null && (
          <span
            className="inline-flex items-center gap-1 text-xs font-black text-amber-900 dark:text-amber-200 tabular-nums"
            data-testid="loaded-dice-countdown"
          >
            <Timer size={13} aria-hidden />
            {faNum(secsLeft)} ثانیه
          </span>
        )}
      </div>

      {awaitingDiceChoice && countdownMs !== null && (
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-amber-500/20"
          role="progressbar"
          aria-label="زمان باقی‌مانده برای انتخاب تاس طلایی"
          aria-valuenow={Math.round(progressPct)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-amber-500 transition-[width] duration-100 ease-linear motion-reduce:transition-none"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {preselected && selectedMeta && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/45 bg-background/85 px-3 py-1.5 text-xs"
          data-testid="loaded-dice-preselected"
        >
          <span className="font-bold text-foreground">
            «{selectedMeta.shortLabel}» آمادهٔ مصرف پس از پاسخ درست
          </span>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={onCancelPreselect}
            className="min-h-10 gap-1 px-2.5 text-xs font-bold text-muted-foreground hover:text-foreground"
          >
            <X size={14} aria-hidden />
            لغو پیش‌انتخاب
          </Button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-1.5">
        {options.map((dm) => {
          const active = diceMode === dm.mode;
          return (
            <Button
              key={dm.mode}
              type="button"
              size="sm"
              variant={active ? "default" : "outline"}
              onClick={() => (awaitingDiceChoice ? onChooseAndRoll(dm.mode) : onSelectMode(dm.mode))}
              className="h-auto min-h-14 w-full flex-col items-center gap-1 px-1.5 py-2 text-center whitespace-normal"
            >
              <span className="flex flex-wrap items-center justify-center gap-1 text-xs leading-tight font-black">
                {awaitingDiceChoice && (
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-background/20 text-xs">
                    {dm.shortcut}
                  </span>
                )}
                {dm.label}
              </span>
              <span
                className={cn(
                  "line-clamp-2 w-full text-xs leading-4 font-semibold break-words",
                  active ? "text-primary-foreground/95" : TONE_CLS[dm.tone],
                )}
              >
                {dm.riskSummary}
              </span>
            </Button>
          );
        })}
      </div>

      {awaitingDiceChoice && countdownMs === null && (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => onChooseAndRoll("standard")}
          className="min-h-10 w-full gap-1.5 text-xs font-bold"
          data-testid="loaded-dice-fast-standard"
        >
          <Dices size={14} aria-hidden />
          تاس عادی بدون مصرف شارژ [Space / Enter]
        </Button>
      )}
    </div>
  );
});
