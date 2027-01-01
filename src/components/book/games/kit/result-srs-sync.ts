import { recordSRS } from "@/lib/srs-store";
import type { ResultReviewItem } from "./result-mistakes-panel";

/**
 * استخراج واژه‌های یکتا و معتبر از فهرست خطاهای پایان دور (بدون حساسیت به حروف بزرگ/کوچک).
 */
export function extractUniqueMistakeWords(
  items?: readonly ResultReviewItem[],
): string[] {
  if (!items || items.length === 0) return [];
  const seen = new Set<string>();
  const words: string[] = [];
  for (const item of items) {
    const raw = item.front.trim();
    if (!raw) continue;
    const key = raw.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    words.push(raw);
  }
  return words;
}

/**
 * همگام‌سازی خودکار و تکرارناپذیر (idempotent) خطاهای پایان دور با موتور مرور هوشمند (SRS).
 * در اجرای مجدد React StrictMode یا رندر مجدد، هر واژهٔ ثبت‌شده در `syncedKeys` تنها یک‌بار ثبت می‌شود.
 */
export function syncResultMistakesToSrs(
  items: readonly ResultReviewItem[] | undefined,
  syncedKeys: Set<string>,
  recordFn: (word: string, known: boolean) => void = recordSRS,
): number {
  const words = extractUniqueMistakeWords(items);
  let syncedNow = 0;
  for (const word of words) {
    const key = word.toLowerCase();
    if (syncedKeys.has(key)) continue;
    syncedKeys.add(key);
    try {
      recordFn(word, false);
      syncedNow += 1;
    } catch {
      /* ثبت خطای SRS هرگز نمایش صفحهٔ نتیجه را نمی‌شکند */
    }
  }
  return syncedNow;
}
