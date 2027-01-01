/**
 * موتور منطق خالص «تست برقی» (`speed-quiz/engine.ts` — فاز ۳-۱).
 * شامل شمارندهٔ `Overdrive / Fever Mode`، پاداش زمانی `+2s` در هر ۵ پاسخ صحیح متوالی،
 * محاسبهٔ ضریب امتیاز، گام صوتی کمبو و استخراج سرواژهٔ انگلیسی برای تصویر واژه.
 */

import type { QuizQuestionSeed } from "@/data/types";
import { calcComboPitchMultiplier } from "../kit/sound-recipes";
import type { RoundMode } from "./types";

/** حدنصاب استریک برای ورود به حالت Overdrive / Fever Mode */
export const OVERDRIVE_STREAK_THRESHOLD = 5;

/** پاداش زمانی (ثانیه) به ازای هر ۵ پاسخ صحیح پیاپی در حالت تایم‌دار */
export const OVERDRIVE_BONUS_SECS = 2;

/** سقف اضافه شدن زمان تشویقی نسبت به زمان کل دور */
export const MAX_BONUS_OVERFLOW_SECS = 15;

export interface SpeedQuizGainResult {
  points: number;
  multiplier: number;
  overdrive: boolean;
  bonusSecs: number;
  pitchMultiplier: number;
}

/** آیا بازیکن در حالت Overdrive (`combo >= 5`) قرار دارد؟ */
export function isOverdriveActive(combo: number): boolean {
  return combo >= OVERDRIVE_STREAK_THRESHOLD;
}

/** درصد پر شدن نوار شارژ Overdrive (`0..100`) */
export function calcOverdriveProgressPct(combo: number): number {
  if (combo <= 0) return 0;
  if (combo >= OVERDRIVE_STREAK_THRESHOLD) return 100;
  return Math.round((combo / OVERDRIVE_STREAK_THRESHOLD) * 100);
}

/** محاسبهٔ ضریب امتیاز استاندارد تست برقی بر اساس کمبو (`1 | 2 | 3`) */
export function calcComboMultiplier(combo: number): number {
  if (combo >= 5) return 3;
  if (combo >= 2) return 2;
  return 1;
}

/**
 * محاسبهٔ پاداش زمانی تشویقی (`+2s`) در حالت تایم‌دار:
 * به ازای هر مضرب ۵ از پاسخ‌های صحیح متوالی (`5, 10, 15, ...`)، ۲ ثانیه زمان جایزه می‌دهد.
 */
export function calcOverdriveBonusSeconds(
  nextCombo: number,
  mode: RoundMode = "timed",
): number {
  if (mode !== "timed" || nextCombo < OVERDRIVE_STREAK_THRESHOLD) return 0;
  return nextCombo % OVERDRIVE_STREAK_THRESHOLD === 0 ? OVERDRIVE_BONUS_SECS : 0;
}

/** اعمال زمان تشویقی روی زمان باقی‌مانده با سقف ایمن */
export function applyTimeBonus(
  currentTimeLeft: number,
  bonusSecs: number,
  totalSecs: number,
): number {
  if (bonusSecs <= 0) return Math.max(0, currentTimeLeft);
  const cap = Math.max(totalSecs, 1) + MAX_BONUS_OVERFLOW_SECS;
  return Math.min(cap, Math.max(0, currentTimeLeft) + bonusSecs);
}

/** محاسبهٔ یکپارچهٔ دستاورد پاسخ صحیح (امتیاز، ضریب، Overdrive، پاداش زمانی و گام صدا) */
export function calcSpeedQuizGain(
  nextCombo: number,
  mode: RoundMode = "timed",
  basePoints = 10,
): SpeedQuizGainResult {
  const multiplier = calcComboMultiplier(nextCombo);
  const overdrive = isOverdriveActive(nextCombo);
  const bonusSecs = calcOverdriveBonusSeconds(nextCombo, mode);
  const pitchMultiplier = calcComboPitchMultiplier(nextCombo);
  return {
    points: basePoints * multiplier,
    multiplier,
    overdrive,
    bonusSecs,
    pitchMultiplier,
  };
}

/**
 * استخراج واژهٔ انگلیسی هدف از سؤال واژگانی جهت نمایش سرنخ تصویری (`VocabIllustration`).
 * در سؤالات گرامر `null` برمی‌گرداند.
 */
export function extractVocabHeadword(
  q: QuizQuestionSeed,
  aiWord?: string,
): string | null {
  if (q.category !== "vocabulary") return null;
  if (aiWord && aiWord.trim().length > 0) {
    return aiWord.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  }
  const ansOpt = q.options[q.answer]?.trim() ?? "";
  if (/^[a-zA-Z][a-zA-Z\s'-]*$/.test(ansOpt)) {
    return ansOpt.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  }
  const quoted = q.text.match(/["'«“]([a-zA-Z][a-zA-Z\s'-]{1,30})["'»”]/);
  if (quoted?.[1]) return quoted[1].trim();
  return null;
}
