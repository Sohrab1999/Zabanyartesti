"use client";

import { cn, faNum } from "@/lib/utils";
import { BALLOON_TONES } from "./engine";

interface BalloonBarProps {
  maxWrong: number;
  livesLeft: number;
  popIdx: number | null;
}

export function BalloonBar({ maxWrong, livesLeft, popIdx }: BalloonBarProps) {
  return (
    <div className="rounded-2xl border bg-card px-4 pb-3 pt-4">
      <div role="group" aria-label="بادکنک‌های جان" className="flex items-end justify-center gap-1.5">
        {Array.from({ length: maxWrong }, (_, i) => {
          const popped = i >= livesLeft;
          const popping = popped && popIdx === i;
          return (
            <span
              key={i}
              role="img"
              aria-label={
                popped
                  ? `بادکنک ${faNum(i + 1)} — ترکیده`
                  : `بادکنک ${faNum(i + 1)} — سالم، ${faNum(livesLeft)} جان باقی`
              }
              className="relative block h-16 w-10"
            >
              <span
                className={cn(
                  "absolute inset-0 transition-all duration-500",
                  BALLOON_TONES[i % BALLOON_TONES.length],
                  popping ? "hangman-pop" : popped ? "scale-0 opacity-0" : "scale-100 opacity-100",
                )}
              >
                <svg viewBox="0 0 44 64" className="h-full w-full" aria-hidden="true">
                  <ellipse cx="22" cy="21" rx="16" ry="19" className="fill-current" />
                  <ellipse cx="15.5" cy="14" rx="4.5" ry="6.5" className="fill-white/40" />
                  <path d="M22 40 L18.5 45.5 L25.5 45.5 Z" className="fill-current opacity-75" />
                  <path
                    d="M22 45.5 C 15 51, 29 56, 22 63"
                    fill="none"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    className="stroke-current opacity-45"
                  />
                </svg>
              </span>
              <span
                className={cn(
                  "absolute left-1/2 top-1.5 h-10 w-8 -translate-x-1/2 rounded-full border-2 border-dashed border-destructive/35 transition-all duration-500",
                  popped && !popping ? "scale-100 opacity-100" : "scale-0 opacity-0",
                )}
              />
            </span>
          );
        })}
      </div>
      <p className="mt-1 text-center text-[10px] font-bold text-muted-foreground">
        {livesLeft > 0 ? `${faNum(livesLeft)} بادکنک باقی مانده` : "بادکنک‌ها تمام شد — واژه را می‌بازی!"}
      </p>
    </div>
  );
}
