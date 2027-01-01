"use client";

import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { ReaderThemeTokens } from "./story-media";

interface ReadingProgressRailProps {
  percent: number;
  labelFa: string;
  tokens: ReaderThemeTokens;
}

export function ReadingProgressRail({
  percent,
  labelFa,
  tokens,
}: ReadingProgressRailProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <div
      className={cn(
        "sticky top-14 z-30 -mx-4 -mt-4 rounded-t-2xl border-b px-4 py-1.5 shadow-xs backdrop-blur-md sm:-mx-6 sm:-mt-6 sm:px-6 sm:py-2 lg:-mx-9 lg:-mt-9 lg:px-9",
        tokens.divider,
        tokens.subtlePanel,
      )}
      role="progressbar"
      aria-label="پیشرفت مطالعه"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
    >
      <div className="flex items-center justify-between gap-3">
        <span className={cn("truncate text-[11.5px] font-semibold leading-tight sm:text-xs", tokens.mutedText)}>
          {labelFa}
        </span>
        <span className={cn("shrink-0 text-[11.5px] font-bold leading-tight tabular-nums sm:text-xs", tokens.accentText)}>
          {faNum(clamped)}٪
        </span>
      </div>
      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-current/10 sm:mt-1.5">
        <div
          className="h-full origin-right rounded-full bg-primary transition-transform duration-150"
          style={{ transform: `scaleX(${clamped / 100})` }}
        />
      </div>
    </div>
  );
}
