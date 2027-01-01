import { Headphones, RotateCcw, Target } from "lucide-react";
import { createElement } from "react";
import { cn, faNum, shuffle } from "@/lib/utils";
import type { TutorialStep } from "../kit/tutorial-overlay";

export type Phase = "setup" | "playing" | "done";

export interface HuntQuestion {
  word: string;
  meaning: string;
  options: string[];
  answer: number;
}

export interface WrongItem {
  word: string;
  meaning: string;
}

export interface BestRecord {
  score: number;
}

export interface ListeningTapOrigin {
  originX: number;
  originY: number;
  targetX?: number;
  targetY?: number;
}

export const ALL_LESSONS = -1;
export const GAME_KEY = "listening-hunt";
export const COUNT_OPTIONS = [5, 10] as const;
export const SPEED_OPTIONS = [
  { value: 0.65, label: "آهسته" },
  { value: 1, label: "عادی" },
] as const;
export const CORRECT_LOCK_MS = 700;
export const WRONG_LOCK_MS = 1400;
export const FREE_PLAYS = 2;

export const KEY_TO_OPTION: Record<string, number> = {
  "1": 0, "2": 1, "3": 2, "4": 3, "5": 4,
  "۱": 0, "۲": 1, "۳": 2, "۴": 3, "۵": 4,
};

export const chipCls = (active: boolean): string =>
  cn(
    "min-h-11 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
    active
      ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
      : "text-muted-foreground hover:bg-muted",
  );

export function huntKeyOf(w: { word: string }): string {
  return w.word;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    icon: createElement(Headphones, { size: 24 }),
    title: "گوش بده",
    text: "واژهٔ انگلیسی خودکار پخش می‌شود ولی هرگز نوشته نمی‌شود — معنی‌اش را فقط با گوش پیدا کن.",
  },
  {
    icon: createElement(Target, { size: 24 }),
    title: "گزینه بزن",
    text: "از میان گزینه‌های معنی فارسی، معنی درست را شکار کن — با کلیدهای ۱ تا ۵ روی کیبورد هم می‌توانی جواب بدهی.",
  },
  {
    icon: createElement(RotateCcw, { size: 24 }),
    title: "پخش دوباره و جریمه",
    text: `هر سؤال ${faNum(FREE_PLAYS)} پخش رایگان دارد (پخش خودکار + یک پخش دوباره)؛ از پخش سوم به بعد هر پخش دوباره امتیاز کم می‌کند (در سطح سخت ${faNum(2)} امتیاز) — با احتیاط گوش کن!`,
  },
];

export function cleanListeningPool<T extends { word: string; meaning: string }>(pool: readonly T[]): T[] {
  const cleaned = pool
    .map((w) => ({ ...w, word: w.word.replace(/\s*\([^)]*\)\s*/g, " ").trim() }))
    .filter((w) => /^[A-Za-z]+$/.test(w.word));
  const seenMeanings = new Set<string>();
  return cleaned.filter((w) => {
    if (seenMeanings.has(w.meaning)) return false;
    seenMeanings.add(w.meaning);
    return true;
  });
}

export function buildHuntDeck<T extends { word: string; meaning: string }>(
  chosen: readonly T[],
  deduped: readonly T[],
  trapCount: number,
): HuntQuestion[] {
  return chosen.map((w) => {
    const traps = shuffle(deduped.filter((d) => d.word !== w.word && d.meaning !== w.meaning))
      .slice(0, trapCount)
      .map((d) => d.meaning);
    const options = shuffle([w.meaning, ...traps]);
    return { word: w.word, meaning: w.meaning, options, answer: options.indexOf(w.meaning) };
  });
}

export function resolveListeningLesson(current: number, lessons: readonly (number | { lesson: number })[]): number {
  if (current === ALL_LESSONS) return ALL_LESSONS;
  const nums = lessons.map((l) => (typeof l === "number" ? l : l.lesson));
  return nums.includes(current) ? current : ALL_LESSONS;
}

