"use client";

/**
 * damage-vignette.tsx — هالهٔ جهت‌دار آسیب و جان کم (`HP < 30%`) با هزینهٔ ناچیز (`FPS v15 Phase 4`).
 * فقط از `radial-gradient` + `opacity` / `transform` استفاده می‌کند (صفر فیلتر تارکنندهٔ پس‌زمینه).
 */

import { memo } from "react";

export interface DamageVignetteState {
  lowHp: boolean;
  lowHpOpacity: number;
  hitFlashOpacity: number;
}

/** محاسبهٔ خالص شدت ویگنت بر اساس جان باقی‌مانده و آسیب تازه */
export function resolveVignetteState(
  hearts: number,
  maxHearts: number,
  recentDamageActive: boolean,
): DamageVignetteState {
  const safeMax = Math.max(1, maxHearts);
  const ratio = Math.max(0, Math.min(1, hearts / safeMax));
  const lowHp = ratio > 0 && ratio <= 0.34;
  const lowHpOpacity = lowHp ? Number((0.42 + (0.34 - ratio) * 0.9).toFixed(2)) : 0;
  const hitFlashOpacity = recentDamageActive ? 0.68 : 0;
  return { lowHp, lowHpOpacity, hitFlashOpacity };
}

export interface DamageVignetteProps {
  hearts: number;
  maxHearts: number;
  recentDamageActive: boolean;
}

export const DamageVignette = memo(function DamageVignette({
  hearts,
  maxHearts,
  recentDamageActive,
}: DamageVignetteProps) {
  const state = resolveVignetteState(hearts, maxHearts, recentDamageActive);
  if (!state.lowHp && state.hitFlashOpacity <= 0) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {state.lowHp && (
        <div
          className="absolute inset-0 animate-pulse transition-opacity duration-200"
          style={{
            opacity: state.lowHpOpacity,
            background:
              "radial-gradient(circle at center, transparent 48%, rgba(185, 28, 28, 0.42) 78%, rgba(127, 29, 29, 0.72) 100%)",
          }}
        />
      )}
      {state.hitFlashOpacity > 0 && (
        <div
          className="absolute inset-0 transition-opacity duration-150"
          style={{
            opacity: state.hitFlashOpacity,
            transform: "scale(1.02)",
            background:
              "radial-gradient(circle at center, transparent 40%, rgba(239, 68, 68, 0.48) 72%, rgba(220, 38, 38, 0.85) 100%)",
          }}
        />
      )}
    </div>
  );
});
