// ─── استخر واژگان جدول متقاطع، شمارش واژگان ضعیف SRS و انتخاب هوشمند با کلید `c.raw` (BUG-004, TASK-009) ───

import type { SrsItem } from "@/lib/srs-store";
import { isWeakCard, smartPick } from "../kit/smart-pick";
import { createSeededRng, seededPickUnique, type Candidate } from "./grid-math";
import { cleanCrosswordWord, type WordLengthPreference } from "./types";

export interface RawVocabItem {
  word: string;
  meaning: string;
}

export type CandidatePickerFn = <T>(
  pool: T[],
  n: number,
  keyOf: (item: T) => string,
) => T[];

/** ساخت استخر یکتای واژگان معتبر جدول متقاطع (۳ تا ۹ حرف لاتین) */
export function buildCandidatePool(rawVocab: readonly RawVocabItem[]): Candidate[] {
  const seen = new Set<string>();
  const out: Candidate[] = [];
  for (const v of rawVocab) {
    const w = cleanCrosswordWord(v.word);
    if (w && !seen.has(w)) {
      seen.add(w);
      out.push({ word: w, raw: v.word, meaning: v.meaning });
    }
  }
  return out;
}

/**
 * شمارش واژگان ضعیف/سررسید در استخر بر مبنای کلید واقعی SRS (`c.raw`).
 * به `useSRSData()` وصل می‌شود تا بلافاصله پس از تمرین یا تغییر کتاب به‌روز گردد.
 */
export function countWeakCandidates(
  pool: readonly Candidate[],
  srsItems: Readonly<Record<string, SrsItem>>,
  now: number = Date.now(),
): number {
  const seen = new Set<string>();
  let count = 0;
  for (const c of pool) {
    if (seen.has(c.raw)) continue;
    seen.add(c.raw);
    const item = srsItems[c.raw] ?? srsItems[c.raw.toLowerCase()];
    if (isWeakCard(item, now)) count += 1;
  }
  return count;
}

/**
 * اولویت‌بندی واژگان بر اساس ترجیح طول سطح دشواری (TASK-009):
 * - `short` (آسان): واژگان کوتاه‌تر در اولویت
 * - `long` (سخت): واژگان بلندتر در اولویت
 * - `balanced` (عادی): بدون تغییر ترتیب
 */
export function prioritizeCandidatesByLength(
  candidates: readonly Candidate[],
  preference: WordLengthPreference,
): Candidate[] {
  const copy = [...candidates];
  if (preference === "short") {
    return copy.sort((a, b) => a.word.length - b.word.length);
  }
  if (preference === "long") {
    return copy.sort((a, b) => b.word.length - a.word.length);
  }
  return copy;
}

/**
 * انتخاب زیرمجموعهٔ هدف برای تولید جدول:
 * - در حالت روزانه (`seedOverride`): انتخاب قطعی با بذر
 * - در حالت عادی: `smartPick` با کلید `c.raw` و تضمین `n < pool.length` + اعمال اولویت طول سطح دشواری
 */
export function selectFocusedCandidates(
  pool: readonly Candidate[],
  wordCount: number,
  seedOverride?: string,
  picker: CandidatePickerFn = smartPick,
  lengthPreference: WordLengthPreference = "balanced",
): Candidate[] {
  if (pool.length <= 4) return prioritizeCandidatesByLength(pool, lengthPreference);
  if (seedOverride) {
    const pickCount = Math.min(pool.length, Math.max(wordCount * 4, 24));
    return seededPickUnique(pool, pickCount, (c) => c.word, createSeededRng(`${seedOverride}:pick`));
  }
  const desired = Math.max(wordCount * 4, 24);
  const pickCount = Math.min(pool.length - 1, desired);
  const focused = picker([...pool], pickCount, (c) => c.raw);
  const selected = focused.length >= 4 ? focused : [...pool];
  return prioritizeCandidatesByLength(selected, lengthPreference);
}
