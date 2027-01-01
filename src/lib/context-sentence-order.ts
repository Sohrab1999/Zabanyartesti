import type { ContextSentence } from "./word-in-context";

function normalizeForCompare(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’`]/g, "'")
    .replace(/[^a-z0-9'\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * تشخیص می‌دهد آیا جملهٔ کاندید عملاً تکرار همان متن/پاراگراف فعال روی صفحه است یا خیر.
 */
export function isSentenceDuplicateOfContext(
  sentenceEn: string,
  activeContextText?: string,
): boolean {
  if (!activeContextText) return false;
  const normSent = normalizeForCompare(sentenceEn);
  const normCtx = normalizeForCompare(activeContextText);
  if (normSent.length < 10 || normCtx.length < 10) return false;
  return normCtx.includes(normSent) || normSent.includes(normCtx);
}

/**
 * مرتب‌سازی پایدار جمله‌های بافت‌محور:
 * جمله‌های تازه و متفاوت از متن فعلی کاربر در صدر فهرست قرار می‌گیرند و جملهٔ تکراری متن فعلی به انتها منتقل می‌شود.
 */
export function orderContextSentences(
  sentences: readonly ContextSentence[],
  activeContextText?: string,
): ContextSentence[] {
  if (!activeContextText || sentences.length <= 1) return [...sentences];
  const fresh: ContextSentence[] = [];
  const duplicates: ContextSentence[] = [];
  for (const s of sentences) {
    if (isSentenceDuplicateOfContext(s.en, activeContextText)) {
      duplicates.push(s);
    } else {
      fresh.push(s);
    }
  }
  return [...fresh, ...duplicates];
}
