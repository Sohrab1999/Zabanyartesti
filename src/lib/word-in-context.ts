"use client";

import type { BookId } from "../data/books/types";
import { isGradedBookId, proximityRank } from "./cross-book-vocab";
import {
  buildFormSet,
  firstSpan,
  hasValidFa,
  normalize,
  phraseSpan,
  WORD_CONTEXT_MAX_RESULTS,
  type ContextRefKind,
  type ContextSentence,
  type ContextSourceInfo,
  type SentenceIndex,
  type TranslationLevel,
  type WordContextResult,
} from "./word-in-context-text";
import {
  loadedSentenceIndexCount,
  loadSentenceIndex,
  SENTENCE_LOADERS,
} from "./word-in-context-loaders";

export {
  hasValidFa,
  loadedSentenceIndexCount,
  SENTENCE_LOADERS,
  WORD_CONTEXT_MAX_RESULTS,
  type ContextRefKind,
  type ContextSentence,
  type ContextSourceInfo,
  type TranslationLevel,
  type WordContextResult,
};

const KIND_RANK: Record<ContextRefKind, number> = {
  conversation: 0,
  grammar: 1,
  reading: 2,
  quote: 3,
};

function searchIndex(idx: SentenceIndex, norm: string): ContextSentence[] {
  const words = norm.split(/\s+/).filter((w) => w.length > 0).slice(0, 4);
  const sets = words.map((w) => buildFormSet(w, idx.verbReverse, idx.verbForward));

  const candidateIdx = new Set<number>();
  for (const t of sets[0]) {
    const list = idx.byToken.get(t);
    if (list) for (const i of list) candidateIdx.add(i);
  }

  const seen = new Set<string>();
  const hits: ContextSentence[] = [];
  for (const i of candidateIdx) {
    const stored = idx.sentences[i];
    const span =
      words.length === 1
        ? firstSpan(stored.tokens, sets[0])
        : phraseSpan(stored.tokens, stored.sentence.en, sets);
    if (!span) continue;
    const key = `${stored.sentence.refKind}::${stored.sentence.refId}::${stored.sentence.sentIdx}`;
    if (seen.has(key)) continue;
    seen.add(key);
    hits.push({ ...stored.sentence, spanStart: span.start, spanEnd: span.end });
  }

  hits.sort((a, b) => {
    const k = KIND_RANK[a.refKind] - KIND_RANK[b.refKind];
    if (k !== 0) return k;
    if (a.refId !== b.refId) return a.refId < b.refId ? -1 : 1;
    return a.sentIdx - b.sentIdx;
  });
  return hits;
}

export async function lookupSentencesInActiveBook(
  bookId: BookId,
  rawNorm: string,
): Promise<WordContextResult> {
  const norm = normalize(rawNorm);
  if (!norm || norm.length < 2) return { sentences: [], degraded: false };
  const idx = await loadSentenceIndex(bookId);
  if (!idx) return { sentences: [], degraded: true };
  return { sentences: searchIndex(idx, norm).slice(0, WORD_CONTEXT_MAX_RESULTS), degraded: false };
}

const GRADE_ANCHOR: BookId = "collocations";
function gradeAsc(book: BookId): number {
  return proximityRank(GRADE_ANCHOR, book);
}

const ALL_SENTENCE_BOOKS: BookId[] = Object.keys(SENTENCE_LOADERS) as BookId[];

export function gradedWave2Order(activeBookId: BookId): BookId[] {
  return ALL_SENTENCE_BOOKS.filter((id) => id !== activeBookId).sort((a, b) => {
    const aGraded = isGradedBookId(a) ? 0 : 1;
    const bGraded = isGradedBookId(b) ? 0 : 1;
    if (aGraded !== bGraded) return aGraded - bGraded;
    const d = proximityRank(activeBookId, a) - proximityRank(activeBookId, b);
    if (d !== 0) return d;
    return gradeAsc(a) - gradeAsc(b);
  });
}

export const WAVE2_BATCH_SIZE = 3;

export interface WordContextLookupOptions {
  includeWave2?: boolean;
  batchSize?: number;
  limit?: number;
}

export async function lookupSentencesWithStatus(
  activeBookId: BookId,
  rawNorm: string,
  options?: WordContextLookupOptions,
): Promise<WordContextResult> {
  const norm = normalize(rawNorm);
  if (!norm || norm.length < 2) return { sentences: [], degraded: false };

  const limit = Math.max(1, options?.limit ?? WORD_CONTEXT_MAX_RESULTS);
  const wave1 = await lookupSentencesInActiveBook(activeBookId, rawNorm);
  if (!options?.includeWave2) {
    return { sentences: wave1.sentences.slice(0, limit), degraded: wave1.degraded };
  }

  const seen = new Set<string>();
  const merged: ContextSentence[] = [];
  const pushUnique = (s: ContextSentence) => {
    const key = `${s.bookId}::${s.refKind}::${s.refId}::${s.sentIdx}`;
    if (seen.has(key)) return;
    seen.add(key);
    merged.push(s);
  };

  for (const s of wave1.sentences) pushUnique(s);
  if (merged.length >= limit) {
    return { sentences: merged.slice(0, limit), degraded: false };
  }

  const ordered = gradedWave2Order(activeBookId);
  const batchSize = Math.max(1, options?.batchSize ?? WAVE2_BATCH_SIZE);
  let loaded2 = 0;

  for (let start = 0; start < ordered.length; start += batchSize) {
    const batch = ordered.slice(start, start + batchSize);
    const indexes = await Promise.all(batch.map((id) => loadSentenceIndex(id)));
    for (const idx of indexes) {
      if (!idx) continue;
      loaded2 += 1;
      for (const s of searchIndex(idx, norm)) {
        pushUnique(s);
        if (merged.length >= limit) {
          return { sentences: merged.slice(0, limit), degraded: false };
        }
      }
    }
  }

  return {
    sentences: merged.slice(0, limit),
    degraded: wave1.degraded && loaded2 === 0,
  };
}
