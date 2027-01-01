import type { VocabEntry } from "@/data/types";
import type { DifficultyKey } from "../kit/difficulty";

export type Phase = "setup" | "playing" | "done";

/** یک واژهٔ دور — از VocabEntry کتاب فعال ساخته می‌شود */
export interface WordItem {
  word: string;
  meaning: string;
  pos?: string;
  lessonLabel: string;
}

/** شکل رکورد شخصی — بهتر = برد بیشتر */
export interface BestRecord {
  score: number;
}

/** ردیف جزئیات دور — برای Attempt سروری و فهرست باخت‌ها */
export interface DetailRow {
  word: string;
  ok: boolean;
}

export interface GuessEvaluation {
  hit: boolean;
  solved: boolean;
  lost: boolean;
  wrongCount: number;
  livesLeft: number;
}

export const ALL_LESSONS = -1;
export const GAME_KEY = "hangman";
export const WORD_OPTIONS = [3, 5];
export const MAX_WRONG = 6;
export const WIN_LOCK_MS = 1400;
export const LOSS_LOCK_MS = 2200;
export const WORD_RE = /^[A-Za-z]{3,10}$/;
export const KB_ROWS = ["ABCDEFGHI", "JKLMNOPQR", "STUVWXYZ"];
export const BALLOON_TONES = [
  "text-emerald-500",
  "text-amber-500",
  "text-teal-500",
  "text-emerald-500",
  "text-amber-500",
  "text-teal-500",
];
export const POP_MS = 400;

export const BALLOON_POP_CSS = `
@keyframes hangman-pop {
  0% { transform: scale(1); opacity: 1; }
  35% { transform: scale(1.3); opacity: 0.95; }
  100% { transform: scale(1.7); opacity: 0; }
}
@keyframes hangman-flash {
  0%, 100% { opacity: 1; }
  30% { opacity: 0.3; filter: brightness(0.5) saturate(2.5); }
  65% { opacity: 0.9; }
}
.hangman-pop { animation: hangman-pop ${POP_MS}ms ease-out forwards; }
@media (prefers-reduced-motion: reduce) {
  .hangman-pop { animation-name: hangman-flash; }
}
`;

/** واژهٔ پایه — حذف نشانه‌های دستوری داخل پرانتز: "dry (adj.)" → "dry" */
export function baseWord(w: string): string {
  return w.replace(/\s*\([^)]*\)\s*/g, " ").trim();
}

/** کلید SRS واژهٔ دور: رشتهٔ UPPERCASE که recordSRS هنگام برد/باخت می‌نویسد */
export function hangmanKeyOf<T extends { word: string }>(w: T): string {
  return baseWord(w.word).toUpperCase();
}

/** تعداد بادکنک‌های سطح: آسان ۷ / عادی ۶ / سخت ۵ (کف ۳) */
export function maxWrongForLevel(level: DifficultyKey): number {
  return level === "easy" ? MAX_WRONG + 1 : level === "hard" ? Math.max(3, MAX_WRONG - 1) : MAX_WRONG;
}

/** فیلتر طول واژه بر اساس سطح دشواری (سخت ≥ میانگین / آسان ≤ میانگین) */
export function filterCandidatesByLevel(
  eligible: VocabEntry[],
  count: number,
  level: DifficultyKey,
): VocabEntry[] {
  if (eligible.length <= count || level === "normal") return eligible;
  const avg = eligible.reduce((s, w) => s + baseWord(w.word).length, 0) / Math.max(1, eligible.length);
  const byLen =
    level === "hard"
      ? eligible.filter((w) => baseWord(w.word).length >= avg)
      : eligible.filter((w) => baseWord(w.word).length <= avg);
  return byLen.length >= count ? byLen : eligible;
}

/** ارزیابی خالص یک حدس حرف جدید روی واژهٔ فعلی */
export function evaluateLetterGuess(
  word: string,
  nextUsed: string[],
  letter: string,
  maxWrong: number,
): GuessEvaluation {
  const hit = word.includes(letter);
  const solved = hit && word.split("").every((ch) => nextUsed.includes(ch));
  const wrongCount = nextUsed.filter((l) => !word.includes(l)).length;
  const lost = !hit && wrongCount >= maxWrong;
  return {
    hit,
    solved,
    lost,
    wrongCount,
    livesLeft: Math.max(0, maxWrong - wrongCount),
  };
}

export function calcHangmanStars(wins: number, losses: number, total: number): 1 | 2 | 3 {
  return losses === 0 && total > 0 ? 3 : wins > 0 ? 2 : 1;
}

/** محاسبهٔ خالص نسبت کشف حروف و شعاع تاری تصویر راهنما (از ۱۴ پیکسل تا ۰ پیکسل) */
export function calcVisualHintBlurPx(
  word: string,
  usedLetters: readonly string[],
  result: boolean | null,
): { revealRatio: number; blurPx: number } {
  if (result !== null) return { revealRatio: 1, blurPx: 0 };
  const uniqueChars = [...new Set(word.toUpperCase().split("").filter((c) => /^[A-Z]$/.test(c)))];
  if (uniqueChars.length === 0) return { revealRatio: 0, blurPx: 14 };
  const usedSet = new Set(usedLetters.map((u) => u.toUpperCase()));
  const matched = uniqueChars.filter((c) => usedSet.has(c)).length;
  const revealRatio = matched / uniqueChars.length;
  const blurPx = Math.max(0, Math.round((1 - revealRatio) * 14));
  return { revealRatio, blurPx };
}

/** اعتبارسنجی شمارهٔ درس در برابر دروس کتاب فعال */
export function resolveHangmanLesson(
  lesson: number,
  lessons: readonly (number | { lesson: number })[],
): number {
  if (lesson === ALL_LESSONS) return ALL_LESSONS;
  const nums = lessons.map((item) => (typeof item === "number" ? item : item.lesson));
  return nums.includes(lesson) ? lesson : ALL_LESSONS;
}

