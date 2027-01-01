/**
 * سرویس سبک «پل بین‌پایه‌ای» (`Cross-Grade Vocabulary Bridge` — فاز ۵-۲).
 * تحلیل هم‌پوشانی واژگان کتاب فعال با سایر پایه‌های درسی و کالوکیشن‌ها را در پس‌زمینه (`requestIdleCallback`)
 * و با کش پایدار انجام می‌دهد تا هیچ بلوک محسوسی روی Main Thread ایجاد نشود.
 */

import { useEffect, useSyncExternalStore } from "react";
import { getBookMeta } from "../data/books/registry";
import type { BookId } from "../data/books/types";
import {
  GRADED_IDS,
  loadIndex,
  type BookLightIndex,
} from "./cross-book-vocab-loaders";
import { cleanHeadword } from "./word-clean";
import { normalizeWord } from "./word-morphology";

export interface WordOverlapSummary {
  norm: string;
  bookIds: BookId[];
  prereqCount: number;
  higherCount: number;
  hasCollocation: boolean;
  hasStory: boolean;
  labels: string[];
}

export type BookOverlapMap = Map<string, WordOverlapSummary>;

const GRADE_NUM: Partial<Record<BookId, number>> = {
  "grade-7": 7,
  "grade-8": 8,
  "grade-9": 9,
  "vision-one": 10,
  "grade-11": 11,
  "grade-12": 12,
};

const OVERLAP_TARGETS: BookId[] = [...GRADED_IDS, "collocations"];

/** محاسبهٔ خالص نقشهٔ هم‌پوشانی واژگان با کتاب‌های دیگر (سریع و قابل تست واحد در Node) */
export function computeOverlapFromIndexes(
  activeBookId: BookId,
  words: readonly { word: string }[],
  otherIndexes: ReadonlyMap<BookId, BookLightIndex>,
): BookOverlapMap {
  const activeRank = GRADE_NUM[activeBookId];
  const result: BookOverlapMap = new Map();

  for (const item of words) {
    const norm = normalizeWord(cleanHeadword(item.word) || item.word);
    if (!norm || result.has(norm)) continue;

    const bookIds: BookId[] = [];
    const labels: string[] = [];
    let prereqCount = 0;
    let higherCount = 0;
    let hasCollocation = false;
    let hasStory = false;

    for (const [otherId, idx] of otherIndexes.entries()) {
      if (otherId === activeBookId) continue;
      if (!idx.vocab.has(norm) && !idx.dict.has(norm) && !idx.verbByForm.has(norm)) continue;

      bookIds.push(otherId);
      const meta = getBookMeta(otherId);
      if (meta?.title) labels.push(meta.title);

      if (otherId === "collocations") {
        hasCollocation = true;
      } else if (otherId.startsWith("hill-")) {
        hasStory = true;
      } else {
        const otherRank = GRADE_NUM[otherId];
        if (activeRank !== undefined && otherRank !== undefined) {
          if (otherRank < activeRank) prereqCount += 1;
          else if (otherRank > activeRank) higherCount += 1;
        }
      }
    }

    if (bookIds.length > 0) {
      result.set(norm, { norm, bookIds, prereqCount, higherCount, hasCollocation, hasStory, labels });
    }
  }
  return result;
}

/** بازیابی خلاصهٔ هم‌پوشانی برای یک واژهٔ خاص */
export function getOverlapSummaryForWord(
  overlapMap: BookOverlapMap | null | undefined,
  word: string,
): WordOverlapSummary | undefined {
  if (!overlapMap) return undefined;
  const norm = normalizeWord(cleanHeadword(word) || word);
  return norm ? overlapMap.get(norm) : undefined;
}

const overlapCache = new Map<BookId, BookOverlapMap>();
const inflightOverlap = new Set<BookId>();
let overlapVersion = 0;
const overlapListeners = new Set<() => void>();

function emitOverlap() {
  overlapVersion += 1;
  overlapListeners.forEach((fn) => fn());
}

const subscribeOverlap = (cb: () => void) => {
  overlapListeners.add(cb);
  return () => overlapListeners.delete(cb);
};
const getOverlapVersion = () => overlapVersion;

function runInIdle(fn: () => void): () => void {
  if (typeof window !== "undefined" && typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(() => fn(), { timeout: 1200 });
    return () => window.cancelIdleCallback(id);
  }
  const timer = setTimeout(fn, 80);
  return () => clearTimeout(timer);
}

async function computeAndCacheOverlap(bookId: BookId, words: readonly { word: string }[]) {
  if (overlapCache.has(bookId) || inflightOverlap.has(bookId)) return;
  inflightOverlap.add(bookId);
  try {
    const targets = OVERLAP_TARGETS.filter((id) => id !== bookId);
    const loaded = new Map<BookId, BookLightIndex>();
    for (let i = 0; i < targets.length; i += 2) {
      const batch = targets.slice(i, i + 2);
      const indexes = await Promise.all(batch.map((id) => loadIndex(id)));
      batch.forEach((id, k) => {
        if (indexes[k]) loaded.set(id, indexes[k]);
      });
    }
    const map = computeOverlapFromIndexes(bookId, words, loaded);
    overlapCache.set(bookId, map);
    emitOverlap();
  } finally {
    inflightOverlap.delete(bookId);
  }
}

/** هوک واکنشی و غیرمسدودکننده برای دریافت نقشهٔ هم‌پوشانی واژگان کتاب فعال */
export function useBookOverlapMap(
  bookId: BookId | null | undefined,
  words: readonly { word: string }[],
): { overlapMap: BookOverlapMap | null; ready: boolean } {
  useSyncExternalStore(subscribeOverlap, getOverlapVersion, getOverlapVersion);

  useEffect(() => {
    if (!bookId || words.length === 0 || overlapCache.has(bookId)) return;
    return runInIdle(() => {
      void computeAndCacheOverlap(bookId, words);
    });
  }, [bookId, words]);

  if (!bookId) return { overlapMap: null, ready: false };
  const map = overlapCache.get(bookId) ?? null;
  return { overlapMap: map, ready: map !== null };
}
