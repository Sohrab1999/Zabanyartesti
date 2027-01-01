/**
 * موتور خالص تولید تمرین جای‌خالی بافت‌محور (`Contextual Cloze`) و فرمت سنجاق جمله به یادداشت (فاز ۵-۱).
 * مستقل از React/DOM و قابل تست واحد مستقیم؛ از بازهٔ دقیق `spanStart..spanEnd` در `ContextSentence` بهره می‌برد.
 */

import type { VocabEntry } from "../data/types";
import type { ContextSentence } from "./word-in-context";
import { normalizeWord } from "./word-morphology";

export interface ClozeQuestion {
  id: string;
  sentence: ContextSentence;
  beforeBlank: string;
  afterBlank: string;
  answer: string;
  options: string[];
  hintFa?: string;
}

const FALLBACK_DISTRACTORS = [
  "important", "different", "possible", "natural",
  "develop", "discover", "prepare", "continue",
  "knowledge", "experience", "community", "environment",
];

function cleanOptionWord(raw: string): string {
  return raw.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
}

function normalizePos(pos?: string): string {
  return (pos ?? "").trim().toLowerCase().replace(/\.$/, "");
}

function deterministicShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  let s = Math.abs(seed) || 17;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/** تولید یک سؤال جای‌خالی چهارگزینه‌ای از جملهٔ واقعی کتاب با گزینه‌های انحرافی هم‌نقش/هم‌پایه */
export function buildClozeQuestion(
  sentence: ContextSentence,
  vocabPool: readonly VocabEntry[],
  targetPos?: string,
  maxOptions = 4,
): ClozeQuestion | null {
  const { en, spanStart, spanEnd } = sentence;
  if (spanStart < 0 || spanEnd <= spanStart || spanEnd > en.length) return null;

  const answer = en.slice(spanStart, spanEnd).trim();
  const normAnswer = normalizeWord(answer);
  if (!answer || !normAnswer) return null;

  const targetPosNorm = normalizePos(targetPos);
  const seen = new Set<string>([normAnswer]);
  const samePos: string[] = [];
  const otherPool: string[] = [];

  for (const entry of vocabPool) {
    const cleaned = cleanOptionWord(entry.word);
    const norm = normalizeWord(cleaned);
    if (!cleaned || !norm || seen.has(norm)) continue;
    if (norm.includes(normAnswer) || normAnswer.includes(norm)) continue;
    seen.add(norm);

    const entryPos = normalizePos(entry.pos);
    if (targetPosNorm && entryPos && entryPos === targetPosNorm) {
      samePos.push(cleaned);
    } else {
      otherPool.push(cleaned);
    }
  }

  const seed = en.length * 31 + sentence.sentIdx * 17 + spanStart;
  const needed = Math.max(1, maxOptions - 1);
  const distractors: string[] = [];

  for (const bucket of [
    deterministicShuffle(samePos, seed),
    deterministicShuffle(otherPool, seed + 7),
    deterministicShuffle(FALLBACK_DISTRACTORS, seed + 13),
  ]) {
    for (const cand of bucket) {
      if (distractors.length >= needed) break;
      const norm = normalizeWord(cand);
      if (norm === normAnswer || distractors.some((d) => normalizeWord(d) === norm)) continue;
      distractors.push(cand);
    }
    if (distractors.length >= needed) break;
  }

  const options = deterministicShuffle([answer, ...distractors], seed + 3);
  return {
    id: `${sentence.bookId}:${sentence.refKind}:${sentence.refId}:${sentence.sentIdx}`,
    sentence,
    beforeBlank: en.slice(0, spanStart),
    afterBlank: en.slice(spanEnd),
    answer,
    options,
    hintFa: sentence.fa || undefined,
  };
}

/** تولید مجموعه سؤال جای‌خالی از فهرست جملات واقعی (با حذف جملات فاقد بازهٔ معتبر) */
export function buildClozeDrill(
  sentences: readonly ContextSentence[],
  vocabPool: readonly VocabEntry[],
  targetPos?: string,
  limit = 3,
): ClozeQuestion[] {
  const out: ClozeQuestion[] = [];
  const seenEn = new Set<string>();
  for (const s of sentences) {
    if (out.length >= limit) break;
    const key = s.en.trim().toLowerCase();
    if (!key || seenEn.has(key)) continue;
    const q = buildClozeQuestion(s, vocabPool, targetPos);
    if (q) {
      seenEn.add(key);
      out.push(q);
    }
  }
  return out;
}

/** افزودن تمیز جملهٔ واقعی دوزبانه به متن یادداشت شخصی واژه بدون تکرار و با رعایت سقف طول */
export function formatPinnedSentenceNote(
  existingNote: string,
  sentence: Pick<ContextSentence, "en" | "fa">,
  maxLen = 500,
): { nextNote: string; alreadyPinned: boolean } {
  const cleanEn = sentence.en.trim().replace(/\s+/g, " ");
  const cleanFa = sentence.fa.trim().replace(/\s+/g, " ");
  const existing = existingNote.trim();

  if (cleanEn && existing.toLowerCase().includes(cleanEn.toLowerCase())) {
    return { nextNote: existing.slice(0, maxLen), alreadyPinned: true };
  }

  const snippet = cleanFa ? `📌 «${cleanEn}» — ${cleanFa}` : `📌 «${cleanEn}»`;
  const combined = existing ? `${existing}\n${snippet}` : snippet;
  return {
    nextNote: combined.slice(0, maxLen).trim(),
    alreadyPinned: false,
  };
}
