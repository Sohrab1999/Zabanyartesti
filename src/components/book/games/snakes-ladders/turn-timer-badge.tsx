"use client";

/**
 * turn-timer-badge — کامپوننت برگ (Leaf) نمایشگر زمان دور بازی مار و پله (فاز ۲.۱ + پاکسازی DS_CLEAN_ZERO فاز ۳.۱).
 * مستقیماً از طریق `useSyncExternalStore` به `TurnClockStore` وصل می‌شود تا تیک ۱ثانیه‌ای
 * هیچ re-renderی در `PlayingView`، `BoardCanvas` یا `QuestionDicePanel` ایجاد نکند.
 */

import { memo, useSyncExternalStore } from "react";
import { Timer } from "lucide-react";
import { fmtTime } from "../shared";
import type { TurnClockStore } from "./turn-clock-store";

export interface TurnTimerBadgeProps {
  clock: TurnClockStore;
}

export const TurnTimerBadge = memo(function TurnTimerBadge({ clock }: TurnTimerBadgeProps) {
  const secs = useSyncExternalStore(clock.subscribe, clock.getSnapshot, () => 0);

  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-bold text-foreground tabular-nums"
      data-testid="snakes-turn-timer"
    >
      <Timer size={13} className="shrink-0 text-muted-foreground" aria-hidden />
      {fmtTime(secs)}
    </span>
  );
});
