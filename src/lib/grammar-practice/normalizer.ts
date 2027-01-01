/**
 * نرمال‌ساز متن انگلیسی و تشخیص‌دهندهٔ خطای املایی (Levenshtein) برای تمرین گرامر.
 * کاملاً خالص و مستقل از محیط مرورگر.
 */

import type { PracticeFormat } from "./types";

const SMART_APOSTROPHE_RE = /[’‘`´ʼ]/g;
const SPACE_BEFORE_PUNCT_RE = /\s+([?.!,;:])/g;
const TRAILING_PUNCT_RE = /[?.!]+$/g;
const MULTI_SPACE_RE = /\s+/g;

/** یکسان‌سازی انواع آپاستروف و فاصله‌ها بدون کوچک‌سازی حروف */
export function normalizeApostrophesAndSpaces(raw: string): string {
  return raw
    .replace(SMART_APOSTROPHE_RE, "'")
    .replace(SPACE_BEFORE_PUNCT_RE, "$1")
    .replace(MULTI_SPACE_RE, " ")
    .trim();
}

/**
 * نرمال‌سازی استاندارد ورودی انگلیسی برای مقایسهٔ دقیق:
 * - یکسان‌سازی حروف کوچک/بزرگ و آپاستروف
 * - حذف فاصله‌های اضافی و فاصلهٔ قبل از نشانه‌گذاری
 * - چشم‌پوشی از نشانه‌گذاری انتهایی بی‌اثر در جای‌خالی و مرتب‌سازی
 */
export function normalizePracticeInput(
  raw: string,
  format: PracticeFormat = "fill-blank",
  caseSensitive = false,
): string {
  const cleaned = normalizeApostrophesAndSpaces(raw);
  const base = caseSensitive ? cleaned : cleaned.toLowerCase();
  if (!base) return "";
  if (format === "fill-blank" || format === "word-order") {
    return base.replace(TRAILING_PUNCT_RE, "").trim();
  }
  return base;
}

/** محاسبهٔ فاصلهٔ ویرایشی Levenshtein با حافظهٔ خطی O(min(m, n)) */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let shortStr = a;
  let longStr = b;
  if (a.length > b.length) {
    shortStr = b;
    longStr = a;
  }

  let prev = new Array<number>(shortStr.length + 1);
  for (let j = 0; j <= shortStr.length; j++) prev[j] = j;

  for (let i = 1; i <= longStr.length; i++) {
    const curr = new Array<number>(shortStr.length + 1);
    curr[0] = i;
    const longCh = longStr.charCodeAt(i - 1);
    for (let j = 1; j <= shortStr.length; j++) {
      const cost = longCh === shortStr.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j]! + 1, curr[j - 1]! + 1, prev[j - 1]! + cost);
    }
    prev = curr;
  }
  return prev[shortStr.length]!;
}

/** سقف مجاز فاصلهٔ املایی بر اساس طول واژه (واژه‌های ≤۲ حرفی مثل is/am/do املایی فرض نمی‌شوند) */
function maxSpellingDistanceForWord(wordLength: number): number {
  if (wordLength <= 2) return 0;
  if (wordLength <= 5) return 1;
  return 2;
}

export interface SpellingMatchResult {
  matched: boolean;
  closestAnswer?: string;
  distance?: number;
}

/**
 * بررسی اینکه آیا ورودی یک لغزش املاییِ نزدیک به یکی از پاسخ‌های پذیرفته‌شده است یا خیر.
 * قید ایمنی: تعداد واژه‌ها باید یکسان باشد تا حذف فعل کمکی (مثل eating به‌جای are eating)
 * هرگز به اشتباه خطای املایی برچسب نخورد.
 */
export function isLikelySpellingMistake(
  normalizedInput: string,
  acceptedAnswers: readonly string[],
  format: PracticeFormat = "fill-blank",
  caseSensitive = false,
): SpellingMatchResult {
  if (!normalizedInput) return { matched: false };

  const inputWords = normalizedInput.split(" ");
  let bestAnswer: string | undefined;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const rawAccepted of acceptedAnswers) {
    const normAccepted = normalizePracticeInput(rawAccepted, format, caseSensitive);
    if (!normAccepted || normAccepted === normalizedInput) continue;
    if (caseSensitive && normAccepted.toLowerCase() === normalizedInput.toLowerCase()) continue;

    const acceptedWords = normAccepted.split(" ");
    if (inputWords.length !== acceptedWords.length) continue;

    let totalWordDist = 0;
    let allWordsWithinLimit = true;
    for (let i = 0; i < acceptedWords.length; i++) {
      const iw = inputWords[i]!;
      const aw = acceptedWords[i]!;
      if (iw === aw) continue;
      const wDist = levenshteinDistance(iw, aw);
      const limit = maxSpellingDistanceForWord(aw.length);
      if (wDist === 0 || wDist > limit) {
        allWordsWithinLimit = false;
        break;
      }
      totalWordDist += wDist;
    }

    if (!allWordsWithinLimit) continue;
    const maxTotal = inputWords.length === 1 ? maxSpellingDistanceForWord(normAccepted.length) : 2;
    if (totalWordDist >= 1 && totalWordDist <= maxTotal && totalWordDist < bestDistance) {
      bestDistance = totalWordDist;
      bestAnswer = rawAccepted;
    }
  }

  if (bestAnswer === undefined) return { matched: false };
  return { matched: true, closestAnswer: bestAnswer, distance: bestDistance };
}
