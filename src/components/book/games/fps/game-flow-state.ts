/**
 * game-flow-state.ts — قوانین خالص و قابل‌تست جریان بازی شوتر (`FPS Game Flow UX`)
 * مبتنی بر اصول `threejs-gameplay-systems`, `threejs-game-ui-designer` و `game-ui-ux`:
 * ۱) جلوگیری از جریمهٔ زمانی پیش از قفل نشانه‌روی ماوس یا حین انتخاب کارت ارتقا
 * ۲) حذف هم‌زمانی نوار کلیک پایین در حالت نشانه‌روی سه‌بعدی (رفع ابهام هدف اصلی)
 * ۳) نمایش حداکثر یک اعلان گذرا در هر لحظه (جلوگیری از انباشت بنرها روی مسیر دید)
 */

import type { Mode, Phase } from "./types";

export interface AimReadyGateInput {
  phase: Phase;
  paused: boolean;
  tapMode: boolean;
  isPointerLocked: boolean;
  hasPerkDraft: boolean;
}

/** آیا لایهٔ «کلیک برای قفل نشانه‌روی» باید روی میدان نبرد نمایش داده شود؟ */
export function shouldShowAimReadyOverlay({
  phase,
  paused,
  tapMode,
  isPointerLocked,
  hasPerkDraft,
}: AimReadyGateInput): boolean {
  if (phase !== "play" || paused || tapMode || hasPerkDraft) return false;
  return !isPointerLocked;
}

/** آیا تایمر معکوس سؤال باید تا اتمام تعامل بازیکن (قفل ماوس یا انتخاب ارتقا) متوقف بماند؟ */
export function shouldHoldQuestionTimer(input: AimReadyGateInput): boolean {
  if (input.phase !== "play" || input.paused) return false;
  return input.hasPerkDraft || shouldShowAimReadyOverlay(input);
}

/** آیا دکمه‌های کلیک مستقیم گزینه‌ها در پایین صفحه نمایش داده شوند؟ (فقط در حالت تپ ساده) */
export function shouldShowTapAnswerButtons(tapMode: boolean): boolean {
  return Boolean(tapMode);
}

/** دستورالعمل کوتاه یک‌خطی برای شفاف‌سازی کار اصلی بازیکن در هر حالت بازی */
export function resolveModeActionHint(mode: Mode): string {
  switch (mode) {
    case "word-hunt":
      return "به معادل انگلیسیِ این معنی شلیک کن";
    case "quiz-shot":
      return "به گزینهٔ درست شلیک کن";
    case "listening-hunt":
      return "تلفظ را بشنو و به املای درست شلیک کن";
    case "rapid-fire":
      return "سریع به معادل درست شلیک کن";
    case "sentence-chain":
      return "واژه‌های جمله را به ترتیب ۱ ← ۲ ← ۳ بزن";
    case "synonym-clash":
      return "مترادف (=) یا متضاد (≠) درست را بزن";
    case "spelling-sniper":
      return "بخش‌های املا را از چپ به راست بزن";
    case "dialogue-reflex":
      return "پاسخ درست مکالمه را هدف بگیر";
    default:
      return "هدف درست را بزن";
  }
}

export type TimerUrgencyTone = "calm" | "warn" | "urgent";

/** تعیین وضعیت بصری نوار زمان داخل کارت سؤال */
export function computeUrgencyTone(qLeft: number, qTotal: number): TimerUrgencyTone {
  const safeTotal = Math.max(1, qTotal);
  const ratio = Math.max(0, Math.min(1, qLeft / safeTotal));
  if (qLeft <= 3 || ratio <= 0.25) return "urgent";
  if (qLeft <= 6 || ratio <= 0.5) return "warn";
  return "calm";
}

export interface SingleTransientBanner {
  kind: "wave" | "golden";
  text: string;
}

/** اولویت‌بندی تک‌اسلات اعلان گذرا تا هیچ دو بنری روی مسیر دید انباشته نشوند */
export function resolveSingleTransientBanner(
  waveBanner: string | null,
  goldenToast: string | null,
): SingleTransientBanner | null {
  if (waveBanner) return { kind: "wave", text: waveBanner };
  if (goldenToast) return { kind: "golden", text: goldenToast };
  return null;
}
