import curatedBankRaw from "@/data/dictionary-bilingual-bank.json";
import type { DictSenseExample, UniversalDictEntry } from "./types";

export const CURATED_EXAMPLE_SOURCE = "مثال آموزشی استاندارد";

type CuratedExamplePair = [string, string];

const CURATED_BANK = curatedBankRaw as Record<string, CuratedExamplePair>;

function normalizeBankKey(headword: string): string {
  return headword
    .trim()
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, " ");
}

/** بازگرداندن کل بانک مثال‌های دوزبانهٔ استاندارد (برای تست و ممیزی کیفیت) */
export function getCuratedBilingualBank(): Record<string, CuratedExamplePair> {
  return CURATED_BANK;
}

/** جست‌وجوی O(1) مثال دوزبانهٔ استاندارد برای یک مدخل */
export function lookupCuratedBilingualExample(headword: string): DictSenseExample | null {
  const key = normalizeBankKey(headword);
  if (!key) return null;
  const pair = CURATED_BANK[key];
  if (!pair || !pair[0]?.trim() || !pair[1]?.trim()) return null;
  return {
    en: pair[0].trim(),
    fa: pair[1].trim(),
    sourceLabel: CURATED_EXAMPLE_SOURCE,
  };
}

/**
 * تکمیل مثال دوزبانه برای مدخل‌هایی که پس از استخراج از پیکرهٔ ۱۱ کتاب
 * هنوز هیچ مثال دوزبانه‌ای (`en + fa`) ندارند.
 * مثال‌های اصیل ۱۱ کتاب هرگز جایگزین یا حذف نمی‌شوند.
 */
export function applyCuratedBilingualExamples(
  entries: Map<string, UniversalDictEntry>,
): number {
  let attached = 0;
  for (const entry of entries.values()) {
    const hasBilingual = entry.senses.some((sense) =>
      sense.examples.some((ex) => Boolean(ex.en?.trim() && ex.fa?.trim())),
    );
    if (hasBilingual) continue;

    const primary = entry.senses[0];
    if (!primary) continue;

    const curated = lookupCuratedBilingualExample(entry.headword);
    if (!curated) continue;

    primary.examples = [curated, ...primary.examples];
    attached += 1;
  }
  return attached;
}
