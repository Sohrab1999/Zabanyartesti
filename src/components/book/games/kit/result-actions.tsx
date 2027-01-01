"use client";

import type { ReactNode } from "react";
import { ArrowLeft, Loader2, RotateCcw, Settings2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHubActiveGame } from "../hub/active-game-context";

export interface ResultSecondaryAction {
  label: string;
  onClick: () => void;
}

interface ResultActionsProps {
  onReplay: () => void;
  replayLabel?: string;
  replayIcon?: ReactNode;
  secondaryReplay?: ResultSecondaryAction;
  onExit: () => void;
  exitLabel: string;
  exitIcon?: ReactNode;
  hideNextGame?: boolean;
  shareBusy: boolean;
  onShare: () => void;
}

/**
 * دکمه‌های اقدام پایان دور (`ResultScreen`):
 * - اقدام اصلی (دور جدید یا مرحلهٔ بعدی در کمپین)
 * - تکرار همان مرحله (اختیاری)
 * - بازی بعدی پیشنهادی (در میانهٔ کمپین قابل پنهان‌سازی با `hideNextGame`)
 * - تنظیمات / بازگشت به نقشه
 * - اشتراک نتیجه
 */
export function ResultActions({
  onReplay,
  replayLabel = "دور جدید",
  replayIcon,
  secondaryReplay,
  onExit,
  exitLabel,
  exitIcon,
  hideNextGame = false,
  shareBusy,
  onShare,
}: ResultActionsProps) {
  const hub = useHubActiveGame();
  const nextLabel = hub?.nextLabel?.replace(/^بازی بعدی:\s*/, "") ?? null;

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="flex w-full flex-wrap justify-center gap-2">
        <Button onClick={onReplay} className="h-11 gap-2">
          {replayIcon ?? <RotateCcw size={16} aria-hidden />}
          {replayLabel}
        </Button>

        {secondaryReplay && (
          <Button
            type="button"
            variant="secondary"
            onClick={secondaryReplay.onClick}
            className="h-11 gap-2"
          >
            <RotateCcw size={15} aria-hidden />
            {secondaryReplay.label}
          </Button>
        )}

        {!hideNextGame && hub?.onRequestNextGame && nextLabel && (
          <Button
            type="button"
            variant="secondary"
            onClick={hub.onRequestNextGame}
            className="h-11 gap-2"
          >
            <span>بازی بعدی پیشنهادی: {nextLabel}</span>
            <ArrowLeft size={15} aria-hidden />
          </Button>
        )}

        <Button variant="outline" className="h-11 gap-2" onClick={onExit}>
          {exitIcon ?? <Settings2 size={16} aria-hidden />}
          {exitLabel}
        </Button>
      </div>

      <Button
        variant="ghost"
        onClick={onShare}
        disabled={shareBusy}
        aria-busy={shareBusy}
        className="min-h-11 w-full gap-2 text-[13px] text-muted-foreground hover:text-foreground sm:w-auto"
      >
        {shareBusy ? (
          <Loader2 size={16} aria-hidden className="animate-spin" />
        ) : (
          <Share2 size={16} aria-hidden />
        )}
        {shareBusy ? "در حال ساخت کارت…" : "اشتراک نتیجه"}
      </Button>
    </div>
  );
}
