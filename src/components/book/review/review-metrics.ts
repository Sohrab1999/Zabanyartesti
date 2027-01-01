import type { IrregularVerb, VocabEntry } from "@/data/types";
import { boxFromState } from "@/lib/srs-engine";
import type { SrsItem } from "@/lib/srs-store";

export interface BookSrsCounts {
  /** تعداد کارت‌های سررسیدشده در واژگان و افعال کتاب فعال */
  dueCount: number;
  /** تعداد کل کارت‌های واردشده به چرخهٔ SM-2 در کتاب فعال */
  inCycle: number;
  /** تفکیک سررسید واژگان و افعال */
  dueWords: number;
  dueVerbs: number;
}

export interface BookSrsBoxBucket {
  /** شماره جعبه ۰ (دیده نشده / بازآموزی) تا ۵ (تسلط کامل) */
  box: number;
  label: string;
  count: number;
}

const BOX_LABELS: readonly string[] = [
  "جدید / بازآموزی",
  "جعبه ۱ (۱ روز)",
  "جعبه ۲ (۳ روز)",
  "جعبه ۳ (۱ هفته)",
  "جعبه ۴ (۲ هفته)",
  "جعبه ۵ (تسلط)",
];

/**
 * شمارش دقیق کارت‌های سررسید و در چرخه منحصراً بر روی تقاطع کلیدهای معتبر کتاب فعال
 * (جلوگیری از شمارش کلیدهای orphaned یا حذف‌شده که در صف مرور ظاهر نمی‌شوند).
 */
export function countBookDueSrs(
  srs: Readonly<Record<string, SrsItem>>,
  words: readonly VocabEntry[],
  verbs: readonly IrregularVerb[],
  now: number,
): BookSrsCounts {
  let dueWords = 0;
  let dueVerbs = 0;
  let inCycle = 0;
  const seenKeys = new Set<string>();

  for (const w of words) {
    if (seenKeys.has(w.word)) continue;
    seenKeys.add(w.word);
    const st = srs[w.word];
    if (!st || st.reps <= 0) continue;
    inCycle++;
    if (st.dueAt <= now) dueWords++;
  }

  for (const v of verbs) {
    const key = `v:${v.base}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    const st = srs[key];
    if (!st || st.reps <= 0) continue;
    inCycle++;
    if (st.dueAt <= now) dueVerbs++;
  }

  return {
    dueCount: dueWords + dueVerbs,
    inCycle,
    dueWords,
    dueVerbs,
  };
}

/**
 * توزیع واژگان محدودهٔ انتخابی در ۶ سطح تسلط (جعبه ۰ تا ۵) برای پنل پیش‌نمایش تنظیمات.
 */
export function summarizeBookSrsBoxes(
  srs: Readonly<Record<string, SrsItem>>,
  words: readonly VocabEntry[],
): BookSrsBoxBucket[] {
  const counts = [0, 0, 0, 0, 0, 0];
  const seen = new Set<string>();

  for (const w of words) {
    if (seen.has(w.word)) continue;
    seen.add(w.word);
    const st = srs[w.word];
    const box = st && st.reps > 0 ? Math.min(5, Math.max(0, boxFromState(st))) : 0;
    counts[box] = (counts[box] ?? 0) + 1;
  }

  return counts.map((count, box) => ({
    box,
    label: BOX_LABELS[box] ?? `جعبه ${box}`,
    count,
  }));
}

export type ReviewScope = "all" | "verbs" | number;

/**
 * فیلتر کردن واژگان و افعال بی‌قاعدهٔ کتاب بر اساس محدودهٔ انتخاب‌شده برای مرور هدفمند شب امتحان:
 * «all» (کل کتاب)، شمارهٔ درس (۱..N) یا «verbs» (فقط افعال بی‌قاعده).
 */
export function filterReviewScope(
  words: readonly VocabEntry[],
  verbs: readonly IrregularVerb[],
  scope: ReviewScope,
): { words: VocabEntry[]; verbs: IrregularVerb[] } {
  if (scope === "all") {
    return { words: [...words], verbs: [...verbs] };
  }
  if (scope === "verbs") {
    return { words: [], verbs: [...verbs] };
  }
  return {
    words: words.filter((w) => w.lesson === scope),
    verbs: [],
  };
}

/** مجموعهٔ کلیدهای SRS متعلق به محدودهٔ فعلی (برای همگام‌سازی پیش‌بینی ۷روزه با فیلتر درس) */
export function collectScopeKeys(
  words: readonly VocabEntry[],
  verbs: readonly IrregularVerb[],
): Set<string> {
  const keys = new Set<string>();
  for (const w of words) keys.add(w.word);
  for (const v of verbs) keys.add(`v:${v.base}`);
  return keys;
}
