"use client";

/**
 * رتیکل پویا (Dynamic Tactical Crosshair) + نوار شارژ جهش تاکتیکی (`Dash` — `V5-FPS-1.2`)
 * + نشانگر شارژ بیش‌ازحد اسکوپ در کمبو >= ۵ (`Overcharged Scope` — `V5-FPS-4.3`)
 * + ایزوله‌سازی رندر با `React.memo` (`V6-OPT-5.1`).
 */

import { memo } from "react";

export interface HudCrosshairProps {
  aimed: boolean;
  hitMarker: "hit" | "miss" | "headshot" | null;
  spreadRatio?: number;
  scoping?: boolean;
  dashReadyRatio?: number;
  sliding?: boolean;
  overchargedScope?: boolean;
}

export const HudCrosshair = memo(function HudCrosshair({
  aimed,
  hitMarker,
  spreadRatio = 0,
  scoping = false,
  dashReadyRatio = 1,
  sliding = false,
  overchargedScope = false,
}: HudCrosshairProps) {
  const gapPx = scoping ? 3 : Math.round(5 + Math.min(1.6, Math.max(0, spreadRatio)) * 12);
  const ringSize = scoping ? 36 : Math.round(44 + Math.min(1.6, Math.max(0, spreadRatio)) * 18);

  const strokeColor =
    hitMarker === "headshot"
      ? "bg-yellow-300 shadow-[0_0_10px_#fde047]"
      : hitMarker === "hit"
        ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
        : hitMarker === "miss"
          ? "bg-rose-400 shadow-[0_0_8px_#fb7185]"
          : overchargedScope
            ? "bg-amber-300 shadow-[0_0_10px_#f59e0b]"
            : aimed
              ? "bg-[#ff3b30] shadow-[0_0_10px_#ef4444]"
              : "bg-white/95";

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
      <div className="relative flex items-center justify-center" style={{ width: 92, height: 92 }}>
        {/* دایرهٔ بیرونی پویا — قفل هدف قرمز شفاف مطابق تصویر مرجع */}
        <div
          className={`rounded-full border-2 transition-colors duration-75 ${
            hitMarker === "headshot"
              ? "scale-125 border-yellow-300 bg-yellow-400/25 shadow-[0_0_24px_rgba(253,224,71,0.85)]"
              : hitMarker === "hit"
                ? "scale-125 border-emerald-400 bg-emerald-400/20"
                : hitMarker === "miss"
                  ? "scale-125 border-rose-500 bg-rose-500/20"
                  : overchargedScope
                    ? "border-amber-300 bg-amber-400/15 shadow-[0_0_18px_rgba(251,191,36,0.75)]"
                    : aimed
                      ? "border-[#ff3b30] bg-red-500/10 shadow-[0_0_16px_rgba(239,68,68,0.72)]"
                      : sliding
                        ? "border-cyan-400/80"
                        : "border-white/75"
          }`}
          style={{ width: ringSize, height: ringSize }}
        />

        {/* ۴ خط رتیکل با فاصلهٔ پویا بر اساس سرعت حرکت */}
        <span
          className={`absolute h-2.5 w-0.5 transition-colors ${strokeColor}`}
          style={{ transform: `translateY(-${gapPx + 7}px)` }}
        />
        <span
          className={`absolute h-2.5 w-0.5 transition-colors ${strokeColor}`}
          style={{ transform: `translateY(${gapPx + 7}px)` }}
        />
        <span
          className={`absolute h-0.5 w-2.5 transition-colors ${strokeColor}`}
          style={{ transform: `translateX(-${gapPx + 7}px)` }}
        />
        <span
          className={`absolute h-0.5 w-2.5 transition-colors ${strokeColor}`}
          style={{ transform: `translateX(${gapPx + 7}px)` }}
        />

        {/* نقطهٔ مرکزی */}
        <span
          className={`absolute h-1.5 w-1.5 rounded-full ${
            hitMarker === "headshot"
              ? "scale-150 bg-yellow-200"
              : aimed
                ? "bg-[#ff3b30]"
                : overchargedScope
                  ? "bg-amber-300"
                  : "bg-[#2ef2ff]"
          }`}
        />

        {/* ضربدر X متمایز اصابت (Headshot طلایی دوتایی در برابر Hit عادی سبز و Miss قرمز) */}
        {hitMarker && (
          <div className="absolute inset-0 flex items-center justify-center">
            {hitMarker === "headshot" && (
              <span
                aria-hidden="true"
                className="absolute h-8 w-8 rotate-45 rounded-[3px] border-2 border-yellow-300/90 shadow-[0_0_14px_rgba(253,224,71,0.9)]"
              />
            )}
            <span
              className={`absolute rotate-45 ${
                hitMarker === "headshot"
                  ? "h-8 w-[3px] bg-yellow-200 shadow-[0_0_12px_#fde047]"
                  : hitMarker === "hit"
                    ? "h-5 w-0.5 bg-emerald-300 shadow-[0_0_6px_#34d399]"
                    : "h-5 w-0.5 bg-rose-400"
              }`}
            />
            <span
              className={`absolute -rotate-45 ${
                hitMarker === "headshot"
                  ? "h-8 w-[3px] bg-yellow-200 shadow-[0_0_12px_#fde047]"
                  : hitMarker === "hit"
                    ? "h-5 w-0.5 bg-emerald-300 shadow-[0_0_6px_#34d399]"
                    : "h-5 w-0.5 bg-rose-400"
              }`}
            />
            {hitMarker === "headshot" && (
              <span
                aria-hidden="true"
                className="absolute -top-2.5 text-[9px] font-black tracking-widest text-yellow-200 drop-shadow-[0_0_6px_rgba(250,204,21,0.95)]"
              >
                CRIT
              </span>
            )}
          </div>
        )}

        {/* فاز V5-FPS-4.3: نشانگر شلیک شارژشدهٔ اسکوپ (Overcharged Scope در کمبو >= ۵) */}
        {overchargedScope && (
          <div className="absolute -top-6 whitespace-nowrap rounded-md border border-amber-400/60 bg-slate-950/90 px-1.5 py-0.5 text-[9px] font-black text-amber-300">
            ⚡ سپرشکن اسکوپ فعال
          </div>
        )}

        {/* فاز V5-FPS-1.2: نوار شارژ جهش تاکتیکی (Tactical Dash Recharge Bar) زیر رتیکل */}
        <div className="absolute -bottom-5 flex flex-col items-center gap-0.5">
          <div className="h-1 w-10 overflow-hidden rounded-full bg-slate-950/80 ring-1 ring-white/20">
            <div
              className={`h-full transition-all duration-100 ${
                dashReadyRatio >= 0.99 ? "bg-cyan-400" : "bg-amber-400/80"
              }`}
              style={{ width: `${Math.round(Math.max(0, Math.min(1, dashReadyRatio)) * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
});
