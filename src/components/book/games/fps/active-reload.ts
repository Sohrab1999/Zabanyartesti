"use client";

/**
 * active-reload.ts — مکانیک «تعویض خشاب فعال (`Active Reload`)» و کمک‌نشانه‌گیری هوشمند (`Aim Assist Slowdown`)
 * بر پایهٔ اسکیل‌های `fps-shooter` و `input-systems` (فاز ۳ نقشهٔ راه ارتقای شوتر اول‌شخص واژگان).
 *
 * ماژول منطق خالص (Pure Domain Logic) بدون وابستگی به React، DOM یا Three.js.
 */

/** شروع بازهٔ طلایی تعویض خشاب فعال (۴۲٪ پیشرفت ریلود) */
export const ACTIVE_RELOAD_SWEET_MIN = 0.42;

/** پایان بازهٔ طلایی تعویض خشاب فعال (۶۵٪ پیشرفت ریلود) */
export const ACTIVE_RELOAD_SWEET_MAX = 0.65;

/** ضریب امتیاز جایزهٔ خشاب تقویت‌شده (`Overcharged Mag`: +۲۵٪ امتیاز سؤال بعدی) */
export const OVERCHARGED_SCORE_MULT = 1.25;

/** ضریب کاهش حساسیت چرخش هنگام عبور رتیکل از روی هدف در حالت لمسی/گیم‌پد (۳۵٪ کاهش = ضریب ۰.۶۵) */
export const AIM_ASSIST_SLOWDOWN_FACTOR = 0.65;

export type ActiveReloadOutcome =
  | "sweet-spot"
  | "early-or-late"
  | "already-checked"
  | "not-reloading";

export interface ActiveReloadAttemptInput {
  reloading: boolean;
  alreadyChecked: boolean;
  nowMs: number;
  reloadStartedAtMs: number;
  reloadDurationMs: number;
}

export interface ActiveReloadAttemptResult {
  outcome: ActiveReloadOutcome;
  progress: number;
  instantComplete: boolean;
  overchargedGranted: boolean;
}

/**
 * محاسبهٔ نسبت پیشرفت تعویض خشاب در بازهٔ `[0 .. 1]`.
 */
export function computeReloadProgress(
  nowMs: number,
  reloadStartedAtMs: number,
  reloadDurationMs: number,
): number {
  if (reloadDurationMs <= 0) return 0;
  const elapsed = Math.max(0, nowMs - reloadStartedAtMs);
  return Math.max(0, Math.min(1, elapsed / reloadDurationMs));
}

/**
 * بررسی قرار داشتن پیشرفت فعلی ریلود در پنجرهٔ طلایی `[0.42 .. 0.65]`.
 */
export function isInActiveReloadSweetSpot(progress: number): boolean {
  return progress >= ACTIVE_RELOAD_SWEET_MIN && progress <= ACTIVE_RELOAD_SWEET_MAX;
}

/**
 * ارزیابی فشردن مجدد کلید `R` (یا دکمهٔ ریلود) در حین تعویض خشاب:
 * - در بازهٔ طلایی (`[0.42 .. 0.65]`): تکمیل فوری ریلود + اعطای خشاب تقویت‌شده (`Overcharged Mag`).
 * - خارج از بازه: ادامهٔ عادی ریلود بدون جریمهٔ قفل شدن سلاح (طراحی آموزشی منصفانه).
 */
export function evaluateActiveReloadAttempt(
  input: ActiveReloadAttemptInput,
): ActiveReloadAttemptResult {
  if (!input.reloading || input.reloadDurationMs <= 0) {
    return {
      outcome: "not-reloading",
      progress: 0,
      instantComplete: false,
      overchargedGranted: false,
    };
  }

  const progress = computeReloadProgress(
    input.nowMs,
    input.reloadStartedAtMs,
    input.reloadDurationMs,
  );

  if (input.alreadyChecked) {
    return {
      outcome: "already-checked",
      progress,
      instantComplete: false,
      overchargedGranted: false,
    };
  }

  if (isInActiveReloadSweetSpot(progress)) {
    return {
      outcome: "sweet-spot",
      progress,
      instantComplete: true,
      overchargedGranted: true,
    };
  }

  return {
    outcome: "early-or-late",
    progress,
    instantComplete: false,
    overchargedGranted: false,
  };
}

export interface AimAssistSlowdownInput {
  aimedId: string | null | undefined;
  isTouchOrGamepad: boolean;
}

/**
 * محاسبهٔ ضریب کمک‌نشانه‌گیری (`Aim Assist Friction / Slowdown`) برای ورودی‌های لمسی و گیم‌پد.
 * هنگام عبور رتیکل از روی گوی واژه یا اهداف بحرانی، حساسیت چرخش را ۳۵٪ کاهش می‌دهد (`0.65`).
 */
export function computeAimAssistSlowdown(input: AimAssistSlowdownInput): number {
  if (!input.isTouchOrGamepad || !input.aimedId) {
    return 1.0;
  }
  return AIM_ASSIST_SLOWDOWN_FACTOR;
}
