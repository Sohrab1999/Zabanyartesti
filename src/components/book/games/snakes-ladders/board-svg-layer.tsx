"use client";

/**
 * board-svg-layer — لایهٔ SVG مسیرهای مار و پله با پوشش `React.memo` (فاز ۲.۱ نقشهٔ راه مار و پله).
 * فقط هنگام تغییر بورد (`boardGeom`) بازرندر می‌شود و در حرکت مهره‌ها یا تیک تایمر دست‌نخورده می‌ماند.
 */

import { memo } from "react";
import type { BoardGeometry } from "./types";

export interface BoardSvgLayerProps {
  boardGeom: BoardGeometry;
}

export const BoardSvgLayer = memo(function BoardSvgLayer({ boardGeom }: BoardSvgLayerProps) {
  return (
    <svg aria-hidden viewBox="0 0 1000 1000" className="pointer-events-none absolute inset-0 z-[5]">
      <g className="text-destructive" fill="none" stroke="currentColor">
        {boardGeom.snakes.map(({ head, d, hc }) => (
          <g key={`snake-${head}`} strokeOpacity={0.5}>
            <path d={d} strokeWidth={11} strokeLinecap="round" />
            <circle cx={hc.x} cy={hc.y} r={11} fill="currentColor" stroke="none" fillOpacity={0.65} />
          </g>
        ))}
      </g>
      <g className="text-primary" fill="none" stroke="currentColor">
        {boardGeom.ladders.map(({ base, railA, railB, rungs }) => (
          <g key={`ladder-${base}`} strokeOpacity={0.55} strokeWidth={7} strokeLinecap="round">
            <path d={railA} />
            <path d={railB} />
            {rungs.map((r, i) => (
              <path key={i} d={r} strokeWidth={6} strokeOpacity={0.85} />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
});
