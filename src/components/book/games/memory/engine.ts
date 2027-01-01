/**
 * موتور منطق و ثابت‌های بازی «تطبیق حافظه» (Memory Pairs).
 */

import { resolveWordAtlasMedia } from "@/lib/word-atlas/resolver";

export type Phase = "setup" | "playing" | "done";
export type Side = "en" | "fa" | "img";
export type MatchMode = "en-fa" | "en-img";

/** یک کارت بازی — هر واژه دو کارت می‌سازد (یک انگلیسی + یک فارسی یا تصویر) */
export interface CardItem {
  id: number;
  side: Side;
  word: string;
  meaning: string;
  imageUrl?: string;
}

/** شکل رکورد شخصی — بهتر = حرکت کمتر، تساوی → زمان کمتر */
export interface BestRecord {
  moves: number;
  time: number;
}

export const ALL_LESSONS = -1;
export const GAME_KEY = "memory";
export const PAIR_OPTIONS = [4, 6, 8];
export const EASY_PAIR_CAP = 6;
export const HARD_PAIR_MIN = 8;
export const MATCH_LOCK_MS = 400;
export const WRONG_LOCK_MS = 650;
export const GRID_COLS = 4;

const STRICT_VISUAL_MATCH = { allowKeywordFallback: false } as const;

/** فیلتر واژگانی که تصویر مستقیم (دقیق/ریشه) معتبر دارند — بدون Fallback کلیدواژهٔ عبارات */
export function filterVisualVocabPool<T extends { word: string; meaning: string }>(pool: readonly T[]): T[] {
  return pool.filter((item) => Boolean(resolveWordAtlasMedia(item.word, STRICT_VISUAL_MATCH)?.thumbUrl));
}

/** ساخت آرایهٔ کارت‌های بازی بر اساس حالت انتخابی (با Fallback خودکار به متن فارسی در صورت نبود تصویر) */
export function buildMemoryDeck(
  chosen: readonly { word: string; meaning: string }[],
  matchMode: MatchMode,
): CardItem[] {
  const built: CardItem[] = [];
  chosen.forEach((w) => {
    const media = matchMode === "en-img" ? resolveWordAtlasMedia(w.word, STRICT_VISUAL_MATCH) : null;
    built.push({ id: built.length, side: "en", word: w.word, meaning: w.meaning });
    if (matchMode === "en-img" && media?.thumbUrl) {
      built.push({
        id: built.length,
        side: "img",
        word: w.word,
        meaning: w.meaning,
        imageUrl: media.thumbUrl,
      });
    } else {
      built.push({ id: built.length, side: "fa", word: w.word, meaning: w.meaning });
    }
  });
  return built;
}

/** برچسب دسترس‌پذیری و گویا برای هر کارت */
export function describeCardFace(card: CardItem): string {
  if (card.side === "en") return `واژه ${card.word}`;
  if (card.side === "img") return `تصویر (${card.meaning})`;
  return `معنی ${card.meaning}`;
}

/** اعتبارسنجی شمارهٔ درس در برابر دروس کتاب فعال */
export function resolveMemoryLesson(
  lesson: number,
  lessons: readonly (number | { lesson: number })[],
): number {
  if (lesson === ALL_LESSONS) return ALL_LESSONS;
  const nums = lessons.map((item) => (typeof item === "number" ? item : item.lesson));
  if (nums.includes(lesson)) return lesson;
  return nums[0] ?? ALL_LESSONS;
}

/** محاسبهٔ اندیس کارت مقصد در ناوبری جهت‌های صفحه‌کلید */
export function resolveMemoryGridNav(focusIdx: number, total: number, key: string): number {
  const last = total - 1;
  if (key === "ArrowRight" && focusIdx % GRID_COLS < GRID_COLS - 1 && focusIdx < last) return focusIdx + 1;
  if (key === "ArrowLeft" && focusIdx % GRID_COLS > 0) return focusIdx - 1;
  if (key === "ArrowDown") return Math.min(last, focusIdx + GRID_COLS);
  if (key === "ArrowUp") return Math.max(0, focusIdx - GRID_COLS);
  return focusIdx;
}

/** یکتاسازی واژگان بر اساس معنی فارسی برای جلوگیری از جفت‌های تکراری */
export function filterUniqueMeaningVocab<T extends { meaning: string }>(base: readonly T[]): T[] {
  const seen = new Set<string>();
  return base.filter((w) => !seen.has(w.meaning) && Boolean(seen.add(w.meaning)));
}
