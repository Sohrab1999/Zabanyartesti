import type { VocabEntry } from "@/data/types";
import type { SrsGrade } from "@/lib/srs-engine";
import { srsWeight, type SrsItem } from "@/lib/srs-store";
import { shuffle } from "@/lib/utils";

/**
 * منطق خالص انتخاب نمونهٔ وزن‌دار جلسهٔ تمرین فلاش‌کارت و محاسبهٔ دقیق تاریخچهٔ نمره‌های جلسه.
 */

export const SESSION_SIZE = 12;
export const ALL_LESSONS = -1;

export type GradesByIndex = Record<number, SrsGrade>;

export interface SessionGradeSummary {
  known: number;
  hard: number;
  review: number;
  missedIndices: number[];
}

/** محاسبهٔ دقیق آمار جلسه از روی نمرهٔ آخرین بارِ هر ایندکس (جلوگیری از Double-Grading در بازگشت به کارت قبلی) */
export function summarizeGrades(grades: GradesByIndex): SessionGradeSummary {
  let known = 0;
  let hard = 0;
  let review = 0;
  const missedIndices: number[] = [];

  for (const [idxStr, grade] of Object.entries(grades)) {
    const idx = Number(idxStr);
    if (grade === 2) {
      known++;
    } else if (grade === 1) {
      hard++;
      if (Number.isInteger(idx)) missedIndices.push(idx);
    } else if (grade === 0) {
      review++;
      if (Number.isInteger(idx)) missedIndices.push(idx);
    }
  }
  missedIndices.sort((a, b) => a - b);
  return { known, hard, review, missedIndices };
}

/** استخراج کارت‌های یادنگرفته (0) یا سخت (1) همین دور برای تمرین فوری */
export function extractMissedDeck<T>(deck: readonly T[], grades: GradesByIndex): T[] {
  const { missedIndices } = summarizeGrades(grades);
  return missedIndices.map((i) => deck[i]).filter((item): item is T => item !== undefined);
}

/** واژه زمانی «ضعیف» محسوب می‌شود که هنوز دیده نشده یا در دو جعبهٔ اول SRS است */
export function isWeak(word: string, srs: Record<string, SrsItem>): boolean {
  const item = srs[word];
  return !item || item.box <= 1;
}

/** نمونه‌گیری تصادفی وزن‌دار بدون جایگزینی + برهم‌زدن یکنواخت Fisher–Yates با اندازهٔ دور دلخواه */
export function pickSession(
  pool: VocabEntry[],
  learned: Set<string>,
  srs: Record<string, SrsItem>,
  targetSize: number = SESSION_SIZE,
): VocabEntry[] {
  const limit = Math.max(1, Math.min(targetSize, pool.length));
  const weights = pool.map((w) => {
    let weight = srsWeight(srs[w.word]);
    if (learned.has(w.word)) weight = Math.min(weight, 1);
    return weight;
  });
  const weightedPool: VocabEntry[] = [];
  const used = new Set<number>();
  while (weightedPool.length < limit && used.size < pool.length) {
    const candidates = pool.map((_, i) => i).filter((i) => !used.has(i));
    const totalW = candidates.reduce((s, i) => s + weights[i]!, 0);
    let roll = Math.random() * totalW;
    let chosen = candidates[candidates.length - 1]!;
    for (const i of candidates) {
      roll -= weights[i]!;
      if (roll <= 0) {
        chosen = i;
        break;
      }
    }
    used.add(chosen);
    weightedPool.push(pool[chosen]!);
  }
  return shuffle(weightedPool);
}
