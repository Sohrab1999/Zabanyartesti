"use client";

import type { BookId } from "../data/books/types";
import { BOOKS, getBookMeta } from "../data/books/registry";
import {
  GRADED_IDS,
  indexCache,
  inflectionCandidates,
  isGradedBookId,
  loadedIndexCount,
  loadIndex,
  normalize,
  proximityRank,
  UNGRADED_ORDER,
  type CrossBookHit,
  type CrossBookSourceGroup,
} from "./cross-book-vocab-loaders";

export {
  isGradedBookId,
  loadedIndexCount,
  proximityRank,
  type CrossBookHit,
  type CrossBookSourceGroup,
};

export const CROSS_BOOK_MAX_HITS = 6;
export const CROSS_BOOK_GRADED_CAP = 4;
export const CROSS_BOOK_SUPPLEMENTAL_CAP = 2;

function collectHitForBook(norm: string, candidates: string[], id: BookId): CrossBookHit | null {
  const idx = indexCache.get(id);
  const meta = getBookMeta(id);
  if (!idx || !meta) return null;
  const sourceGroup: CrossBookSourceGroup = isGradedBookId(id) ? "graded" : "supplemental";

  for (const c of candidates) {
    if (!c) continue;

    const v = idx.vocab.get(c);
    if (v) {
      const d = idx.dict.get(c);
      return {
        bookId: id, bookTitle: meta.title, emoji: meta.emoji, gradeLabel: meta.gradeLabel,
        lessonLabel: v.lessonLabel, word: v.word, meaning: v.meaning, pos: v.pos,
        phonetic: d?.phonetic, definition: d?.definition, kind: "vocab", view: "vocab", sourceGroup,
      };
    }

    const d = idx.dict.get(c);
    if (d) {
      return {
        bookId: id, bookTitle: meta.title, emoji: meta.emoji, gradeLabel: meta.gradeLabel,
        lessonLabel: idx.lessonLabels.get(d.lesson) ?? null, word: d.word, meaning: "",
        pos: d.pos, phonetic: d.phonetic, definition: d.definition, kind: "dict", view: "dict", sourceGroup,
      };
    }

    const vb = idx.verbByForm.get(c);
    if (vb) {
      const base = normalize(vb.base);
      const bv = base ? idx.vocab.get(base) : undefined;
      if (bv) {
        return {
          bookId: id, bookTitle: meta.title, emoji: meta.emoji, gradeLabel: meta.gradeLabel,
          lessonLabel: bv.lessonLabel, word: bv.word, meaning: bv.meaning, pos: bv.pos,
          kind: "vocab", view: "vocab", sourceGroup,
        };
      }
      const bd = base ? idx.dict.get(base) : undefined;
      if (bd) {
        return {
          bookId: id, bookTitle: meta.title, emoji: meta.emoji, gradeLabel: meta.gradeLabel,
          lessonLabel: idx.lessonLabels.get(bd.lesson) ?? null, word: bd.word, meaning: "",
          pos: bd.pos, phonetic: bd.phonetic, definition: bd.definition, kind: "dict", view: "dict", sourceGroup,
        };
      }
      return {
        bookId: id, bookTitle: meta.title, emoji: meta.emoji, gradeLabel: meta.gradeLabel,
        lessonLabel: null, word: vb.base, meaning: vb.meaning, kind: "verb", view: "verbs", sourceGroup,
      };
    }
  }
  return null;
}

function assembleResult(
  gradedOrderedIds: BookId[],
  suppOrderedIds: BookId[],
  hitByBook: Map<BookId, CrossBookHit>,
  degraded: boolean,
): CrossBookLookupResult {
  const rawGraded = gradedOrderedIds.map((id) => hitByBook.get(id)).filter((h): h is CrossBookHit => Boolean(h));
  const rawSupp = suppOrderedIds.map((id) => hitByBook.get(id)).filter((h): h is CrossBookHit => Boolean(h));
  const suppLimit = rawGraded.length > 0 ? CROSS_BOOK_SUPPLEMENTAL_CAP : CROSS_BOOK_MAX_HITS;
  const supplementalHits = rawSupp.slice(0, suppLimit);
  const gradedLimit = Math.max(CROSS_BOOK_GRADED_CAP, CROSS_BOOK_MAX_HITS - supplementalHits.length);
  const gradedHits = rawGraded.slice(0, gradedLimit);
  const hits = [...gradedHits, ...supplementalHits].slice(0, CROSS_BOOK_MAX_HITS);
  return { hits, gradedHits, supplementalHits, degraded };
}

export async function lookupCrossBook(activeBookId: BookId, rawNorm: string): Promise<CrossBookHit[]> {
  return (await lookupCrossBookWithStatus(activeBookId, rawNorm)).hits;
}

export interface CrossBookLookupResult {
  hits: CrossBookHit[];
  gradedHits: CrossBookHit[];
  supplementalHits: CrossBookHit[];
  degraded: boolean;
}

export async function lookupCrossBookWithStatus(
  activeBookId: BookId,
  rawNorm: string,
  onProgress?: (partial: CrossBookLookupResult) => void,
): Promise<CrossBookLookupResult> {
  const norm = normalize(rawNorm);
  if (!norm || norm.length < 2) {
    return { hits: [], gradedHits: [], supplementalHits: [], degraded: false };
  }

  const candidates = inflectionCandidates(norm);
  const wave1Ids = GRADED_IDS.filter((id) => id !== activeBookId).sort(
    (x, y) => proximityRank(activeBookId, x) - proximityRank(activeBookId, y),
  );
  const wave2Ids = UNGRADED_ORDER.filter((id) => id !== activeBookId);
  const allIds = [...wave1Ids, ...wave2Ids];

  const hitByBook = new Map<BookId, CrossBookHit>();
  let loadedCount = 0;

  // Check already-cached books synchronously so cached hits appear with zero microtask wait.
  const pendingIds: BookId[] = [];
  for (const id of allIds) {
    if (indexCache.has(id)) {
      loadedCount += 1;
      const row = collectHitForBook(norm, candidates, id);
      if (row) hitByBook.set(id, row);
    } else {
      pendingIds.push(id);
    }
  }
  if (onProgress && hitByBook.size > 0) {
    onProgress(assembleResult(wave1Ids, wave2Ids, hitByBook, false));
  }

  await Promise.all(
    pendingIds.map(async (id) => {
      const idx = await loadIndex(id);
      if (!idx) return;
      loadedCount += 1;
      const row = collectHitForBook(norm, candidates, id);
      if (!row) return;
      hitByBook.set(id, row);
      if (onProgress) {
        onProgress(assembleResult(wave1Ids, wave2Ids, hitByBook, false));
      }
    }),
  );

  return assembleResult(wave1Ids, wave2Ids, hitByBook, loadedCount === 0);
}

export function allBookMetas() {
  return BOOKS;
}
