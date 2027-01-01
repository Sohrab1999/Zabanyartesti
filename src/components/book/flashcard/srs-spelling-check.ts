import type { SrsGrade } from "@/lib/srs-engine";
import { cleanHeadword } from "@/lib/word-clean";

export type SpellingStatus = "exact" | "close" | "wrong";

export interface SpellingEvaluation {
  status: SpellingStatus;
  suggestedGrade: SrsGrade;
  distance: number;
  similarity: number;
  normalizedTyped: string;
  normalizedExpected: string;
}

function normalizeText(raw: string): string {
  return raw.replace(/[’‘`]/g, "'").toLowerCase().trim().replace(/\s+/g, " ");
}

/** فاصلهٔ ویرایشی Levenshtein میان دو رشتهٔ نرمال‌شده */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= b.length; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j]! + 1, curr[j - 1]! + 1, prev[j - 1]! + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length]!;
}

/**
 * ارزیابی املای تایپ‌شده در حالت معکوس (`fa-en`):
 * - نرمال‌سازی با `cleanHeadword` روی هر بخش (پشتیبانی از املاهای جایگزین `/` و نادیده گرفتن حروف بزرگ/فاصلهٔ اضافه)
 * - برگرداندن وضعیت (`exact` | `close` | `wrong`) و درجهٔ پیشنهادی SM-2 (`2` | `1` | `0`).
 */
export function evaluateFlashcardSpelling(typed: string, expected: string): SpellingEvaluation {
  const candidates = expected
    .split("/")
    .map((part) => normalizeText(cleanHeadword(part) || part))
    .filter(Boolean);
  const targetList = candidates.length > 0 ? candidates : [normalizeText(expected)];
  const normalizedTyped = normalizeText(typed);

  let bestExpected = targetList[0]!;
  let bestDistance = levenshteinDistance(normalizedTyped, bestExpected);
  for (let i = 1; i < targetList.length; i++) {
    const cand = targetList[i]!;
    const dist = levenshteinDistance(normalizedTyped, cand);
    if (dist < bestDistance) {
      bestDistance = dist;
      bestExpected = cand;
    }
  }

  const maxLen = Math.max(normalizedTyped.length, bestExpected.length);
  const similarity =
    normalizedTyped.length === 0
      ? 0
      : maxLen === 0
        ? 100
        : Math.max(0, Math.round((1 - bestDistance / maxLen) * 100));

  if (normalizedTyped.length === 0) {
    return { status: "wrong", suggestedGrade: 0, distance: bestExpected.length, similarity: 0, normalizedTyped, normalizedExpected: bestExpected };
  }
  if (bestDistance === 0) {
    return { status: "exact", suggestedGrade: 2, distance: 0, similarity: 100, normalizedTyped, normalizedExpected: bestExpected };
  }
  const isClose =
    bestExpected.length <= 4
      ? bestDistance === 1 && similarity >= 75
      : (bestDistance <= 2 && similarity >= 70) || similarity >= 75;

  return { status: isClose ? "close" : "wrong", suggestedGrade: isClose ? 1 : 0, distance: bestDistance, similarity, normalizedTyped, normalizedExpected: bestExpected };
}
