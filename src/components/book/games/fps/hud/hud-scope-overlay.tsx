"use client";

/**
 * hud-scope-overlay.tsx — لایهٔ اپتیکی اختصاصی هر سلاح در حالت اسکوپ (ADS) (`Phase 5 FPS v7`).
 * - رندر رتیکل اختصاصی هر کلاس سلاح (`Reflex Red-Dot`، `Holo-Sight`، `Shotgun Choke Ring`، `Sniper Mil-Dot`).
 * - نمایش تله‌متری زنده درون لنز: سطح زوم (`1.5× / 2.5× / 4.5×`)، مسافت‌سنج لیزری هدف به متر (`DIST`)،
 *   نوار تمرکز و حبس نفس (`Hold Shift: Stabilize`) و پیش‌نمایش واژهٔ هدف زیر رتیکل.
 */

import { memo, useEffect, useState, type MutableRefObject } from "react";
import { getActiveZoomMagnification, getOpticProfile } from "../optics";
import type { SceneBridge, WeaponId } from "../types";

export interface HudScopeOverlayProps {
  scoping: boolean;
  weaponId: WeaponId;
  aimedId: string | null;
  bridge: MutableRefObject<SceneBridge>;
}

interface ScopeTelemetry {
  zoomMag: number;
  distMeters: number | null;
  staminaPct: number;
  holdingBreath: boolean;
  aimedLabel: string | null;
  aimedSubLabel: string | null;
}

function readTelemetry(b: SceneBridge): ScopeTelemetry {
  const zoomMag = getActiveZoomMagnification(b);
  const distMeters = typeof b.aimedDistanceMeters === "number" ? b.aimedDistanceMeters : null;
  const staminaPct = Math.round(Math.max(0, Math.min(1, b.scopeStamina ?? 1)) * 100);
  const holdingBreath = Boolean(b.holdingBreath);
  let aimedLabel: string | null = null;
  let aimedSubLabel: string | null = null;
  if (b.aimedId) {
    const matched =
      b.golden && b.golden.id === b.aimedId
        ? b.golden
        : b.targets.find((t) => t.id === b.aimedId);
    if (matched) {
      aimedLabel = matched.label;
      aimedSubLabel = matched.subLabel ?? null;
    }
  }
  return { zoomMag, distMeters, staminaPct, holdingBreath, aimedLabel, aimedSubLabel };
}

export const HudScopeOverlay = memo(function HudScopeOverlay({
  scoping,
  weaponId,
  aimedId,
  bridge,
}: HudScopeOverlayProps) {
  const [telemetry, setTelemetry] = useState<ScopeTelemetry>(() => readTelemetry(bridge.current));

  useEffect(() => {
    if (!scoping) return;
    const sync = () => setTelemetry(readTelemetry(bridge.current));
    sync();
    const timer = window.setInterval(sync, 90);
    return () => window.clearInterval(timer);
  }, [scoping, weaponId, aimedId, bridge]);

  if (!scoping) return null;

  const profile = getOpticProfile(weaponId);
  const { zoomMag, distMeters, staminaPct, holdingBreath, aimedLabel, aimedSubLabel } = telemetry;

  return (
    <div
      aria-label={`اپتیک فعال ${profile.nameFa}`}
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden"
    >
      {/* قاب لنز اپتیکی اختصاصی سلاح */}
      <svg
        width={280}
        height={280}
        viewBox="0 0 280 280"
        className="overflow-visible transition-transform duration-150"
      >
        <circle
          cx={140}
          cy={140}
          r={126}
          fill="none"
          stroke={holdingBreath ? "rgba(56,189,248,0.65)" : "rgba(16,185,129,0.42)"}
          strokeWidth={1.6}
          strokeDasharray={profile.reticle === "sniper-mil" ? undefined : "10 6"}
        />

        {profile.reticle === "reflex" && (
          <>
            <path d="M 105 110 L 95 110 L 95 170 L 105 170" fill="none" stroke="#f59e0b" strokeWidth={1.8} />
            <path d="M 175 110 L 185 110 L 185 170 L 175 170" fill="none" stroke="#f59e0b" strokeWidth={1.8} />
            <circle cx={140} cy={140} r={3.2} fill="#ef4444" />
          </>
        )}

        {profile.reticle === "holo" && (
          <>
            <circle cx={140} cy={140} r={34} fill="none" stroke="#22d3ee" strokeWidth={1.6} strokeDasharray="8 4" />
            <line x1={140} y1={98} x2={140} y2={108} stroke="#22d3ee" strokeWidth={1.8} />
            <line x1={140} y1={172} x2={140} y2={182} stroke="#22d3ee" strokeWidth={1.8} />
            <line x1={98} y1={140} x2={108} y2={140} stroke="#22d3ee" strokeWidth={1.8} />
            <line x1={172} y1={140} x2={182} y2={140} stroke="#22d3ee" strokeWidth={1.8} />
            <circle cx={140} cy={140} r={2.4} fill="#22d3ee" />
          </>
        )}

        {profile.reticle === "choke" && (
          <>
            <circle cx={140} cy={140} r={48} fill="none" stroke="#fb923c" strokeWidth={2} strokeDasharray="18 10" />
            <circle cx={140} cy={140} r={16} fill="none" stroke="rgba(251,146,60,0.5)" strokeWidth={1.2} />
          </>
        )}

        {profile.reticle === "sniper-mil" && (
          <>
            <line x1={22} y1={140} x2={258} y2={140} stroke="rgba(52,211,153,0.75)" strokeWidth={1.1} />
            <line x1={140} y1={22} x2={140} y2={258} stroke="rgba(52,211,153,0.75)" strokeWidth={1.1} />
            {[-60, -40, -20, 20, 40, 60].map((offset) => (
              <g key={offset}>
                <circle cx={140 + offset} cy={140} r={1.8} fill="#34d399" />
                <line x1={136} y1={140 + offset} x2={144} y2={140 + offset} stroke="#34d399" strokeWidth={1.2} />
              </g>
            ))}
          </>
        )}
      </svg>

      {/* تله‌متری اپتیکی کنار لنز */}
      <div className="absolute top-[calc(50%+104px)] flex flex-col items-center gap-1.5">
        {aimedLabel && (
          <div className="rounded-xl border border-emerald-400/70 bg-slate-950/95 px-3 py-1 text-center shadow-lg">
            <div className="text-xs font-black text-emerald-200">{aimedLabel}</div>
            {aimedSubLabel && <div className="text-[10px] font-bold text-slate-300">{aimedSubLabel}</div>}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-950/90 px-3 py-1 font-mono text-[10px] font-extrabold text-slate-200 shadow-md">
          <span className="text-emerald-300">ZOOM {zoomMag.toFixed(1)}× (Z/Scroll)</span>
          <span className="text-slate-600">|</span>
          <span className="text-cyan-300">
            DIST {distMeters !== null ? `${distMeters.toFixed(1)}m` : "---"}
          </span>
          <span className="text-slate-600">|</span>
          <span className={holdingBreath ? "text-sky-300" : "text-amber-200"}>
            {holdingBreath ? `🫁 تثبیت فعال (${staminaPct}%)` : `Shift: حبس نفس (${staminaPct}%)`}
          </span>
        </div>
      </div>
    </div>
  );
});
