"use client";

import { memo, useSyncExternalStore } from "react";
import { Timer } from "lucide-react";
import { fmtTime } from "../shared";
import type { CrosswordTimerStore } from "./use-crossword-timer";

interface CrosswordTimerBadgeProps {
  store: CrosswordTimerStore;
}

/** کامپوننت برگ تایمر — تنها این گره در هر ثانیه رندر می‌شود (PERF-001, DS_CLEAN_ZERO) */
export const CrosswordTimerBadge = memo(function CrosswordTimerBadge({ store }: CrosswordTimerBadgeProps) {
  const secs = useSyncExternalStore(store.subscribe, store.getSnapshot, () => 0);
  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-bold text-foreground tabular-nums"
      data-cw-timer
    >
      <Timer size={13} className="shrink-0 text-muted-foreground" aria-hidden />
      {fmtTime(secs)}
    </span>
  );
});
