/**
 * موتور منطق و ثابت‌های بازی «حروف جابه‌جا» (Word Scramble).
 */

export type Phase = "setup" | "playing" | "done";

/** کلید بازی — الگوی مشترک همهٔ بازی‌ها */
export const GAME_KEY = "scramble";

/** حرف با شناسه یکتا — حروف تکراری مستقل مدیریت می‌شوند */
export interface Tile {
  id: number;
  letter: string;
}

/** شکل رکورد شخصی این بازی — سریع‌ترین اجرا (ثانیه) */
export interface BestRec {
  time: number;
}

/** ردیف جزئیات دور — برای Attempt سروری و مرور خطاهای صفحهٔ نتیجه */
export interface DetailRow {
  word: string;
  ok: boolean;
}

export const ALL_LESSONS = -1;
export const ROUND_OPTIONS = [5, 8, 12];

/** فقط واژه‌های تک‌کلمه‌ای لاتینِ ۳ تا ۱۲ حرفی وارد بازی می‌شوند */
export const WORD_RE = /^[A-Za-z]{3,12}$/;

/** امتیاز هر واژهٔ حل‌شده و هزینهٔ هر بار راهنما */
export const SOLVE_POINTS = 100;
export const HINT_COST = 30;

/** واژهٔ پایه — حذف نشانه‌های دستوری داخل پرانتز: "dry (adj.)" → "dry" */
export function baseWord(w: string): string {
  return w.replace(/\s*\([^)]*\)\s*/g, " ").trim();
}

/** اعتبارسنجی شمارهٔ درس انتخابی در برابر دروس کتاب فعال */
export function resolveScrambleLesson(
  current: number,
  lessons: readonly (number | { lesson: number })[],
): number {
  if (current === ALL_LESSONS) return ALL_LESSONS;
  const nums = lessons.map((l) => (typeof l === "number" ? l : l.lesson));
  return nums.includes(current) ? current : ALL_LESSONS;
}


