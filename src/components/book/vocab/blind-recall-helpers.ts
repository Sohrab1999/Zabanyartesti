import type { PracticeIntent } from "@/lib/practice-intent";
import type { VocabStatusFilter } from "./vocab-query-helpers";

/**
 * توابع خالص حالت «خودآزمایی سریع (Blind Recall)» و پل تمرین هدفمند فلش‌کارت (فاز ۴-۱ و ۴-۲).
 */

/** افزودن یا حذف یک ردیف از مجموعهٔ ردیف‌های افشاشده در حالت خودآزمایی جدول */
export function toggleRevealedKey(revealed: ReadonlySet<string>, key: string): Set<string> {
  const next = new Set(revealed);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
}

/** تعیین اینکه آیا معنی یک ردیف در جدول باید مخفی/محو بماند یا خیر */
export function isRowMeaningHidden(
  blindRecall: boolean,
  revealed: ReadonlySet<string>,
  key: string,
): boolean {
  if (!blindRecall) return false;
  return !revealed.has(key);
}

/** ساخت PracticeIntent دقیق براساس فیلتر وضعیت و درس فعال در کاوشگر واژگان */
export function buildVocabPracticeIntent(
  opts: { starredOnly?: boolean; unlearnedOnly?: boolean },
  lesson: number | undefined,
): Omit<PracticeIntent, "nonce"> {
  const validLesson = lesson !== undefined && lesson >= 0 ? lesson : undefined;
  return {
    tab: "cards",
    starredOnly: Boolean(opts.starredOnly),
    weakOnly: false,
    unlearnedOnly: Boolean(opts.unlearnedOnly),
    lesson: validLesson,
  };
}

/** برچسب پویای دکمهٔ تمرین فلش‌کارت متناسب با فیلتر وضعیت فعال */
export function resolveFlashcardPracticeCtaLabel(statusFilter: VocabStatusFilter): string {
  if (statusFilter === "starred") return "تمرین نشان‌شده‌ها";
  if (statusFilter === "unlearned") return "تمرین یادگرفته‌نشده‌ها";
  return "تمرین در فلش‌کارت";
}
