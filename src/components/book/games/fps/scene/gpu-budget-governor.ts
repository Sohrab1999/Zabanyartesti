/**
 * gpu-budget-governor.ts — فرماندار چندمرحله‌ای بودجهٔ GPU بدون تخصیص حافظه (`FPS v13 Phase 2`)
 * اگر میانگین فریم زیر ۵۰ FPS (`emaDelta > 0.020`) بیفتد، به‌صورت مرحله‌ای:
 *   Tier 1: کاهش `dpr` به `1.0` (یا `0.85` در کیفیت پایین)
 *   Tier 2: خاموش کردن `shadowMap` پویا برای حفظ نرخ فریم
 *   Tier 3: کاهش تراکم دکورها (`decorDensity = 0.5`)
 * و پس از پایداری بالای ۵۷ FPS به‌تدریج پله‌به‌پله بازیابی می‌کند.
 */

import type { Quality } from "../constants";

export type GpuBudgetTier = 0 | 1 | 2 | 3;

export const V13_LOW_MAX_DPR = 1.0;
export const V13_HIGH_MAX_DPR = 1.5;
export const V13_MIN_DPR_HIGH = 1.0;
export const V13_MIN_DPR_LOW = 0.85;
export const V13_LOW_FPS_DELTA = 1 / 50; // 0.020s (< 50 FPS)
export const V13_HIGH_FPS_DELTA = 1 / 57; // ~0.01754s (> 57 FPS)
export const V13_DOWNGRADE_HOLD_SEC = 1.2;
export const V13_RESTORE_HOLD_SEC = 2.4;
export const V13_EMA_ALPHA = 0.14;
export const V13_MAX_STEP_DELTA = 0.1;

export interface GpuBudgetOutput {
  tier: GpuBudgetTier;
  dpr: number;
  shadowsEnabled: boolean;
  decorDensity: number;
  postFxEnabled: boolean;
  aoEnabled: boolean;
}

export interface GpuBudgetState {
  emaDelta: number;
  lowHoldSec: number;
  highHoldSec: number;
  tier: GpuBudgetTier;
  current: GpuBudgetOutput;
}

/** سقف DPR نسل ۱۳ (`1.0` در حالت کم و `1.5` در حالت بالا) */
export function resolveV13TargetDpr(quality: Quality, devicePixelRatio: number): number {
  const safeDpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  const cap = quality === "low" ? V13_LOW_MAX_DPR : V13_HIGH_MAX_DPR;
  return Math.min(Math.max(1.0, safeDpr), cap);
}

/** محاسبهٔ خروجی قطعی هر پلهٔ فرماندار بودجهٔ GPU (هماهنگ با `isSoftwareGl` در `FPS v14 Phase 0`) */
export function computeBudgetForTier(
  tier: GpuBudgetTier,
  quality: Quality,
  devicePixelRatio: number,
  out?: GpuBudgetOutput,
  isSoftwareGl = false,
): GpuBudgetOutput {
  const fullDpr = resolveV13TargetDpr(quality, devicePixelRatio);
  const reducedDpr = quality === "low" ? V13_MIN_DPR_LOW : Math.min(fullDpr, V13_MIN_DPR_HIGH);
  const dpr = tier === 0 ? fullDpr : reducedDpr;
  const gpuHigh = quality === "high" && !isSoftwareGl;
  const shadowsEnabled = gpuHigh && tier < 2;
  const decorDensity = tier >= 3 ? 0.5 : 1.0;
  const postFxEnabled = gpuHigh && tier < 2;
  const aoEnabled = gpuHigh && tier === 0;

  if (out) {
    out.tier = tier;
    out.dpr = dpr;
    out.shadowsEnabled = shadowsEnabled;
    out.decorDensity = decorDensity;
    out.postFxEnabled = postFxEnabled;
    out.aoEnabled = aoEnabled;
    return out;
  }
  return { tier, dpr, shadowsEnabled, decorDensity, postFxEnabled, aoEnabled };
}

export function createGpuBudgetState(
  quality: Quality,
  devicePixelRatio: number,
  isSoftwareGl = false,
): GpuBudgetState {
  return {
    emaDelta: 1 / 60,
    lowHoldSec: 0,
    highHoldSec: 0,
    tier: 0,
    current: computeBudgetForTier(0, quality, devicePixelRatio, undefined, isSoftwareGl),
  };
}

export function resetGpuBudgetForQuality(
  state: GpuBudgetState,
  quality: Quality,
  devicePixelRatio: number,
  isSoftwareGl = false,
): GpuBudgetOutput {
  state.emaDelta = 1 / 60;
  state.lowHoldSec = 0;
  state.highHoldSec = 0;
  state.tier = 0;
  return computeBudgetForTier(0, quality, devicePixelRatio, state.current, isSoftwareGl);
}

/**
 * گام‌زنی فریم‌به‌فریم (Zero-GC): تنها هنگام تغییر پله (`tier`) مرجع `state.current` را برمی‌گرداند.
 * اگر پله تغییر نکرده باشد `null` برمی‌گرداند تا هیچ فراخوانی اضافه به `gl.setPixelRatio` یا `shadowMap` انجام نشود.
 */
export function stepGpuBudgetGovernor(
  state: GpuBudgetState,
  rawDelta: number,
  quality: Quality,
  devicePixelRatio: number,
  isSoftwareGl = false,
): GpuBudgetOutput | null {
  if (!Number.isFinite(rawDelta) || rawDelta <= 0) return null;

  const dt = Math.min(rawDelta, V13_MAX_STEP_DELTA);
  state.emaDelta += V13_EMA_ALPHA * (dt - state.emaDelta);

  if (state.emaDelta > V13_LOW_FPS_DELTA) {
    state.lowHoldSec += dt;
    state.highHoldSec = 0;
    if (state.lowHoldSec >= V13_DOWNGRADE_HOLD_SEC && state.tier < 3) {
      state.tier = (state.tier + 1) as GpuBudgetTier;
      state.lowHoldSec = 0;
      return computeBudgetForTier(state.tier, quality, devicePixelRatio, state.current, isSoftwareGl);
    }
    return null;
  }

  if (state.emaDelta < V13_HIGH_FPS_DELTA) {
    state.highHoldSec += dt;
    state.lowHoldSec = 0;
    if (state.highHoldSec >= V13_RESTORE_HOLD_SEC && state.tier > 0) {
      state.tier = (state.tier - 1) as GpuBudgetTier;
      state.highHoldSec = 0;
      return computeBudgetForTier(state.tier, quality, devicePixelRatio, state.current, isSoftwareGl);
    }
    return null;
  }

  state.lowHoldSec = 0;
  state.highHoldSec = 0;
  return null;
}
