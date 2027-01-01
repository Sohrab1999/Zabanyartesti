import type { DifficultyKey } from "../kit/difficulty";

export type Phase = "setup" | "playing" | "done";

/** شکل رکورد شخصی — بهتر = زمان کمتر (فقط بدون راهنما) */
export interface BestRecord {
  time: number;
}

/** ترجیح طول واژگان در انتخاب استخر بر اساس سطح دشواری (ARCH-004) */
export type WordLengthPreference = "short" | "balanced" | "long";

/** قواعد واقعی هر سطح دشواری در جدول متقاطع (TASK-009) */
export interface CrosswordDifficultyRules {
  showIllustration: boolean;
  maxHints: number | null;
  lengthPreference: WordLengthPreference;
  summaryFa: string;
}

export const DIFFICULTY_RULES: Record<DifficultyKey, CrosswordDifficultyRules> = {
  easy: {
    showIllustration: true,
    maxHints: null,
    lengthPreference: "short",
    summaryFa: "تصویر کمکی فعال · راهنمای نامحدود · اولویت واژگان کوتاه‌تر",
  },
  normal: {
    showIllustration: true,
    maxHints: 3,
    lengthPreference: "balanced",
    summaryFa: "تصویر کمکی فعال · سقف ۳ راهنما · ترکیب متعادل واژگان",
  },
  hard: {
    showIllustration: false,
    maxHints: 1,
    lengthPreference: "long",
    summaryFa: "بدون تصویر کمکی · سقف ۱ راهنما · اولویت واژگان بلندتر",
  },
};

export function getDifficultyRules(level: DifficultyKey): CrosswordDifficultyRules {
  return DIFFICULTY_RULES[level] ?? DIFFICULTY_RULES.normal;
}

export const ALL_LESSONS = -1;
export const GAME_KEY = "crossword";
export const COUNT_OPTIONS = [6, 8, 10];
/** طول انیمیشن لرزش حروف غلط تا پاک‌شدن (ms) */
export const SHAKE_MS = 650;
/** طول انیمیشن موج نورانی (Cascade Glow) واژهٔ حل‌شده (ms) */
export const POP_MS = 850;
/** مکث لغوپذیر پیش از رفتن به فاز done تا موج نورانی واژهٔ آخر دیده شود (ms) */
export const FINISH_MS = 900;

/** ردیف‌های کیبورد QWERTY روی صفحه */
export const KB_ROWS: string[][] = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

/** نرمال‌سازی واژه برای جدول متقاطع (حذف توضیحات داخل پرانتز + فقط ۳ تا ۹ حرف لاتین) */
export function cleanCrosswordWord(raw: string): string | null {
  const base = raw.replace(/\s*\([^)]*\)\s*/g, " ").trim().toUpperCase();
  return /^[A-Z]{3,9}$/.test(base) ? base : null;
}

/** اعتبارسنجی شمارهٔ درس در برابر دروس کتاب فعال */
export function resolveCrosswordLesson(
  lesson: number,
  lessons: readonly (number | { lesson: number })[],
): number {
  if (lesson === ALL_LESSONS) return ALL_LESSONS;
  const nums = lessons.map((item) => (typeof item === "number" ? item : item.lesson));
  return nums.includes(lesson) ? lesson : ALL_LESSONS;
}
