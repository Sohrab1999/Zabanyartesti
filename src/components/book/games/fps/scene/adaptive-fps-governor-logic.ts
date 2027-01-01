/**
 * منطق خالص و بدون تخصیص حافظه (Zero-GC) فرماندار تطبیقی تراکم پیکسل (`Auto-DPR Governor` — `V6-OPT-7.1`)
 * و نگهبان توقف خودکار هنگام مخفی شدن تب مرورگر (`Page Visibility Auto-Pause` — `V6-OPT-7.2`).
 */

import type { Quality } from "../constants";
import type { Phase } from "../types";

export const LOW_FPS_DELTA_THRESHOLD = 0.0227; // < ~44 FPS
export const HIGH_FPS_DELTA_THRESHOLD = 0.0175; // > ~57 FPS
export const DOWNGRADE_HOLD_SEC = 1.5;
export const RESTORE_HOLD_SEC = 1.5;
export const MIN_GOVERNED_DPR = 1.0;
export const LOW_QUALITY_MAX_DPR = 1.25;
export const HIGH_QUALITY_MAX_DPR = 1.75;
export const GOVERNOR_EMA_ALPHA = 0.12;
export const MAX_GOVERNOR_DELTA = 0.1;

export interface DprGovernorState {
  emaDelta: number;
  lowFpsDuration: number;
  highFpsDuration: number;
  currentDpr: number;
}

/** محاسبهٔ سقف DPR مجاز بر اساس سطح کیفیت انتخابی و نمایشگر کاربر */
export function resolveTargetDpr(quality: Quality, devicePixelRatio: number): number {
  const safeDpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  const clampedDpr = Math.max(MIN_GOVERNED_DPR, safeDpr);
  const cap = quality === "low" ? LOW_QUALITY_MAX_DPR : HIGH_QUALITY_MAX_DPR;
  return Math.min(clampedDpr, cap);
}

/** ایجاد وضعیت اولیهٔ فرماندار DPR بدون هیچ state ری‌اکتی */
export function createDprGovernorState(quality: Quality, devicePixelRatio: number): DprGovernorState {
  return {
    emaDelta: 1 / 60,
    lowFpsDuration: 0,
    highFpsDuration: 0,
    currentDpr: resolveTargetDpr(quality, devicePixelRatio),
  };
}

/** بازنشانی فرماندار هنگام تغییر کیفیت گرافیکی توسط کاربر و برگرداندن DPR هدف جدید */
export function resetDprGovernorForQuality(
  state: DprGovernorState,
  quality: Quality,
  devicePixelRatio: number,
): number {
  const target = resolveTargetDpr(quality, devicePixelRatio);
  state.emaDelta = 1 / 60;
  state.lowFpsDuration = 0;
  state.highFpsDuration = 0;
  state.currentDpr = target;
  return target;
}

/**
 * گام‌زنی فریم‌به‌فریم فرماندار تطبیقی نرخ فریم (بدون تخصیص شیء جدید):
 * - اگر `emaDelta > 0.0227` (زیر ۴۴ فریم) بیش از ۱.۵ ثانیه ادامه یابد -> برگرداندن `1.0`
 * - اگر `emaDelta < 0.0175` (بالای ۵۷ فریم) به شکل پایدار بماند -> بازگردانی به سقف کیفیت
 * - در غیر این صورت `null` برمی‌گرداند تا `gl.setPixelRatio` بی‌دلیل فراخوانی نشود.
 */
export function stepDprGovernor(
  state: DprGovernorState,
  rawDelta: number,
  quality: Quality,
  devicePixelRatio: number,
): number | null {
  if (!Number.isFinite(rawDelta) || rawDelta <= 0) return null;

  const dt = Math.min(rawDelta, MAX_GOVERNOR_DELTA);
  state.emaDelta += GOVERNOR_EMA_ALPHA * (dt - state.emaDelta);

  if (state.emaDelta > LOW_FPS_DELTA_THRESHOLD) {
    state.lowFpsDuration += dt;
    state.highFpsDuration = 0;
    if (state.lowFpsDuration > DOWNGRADE_HOLD_SEC && state.currentDpr > MIN_GOVERNED_DPR) {
      state.currentDpr = MIN_GOVERNED_DPR;
      state.lowFpsDuration = 0;
      return MIN_GOVERNED_DPR;
    }
    return null;
  }

  if (state.emaDelta < HIGH_FPS_DELTA_THRESHOLD) {
    state.highFpsDuration += dt;
    state.lowFpsDuration = 0;
    const cap = resolveTargetDpr(quality, devicePixelRatio);
    if (state.highFpsDuration >= RESTORE_HOLD_SEC && state.currentDpr < cap) {
      state.currentDpr = cap;
      state.highFpsDuration = 0;
      return cap;
    }
    return null;
  }

  state.lowFpsDuration = 0;
  state.highFpsDuration = 0;
  return null;
}

/** تشخیص اینکه آیا مخفی شدن تب/صفحهٔ دستگاه باید بازی را فوراً متوقف کند (`ADR-004`) */
export function shouldAutoPauseOnVisibilityChange(
  phase: Phase,
  hidden: boolean,
  paused: boolean,
): boolean {
  return phase === "play" && hidden && !paused;
}
