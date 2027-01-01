import type { DictEntry, VocabEntry } from "@/data/types";

/**
 * تولید کلید پایدار و مستقل از اندیس آرایه برای مدخل‌های واژگان.
 * جلوگیری از نشت وضعیت محلی (مانند چرخش کارت isFlipped) هنگام فیلتر یا تغییر ترتیب.
 */
export function buildVocabEntryKey(
  entry: Pick<VocabEntry, "lesson" | "lessonLabel" | "word" | "pos" | "meaning">,
): string {
  const head = entry.word.trim().toLowerCase();
  const pos = (entry.pos ?? "").trim().toLowerCase();
  const meaningSample = entry.meaning.trim().slice(0, 24);
  return `${entry.lesson}|${entry.lessonLabel}|${head}|${pos}|${meaningSample}`;
}

/**
 * تولید کلید پایدار و مستقل از اندیس آرایه برای مدخل‌های دیکشنری کتاب.
 */
export function buildDictEntryKey(
  entry: Pick<DictEntry, "lesson" | "word" | "pos" | "definition">,
): string {
  const head = entry.word.trim().toLowerCase();
  const pos = (entry.pos ?? "").trim().toLowerCase();
  const defSample = entry.definition.trim().slice(0, 24).toLowerCase();
  return `${entry.lesson}|${head}|${pos}|${defSample}`;
}

/**
 * تخصیص کلید یکتای پایدار به آرایه‌ای از مدخل‌ها.
 * برای مدخل‌های منحصربه‌فرد دقیقاً کلید پایه برمی‌گردد؛ فقط در صورت وجود هم‌نام کاملاً تکراری پسوند شمارشی اضافه می‌شود.
 */
export function buildStableEntryKeys<T>(
  items: readonly T[],
  baseKeyOf: (item: T) => string,
): string[] {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const base = baseKeyOf(item);
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return count === 1 ? base : `${base}#${count}`;
  });
}
