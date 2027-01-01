"use client";

/**
 * hud-health-ammo-panel.tsx — پنل دسکتاپ سپر، نوار سلامت ۱۰بخشی نارنجی و وضعیت خشاب (`FPS HUD`).
 * تفکیک‌شده از `hud-touch-controls.tsx` برای حفظ سقف `<= 200` خط در تمام ماژول‌های `fps`.
 */

import { memo } from "react";
import { RotateCw, ShieldCheck } from "lucide-react";
import { computeHealthSegments } from "./hud-reference-utils";

export interface HudHealthAmmoPanelProps {
  hearts: number;
  maxHearts: number;
  ammo: number;
  magCap: number;
  reloading: boolean;
  onStartReload: () => void;
}

export const HudHealthAmmoPanel = memo(function HudHealthAmmoPanel({
  hearts,
  maxHearts,
  ammo,
  magCap,
  reloading,
  onStartReload,
}: HudHealthAmmoPanelProps) {
  const health = computeHealthSegments(hearts, maxHearts, 10);

  return (
    <div className="pointer-events-none absolute bottom-14 right-3 z-20 hidden items-center gap-2 sm:flex" dir="ltr">
      <div
        role="status"
        aria-live="polite"
        aria-label={`سلامت ${health.pct} درصد، تیر ${ammo} از ${magCap}`}
        className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-slate-500/35 bg-[#0e192d]/88 px-3 py-2 shadow-lg"
      >
        <div className="flex size-9 items-center justify-center rounded-lg border border-cyan-300/75 bg-cyan-400/20 text-[#5ef7ff] shadow-[0_0_16px_rgba(46,242,255,0.45)]">
          <ShieldCheck className="size-5 stroke-[2.4]" />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1">
            {Array.from({ length: 10 }, (_, idx) => (
              <span
                key={idx}
                className={`h-3 w-2 -skew-x-12 rounded-[2px] transition-colors ${
                  idx < health.filled
                    ? health.low
                      ? "bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.65)]"
                      : "bg-[#f26f1d] shadow-[0_0_6px_rgba(242,111,29,0.55)]"
                    : "bg-slate-700/80"
                }`}
              />
            ))}
            <span className="ml-1.5 font-mono text-xs font-black text-white tabular-nums">{health.pct}</span>
          </div>

          <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-slate-300">
            <span className={reloading ? "animate-pulse text-amber-300" : ammo <= Math.max(1, Math.floor(magCap * 0.25)) ? "text-rose-300" : "text-cyan-200"}>
              {reloading ? "RELOADING..." : `AMMO ${ammo}/${magCap}`}
            </span>
            {!reloading && ammo < magCap && (
              <button
                type="button"
                onClick={onStartReload}
                aria-label="تعویض خشاب (کلید R)"
                className="inline-flex items-center gap-1 rounded border border-orange-400/50 bg-[#f26f1d]/20 px-1.5 py-0.5 font-sans text-[10px] font-black text-[#ffb074] transition hover:bg-[#f26f1d]/35"
              >
                <RotateCw className="size-2.5" />
                <span>R</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
