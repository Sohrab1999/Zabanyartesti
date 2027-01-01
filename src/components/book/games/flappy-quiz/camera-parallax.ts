/**
 * camera-parallax.ts — سیستم دوربین `Look-Ahead`، هموارسازی نمایی مستقل از نرخ فریم (`1 - exp(-rate*dt)`)،
 * ناحیهٔ مردهٔ عمودی (`Deadzone`)، هوک لرزش (`Trauma Shake`) و پالت‌های پارالاکس آسمان بر اساس کمبو.
 * بر پایهٔ اسکیل `.agents/skills/camera-systems` (`Pattern 2, 3, 5` و `references/follow-and-framing.md`).
 */

import { H } from "./types";

export type SkyBiomeId = "dawn" | "amber" | "aurora";

export interface SkyBiomePalette {
  id: SkyBiomeId;
  labelFa: string;
  skyTop: string;
  skyBottom: string;
  farMountains: string;
  midClouds: string;
  nearHills: string;
  trailColor: string;
}

export interface WingTrailParticle {
  x: number; y: number; vx: number; vy: number; r: number; alpha: number; color: string;
}

export interface FlappyCameraState {
  lookAheadX: number; focusY: number; camOffsetY: number; trauma: number;
  shakeOffsetX: number; shakeOffsetY: number; parallaxScrollX: number;
  trail: WingTrailParticle[]; trailSpawnAccum: number;
}

export const DEADZONE_HALF_Y = 45;
export const MAX_CAM_OFFSET_Y = 12;
export const MAX_LOOK_AHEAD_X = 44;
export const MAX_SHAKE_PX = 9;

const BIOME_PALETTES: Record<SkyBiomeId, SkyBiomePalette> = {
  dawn: {
    id: "dawn", labelFa: "سپیده‌دم زمردی",
    skyTop: "rgba(20, 184, 166, 0.14)", skyBottom: "rgba(16, 185, 129, 0.06)",
    farMountains: "rgba(13, 148, 136, 0.14)", midClouds: "rgba(45, 212, 191, 0.22)",
    nearHills: "rgba(5, 150, 105, 0.18)", trailColor: "#34d399",
  },
  amber: {
    id: "amber", labelFa: "افق طلایی کمبو",
    skyTop: "rgba(245, 158, 11, 0.18)", skyBottom: "rgba(16, 185, 129, 0.08)",
    farMountains: "rgba(217, 119, 6, 0.16)", midClouds: "rgba(251, 191, 36, 0.24)",
    nearHills: "rgba(16, 185, 129, 0.20)", trailColor: "#fbbf24",
  },
  aurora: {
    id: "aurora", labelFa: "شفق قطبی پرشتاب",
    skyTop: "rgba(139, 92, 246, 0.20)", skyBottom: "rgba(6, 182, 212, 0.12)",
    farMountains: "rgba(124, 58, 237, 0.18)", midClouds: "rgba(34, 211, 238, 0.25)",
    nearHills: "rgba(13, 148, 136, 0.22)", trailColor: "#22d3ee",
  },
};

/** ضریب هموارسازی نمایی مستقل از نرخ فریم (`1 - exp(-rate * dt)`) */
export function expSmoothFactor(rate: number, dt: number): number {
  if (dt <= 0 || rate <= 0) return 0;
  return 1 - Math.exp(-rate * dt);
}

/** انتخاب پالت اتمسفر آسمان بر اساس سطح کمبو */
export function getSkyBiomePalette(combo: number): SkyBiomePalette {
  if (combo >= 6) return BIOME_PALETTES.aurora;
  if (combo >= 3) return BIOME_PALETTES.amber;
  return BIOME_PALETTES.dawn;
}

/** ساخت وضعیت اولیهٔ دوربین و پارالاکس در شروع پرواز */
export function createInitialFlappyCamera(): FlappyCameraState {
  return {
    lookAheadX: 0, focusY: H / 2, camOffsetY: 0, trauma: 0,
    shakeOffsetX: 0, shakeOffsetY: 0, parallaxScrollX: 0, trail: [], trailSpawnAccum: 0,
  };
}

/** افزودن ضربهٔ لرزش (`Trauma`) به دوربین در لحظهٔ برخورد یا کمبو */
export function addCameraTrauma(cam: FlappyCameraState, amount: number): FlappyCameraState {
  return { ...cam, trauma: Math.max(0, Math.min(1, cam.trauma + amount)) };
}

/** بروزرسانی فریم‌به‌فریم دوربین `Look-Ahead`، ناحیهٔ مرده، لرزش و ذرات دنبالهٔ بال */
export function updateFlappyCamera(
  cam: FlappyCameraState,
  dt: number,
  birdY: number,
  birdX: number,
  speedX: number,
  baseSpeed: number,
  combo: number,
): FlappyCameraState {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  const speedRatio = Math.max(0, Math.min(1, (speedX - baseSpeed) / Math.max(1, baseSpeed * 0.9)));
  const targetLookAheadX = Math.min(MAX_LOOK_AHEAD_X, speedRatio * 28 + Math.min(combo, 8) * 2);
  const alphaX = expSmoothFactor(6.5, safeDt);
  const lookAheadX = cam.lookAheadX + (targetLookAheadX - cam.lookAheadX) * alphaX;

  const dy = birdY - cam.focusY;
  const overflowY = Math.max(0, Math.abs(dy) - DEADZONE_HALF_Y) * Math.sign(dy);
  const nextFocusY = cam.focusY + overflowY;
  const targetOffsetY = Math.max(-MAX_CAM_OFFSET_Y, Math.min(MAX_CAM_OFFSET_Y, (nextFocusY - H / 2) * -0.15));
  const alphaY = expSmoothFactor(7.5, safeDt);
  const camOffsetY = cam.camOffsetY + (targetOffsetY - cam.camOffsetY) * alphaY;

  const trauma = Math.max(0, cam.trauma - 2.4 * safeDt);
  const shakeMag = trauma * trauma * MAX_SHAKE_PX;
  const phase = (cam.parallaxScrollX + birdY) * 0.45;
  const shakeOffsetX = shakeMag * Math.sin(phase * 1.7);
  const shakeOffsetY = shakeMag * Math.cos(phase * 2.3);

  const palette = getSkyBiomePalette(combo);
  let trailSpawnAccum = cam.trailSpawnAccum + (combo >= 2 ? safeDt : 0);
  const nextTrail: WingTrailParticle[] = [];
  for (const p of cam.trail) {
    const nextAlpha = p.alpha - safeDt * 1.9;
    if (nextAlpha > 0.02) {
      nextTrail.push({ ...p, x: p.x + p.vx * safeDt, y: p.y + p.vy * safeDt, alpha: nextAlpha });
    }
  }
  if (combo >= 2 && trailSpawnAccum >= 0.045) {
    trailSpawnAccum = 0;
    nextTrail.push({
      x: birdX - 10, y: birdY + 2, vx: -speedX * 0.55,
      vy: (Math.sin(cam.parallaxScrollX) - 0.5) * 18,
      r: combo >= 6 ? 4.2 : 3.2, alpha: 0.78, color: palette.trailColor,
    });
  }

  return {
    lookAheadX, focusY: nextFocusY, camOffsetY, trauma, shakeOffsetX, shakeOffsetY,
    parallaxScrollX: cam.parallaxScrollX + speedX * safeDt,
    trail: nextTrail.slice(-18), trailSpawnAccum,
  };
}
