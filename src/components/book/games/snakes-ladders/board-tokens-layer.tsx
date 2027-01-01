"use client";

/**
 * board-tokens-layer — لایهٔ مهره‌های دسترس‌پذیر ۲۰–۲۴px روی تخته (`۱`، `۲`، `ب` با حلقهٔ سفید کنتراست‌بالا — فاز ۳.۲).
 */

import { memo } from "react";
import { cn } from "@/lib/utils";
import { computeTokenStackOffset, getPlayerTokenMark } from "./board-accessibility";
import { CELL_POS } from "./board-geometry";
import { STEP_MS, TOKEN_BG, type Player } from "./types";

export interface BoardTokensLayerProps {
  players: readonly Player[];
  positions: readonly number[];
  cur: number;
  slideMs: number;
}

export const BoardTokensLayer = memo(function BoardTokensLayer({
  players,
  positions,
  cur,
  slideMs,
}: BoardTokensLayerProps) {
  const isHop = slideMs === STEP_MS;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
      {players.map((pl, pi) => {
        const pos = positions[pi] ?? 0;
        if (pos === 0) return null;
        const cpos = CELL_POS[pos - 1];
        if (!cpos) return null;
        const mates = players.map((_, pj) => pj).filter((pj) => (positions[pj] ?? 0) === pos);
        const { dx, dy } = computeTokenStackOffset(mates.indexOf(pi), mates.length);
        const x = (10 - cpos.col) * 100 + dx;
        const y = (cpos.row - 1) * 100 + dy;
        const mark = getPlayerTokenMark(pl, pi);

        return (
          <span
            key={pi}
            data-testid={`board-token-${pi}`}
            className="absolute left-0 top-0 flex h-[10%] w-[10%] items-center justify-center transition-transform will-change-transform motion-reduce:transition-none"
            style={{
              transform: `translate(${x}%, ${y}%)`,
              transitionDuration: `${slideMs}ms`,
              transitionTimingFunction: isHop ? "cubic-bezier(0.34, 1.56, 0.64, 1)" : "ease-in-out",
            }}
          >
            <span
              className={cn(
                "flex items-center justify-center rounded-full text-xs leading-none font-black text-white ring-2 ring-white dark:ring-slate-950",
                mates.length > 1 ? "h-5 w-5" : "h-5 w-5 sm:h-6 sm:w-6",
                TOKEN_BG[pl.ci],
                pi === cur ? "z-10 shadow-md shadow-foreground/30" : "opacity-95 shadow-xs",
              )}
            >
              {mark}
            </span>
          </span>
        );
      })}
    </div>
  );
});
