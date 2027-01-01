/**
 * ریاضیات خالص مدل تروما (`shake = trauma^2`)، تولیدکنندهٔ موج سینوسی غیرهم‌مضرب،
 * منحنی‌های Easing (`EaseOutBack`، `EaseOutElastic`، `EaseOutCubic`) و حفظ حجم Squash & Stretch.
 */

import { ShakeConfig, ShakeSample, SquashSample } from "./types";

export const DEFAULT_SHAKE_CONFIG: ShakeConfig = {
  maxOffsetX: 12,
  maxOffsetY: 8,
  maxRollRad: 0.07,
  decayPerSec: 1.35,
};

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/** افزودن تروما با سقف ۱.۰ — ضربه‌ها با هم جمع می‌شوند */
export function addTrauma(current: number, delta: number): number {
  if (!Number.isFinite(delta) || delta <= 0) return clamp01(current);
  return clamp01(current + delta);
}

/** کاهش خطی تروما در هر فریم بر حسب ثانیه (`dtSec`) */
export function stepTraumaDecay(
  current: number,
  dtSec: number,
  decayPerSec: number = DEFAULT_SHAKE_CONFIG.decayPerSec,
): number {
  if (current <= 0 || !Number.isFinite(dtSec) || dtSec <= 0) {
    return Math.max(0, current);
  }
  return Math.max(0, current - Math.max(0.01, decayPerSec) * dtSec);
}

/**
 * تولیدکنندهٔ شبه-نویز پیوسته با ترکیب دو سینوس غیرهم‌مضرب (بدون Math.random در هر فریم).
 * خروجی همیشه در بازهٔ `[-1, 1]` و کاملاً مشتق‌پذیر و نرم است.
 */
export function sampleSmoothWave(timeSec: number, seed: number): number {
  return (
    0.6 * Math.sin(timeSec * 11.0 + seed) +
    0.4 * Math.sin(timeSec * 23.0 + seed * 2.0)
  );
}

/**
 * محاسبهٔ آفست لرزش دوربین/صفحه بر پایهٔ `shake = trauma^2` و ضریب دسترس‌پذیری.
 */
export function sampleTraumaShake(
  trauma: number,
  timeSec: number,
  config: ShakeConfig = DEFAULT_SHAKE_CONFIG,
  shakeScale: number = 1,
): ShakeSample {
  const clamped = clamp01(trauma);
  const effectiveScale = clamp01(shakeScale);
  const shake = clamped * clamped * effectiveScale;
  if (shake <= 0.0001) {
    return { trauma: clamped, shake: 0, offsetX: 0, offsetY: 0, rollRad: 0 };
  }
  const t = timeSec * 2.4;
  return {
    trauma: clamped,
    shake,
    offsetX: config.maxOffsetX * shake * sampleSmoothWave(t, 1.7),
    offsetY: config.maxOffsetY * shake * sampleSmoothWave(t, 4.3),
    rollRad: config.maxRollRad * shake * sampleSmoothWave(t, 7.1),
  };
}

/** منحنی استاندارد EaseOutBack — حدود ۱۰٪ از ۱ عبور کرده و نرم به ۱ می‌نشیند */
export function easeOutBack(progress01: number): number {
  const k = clamp01(progress01);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const m = k - 1;
  return 1 + c3 * m * m * m + c1 * m * m;
}

/** منحنی EaseOutCubic برای فرود و کاهش سرعت نرم */
export function easeOutCubic(progress01: number): number {
  const k = clamp01(progress01);
  const inv = 1 - k;
  return 1 - inv * inv * inv;
}

/** منحنی EaseOutElastic ملایم برای پاپ‌های فانتزی */
export function easeOutElastic(progress01: number): number {
  const k = clamp01(progress01);
  if (k === 0 || k === 1) return k;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * c4) + 1;
}

/**
 * درونیابی بدون سقف (Unclamped Lerp) برای حفظ Overshoot در EaseOutBack.
 */
export function lerpUnclamped(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

/**
 * محاسبهٔ مقیاس `(scaleX, scaleY)` با حفظ مساحت تقریبی در طول انیمیشن Squash & Stretch.
 */
export function computeSquashScale(
  progress01: number,
  initialScaleX: number = 1.24,
  initialScaleY: number = 0.81,
): SquashSample {
  if (progress01 >= 1) return { scaleX: 1, scaleY: 1 };
  const eased = easeOutBack(clamp01(progress01));
  return {
    scaleX: lerpUnclamped(initialScaleX, 1, eased),
    scaleY: lerpUnclamped(initialScaleY, 1, eased),
  };
}

/** هموارسازی مستقل از نرخ فریم برای دوربین (`1 - exp(-rate * dt)`) */
export function expDecayFactor(rate: number, dtSec: number): number {
  if (dtSec <= 0 || rate <= 0) return 0;
  return 1 - Math.exp(-rate * dtSec);
}
