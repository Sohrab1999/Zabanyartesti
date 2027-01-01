"use client";

/**
 * use-fps-dynamic-hud.ts — هوک اختصاصی استیت‌های پرتغییر ۱۵۰ms حرکت و نشانه‌روی (`FPS v13 Phase 1`).
 * جداسازی کامل این ۷ استیت از `FpsGame` باعث می‌شود هنگام حرکت/چرخش دوربین صفر ری‌رندر روی `<Canvas>` رخ دهد.
 */

import { useEffect, useState, type RefObject } from "react";
import { DEFAULT_DASH_COOLDOWN_MS, MOVE_SPEED } from "../constants";
import { BASE_Z } from "../physics";
import { WEAPONS } from "../weapons";
import type { RadarPoint } from "../hud-radar";
import {
  isRadarStateEqual,
  selectNextOffscreenHints,
  type RadarHudState,
} from "../hud-sync-guards";
import type { Phase, SceneBridge } from "../types";

export interface UseFpsDynamicHudParams {
  phase: Phase;
  paused: boolean;
  bridge: RefObject<SceneBridge>;
}

export interface FpsDynamicHudState {
  aimedHud: string | null;
  spreadRatioHud: number;
  dashReadyRatioHud: number;
  slidingHud: boolean;
  teleportFlashHud: number;
  offscreen: SceneBridge["screenHints"];
  radarState: RadarHudState;
}

const INITIAL_RADAR: RadarHudState = {
  px: 0,
  pz: 7,
  yaw: 0,
  points: [],
  jammed: false,
};

export function useFpsDynamicHud({ phase, paused, bridge }: UseFpsDynamicHudParams): FpsDynamicHudState {
  const [aimedHud, setAimedHud] = useState<string | null>(null);
  const [spreadRatioHud, setSpreadRatioHud] = useState(0);
  const [dashReadyRatioHud, setDashReadyRatioHud] = useState(1);
  const [slidingHud, setSlidingHud] = useState(false);
  const [teleportFlashHud, setTeleportFlashHud] = useState(0);
  const [offscreen, setOffscreen] = useState<SceneBridge["screenHints"]>([]);
  const [radarState, setRadarState] = useState<RadarHudState>(INITIAL_RADAR);

  useEffect(() => {
    if (phase !== "play" || paused) return;

    const iv = setInterval(() => {
      const b = bridge.current;
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();

      setAimedHud((prev) => (prev === b.aimedId ? prev : b.aimedId));
      setOffscreen((prev) => selectNextOffscreenHints(prev, b.screenHints));

      const speed = Math.hypot(b.vel.x, b.vel.z);
      const w = WEAPONS[b.weaponId] ?? WEAPONS.rifle;
      const slideMult = b.slideTimer > 0 ? 0.7 : 1.0;
      const nextSpread = b.scoping
        ? 0
        : ((speed / MOVE_SPEED) * (w.spreadMove ?? 1) + (b.jumpY > 0.12 ? 0.55 : 0)) * slideMult;
      const nextSpreadRounded = Math.round(nextSpread * 20) / 20;
      setSpreadRatioHud((prev) => (prev === nextSpreadRounded ? prev : nextSpreadRounded));

      const dashCd = b.dashCooldownMs > 0 ? b.dashCooldownMs : DEFAULT_DASH_COOLDOWN_MS;
      const dashRatio = now >= b.dashCdUntil ? 1 : Math.max(0, 1 - (b.dashCdUntil - now) / dashCd);
      const nextDashRounded = Math.round(dashRatio * 20) / 20;
      setDashReadyRatioHud((prev) => (prev === nextDashRounded ? prev : nextDashRounded));

      const nextSliding = b.slideTimer > 0;
      setSlidingHud((prev) => (prev === nextSliding ? prev : nextSliding));

      const nextTpFlash = Math.round(b.teleportFlash * 50) / 50;
      setTeleportFlashHud((prev) => (prev === nextTpFlash ? prev : nextTpFlash));

      const baseZ = BASE_Z + (1 - b.laneK) * 4.2;
      const pwz = baseZ + b.pos.z;
      const rPoints: RadarPoint[] = [];
      for (const h of b.screenHints) {
        if (h.wx !== undefined && h.wz !== undefined) {
          rPoints.push({ x: h.wx, z: h.wz, kind: h.isGolden ? "golden" : "target" });
        }
      }
      if (b.enemyPhase !== "off") rPoints.push({ x: b.enemyPos.x, z: b.enemyPos.z, kind: "enemy" });
      if (b.cageEta > 0) rPoints.push({ x: b.cagePos.x, z: b.cagePos.z, kind: "cage" });
      if (b.activePickup && now < b.activePickup.until) {
        rPoints.push({ x: b.activePickup.x, z: b.activePickup.z, kind: "pickup" });
      }
      if (b.jammerActive) rPoints.push({ x: b.jammerPos.x, z: b.jammerPos.z, kind: "jammer" });

      const nextRadar: RadarHudState = {
        px: b.pos.x,
        pz: pwz,
        yaw: b.yaw,
        points: rPoints,
        jammed: b.jammerActive,
      };
      setRadarState((prev) => (isRadarStateEqual(prev, nextRadar) ? prev : nextRadar));
    }, 150);

    return () => clearInterval(iv);
  }, [phase, paused, bridge]);

  return {
    aimedHud,
    spreadRatioHud,
    dashReadyRatioHud,
    slidingHud,
    teleportFlashHud,
    offscreen,
    radarState,
  };
}
