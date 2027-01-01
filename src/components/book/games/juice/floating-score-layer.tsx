"use client";

/**
 * لایهٔ بصری `FloatingScoreLayer`
 * رندر اعداد امتیاز پروازی (`+10`, `+25`) و نشان‌های ضریب کمبو (`2x COMBO`, `3x COMBO`)
 * روی منحنی پرتابی Bezier بدون مسدود کردن رویدادهای اشاره‌گر (`pointer-events-none`).
 */

import React from "react";
import { FlashTone, FloatingPopupItem } from "@/lib/game-feel/types";

export interface FloatingScoreLayerProps {
  popups: FloatingPopupItem[];
  className?: string;
}

const TONE_BADGE_CLASSES: Record<FlashTone, string> = {
  emerald:
    "from-emerald-400 via-teal-400 to-cyan-400 text-emerald-950 shadow-emerald-500/40 border-emerald-200/80",
  amber:
    "from-amber-300 via-yellow-400 to-orange-400 text-amber-950 shadow-amber-500/40 border-amber-200/80",
  rose:
    "from-rose-400 via-pink-500 to-red-500 text-white shadow-rose-500/40 border-rose-200/70",
  sky:
    "from-sky-400 via-cyan-400 to-indigo-400 text-slate-950 shadow-sky-500/40 border-sky-200/80",
};

export function FloatingScoreLayer({
  popups,
  className = "",
}: FloatingScoreLayerProps) {
  if (popups.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-50 overflow-hidden select-none ${className}`}
    >
      {popups.map((item) => {
        const toneClasses = TONE_BADGE_CLASSES[item.tone];
        const isLarge = item.tier === "large";

        return (
          <div
            key={item.id}
            className="pointer-events-none absolute top-0 left-0 flex flex-col items-center will-change-transform"
            style={{
              transform: `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${item.scale.toFixed(3)})`,
              opacity: Number(item.opacity.toFixed(2)),
            }}
          >
            <span
              className={`inline-flex items-center gap-1 rounded-full border bg-gradient-to-r px-2.5 py-0.5 font-extrabold tracking-tight shadow-lg ${
                isLarge ? "text-base sm:text-lg" : "text-xs sm:text-sm"
              } ${toneClasses}`}
            >
              {item.label}
            </span>
            {item.sublabel ? (
              <span className="mt-0.5 rounded-full bg-slate-950/85 px-2 py-0.5 text-[10px] font-black tracking-wider text-amber-300 uppercase shadow-md ring-1 ring-amber-400/40">
                {item.sublabel}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
