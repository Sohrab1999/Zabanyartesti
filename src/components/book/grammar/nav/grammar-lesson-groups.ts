import type { GrammarLesson } from "@/data/types";
import { faNum } from "@/lib/class-store";
import type { GrammarStudioState } from "../grammar-state-model";
import { getPracticeRecordForLesson } from "../grammar-state-model";

export interface GrammarLessonGroup {
  lessonNumber: number;
  label: string;
  items: GrammarLesson[];
}

export interface GrammarLessonOrderInfo {
  index: number;
  total: number;
}

export interface GrammarMasteryStats {
  total: number;
  studiedCount: number;
  practicedCount: number;
  studiedPct: number;
  practicedPct: number;
}

export function formatGrammarLessonGroupLabel(lessonNumber: number): string {
  return lessonNumber === 0 ? "پایه ۷ تا ۹" : `درس ${faNum(lessonNumber)}`;
}

/** گروه‌بندی درسنامه‌ها بر اساس شمارهٔ درس با حفظ ترتیب اصلی کتاب */
export function groupGrammarLessons(lessons: readonly GrammarLesson[]): GrammarLessonGroup[] {
  const byLesson = new Map<number, GrammarLesson[]>();
  const order: number[] = [];

  for (const item of lessons) {
    const bucket = byLesson.get(item.lesson);
    if (bucket) {
      bucket.push(item);
    } else {
      byLesson.set(item.lesson, [item]);
      order.push(item.lesson);
    }
  }

  return order.map((lessonNumber) => ({
    lessonNumber,
    label: formatGrammarLessonGroupLabel(lessonNumber),
    items: byLesson.get(lessonNumber) ?? [],
  }));
}

/** محاسبهٔ جایگاه هر مبحث درون درسِ خودش (`مبحث ۱ از ۳`) */
export function buildLessonOrderMap(
  lessons: readonly GrammarLesson[],
): Map<string, GrammarLessonOrderInfo> {
  const totals = new Map<number, number>();
  for (const item of lessons) {
    totals.set(item.lesson, (totals.get(item.lesson) ?? 0) + 1);
  }

  const seen = new Map<number, number>();
  const map = new Map<string, GrammarLessonOrderInfo>();
  for (const item of lessons) {
    const index = (seen.get(item.lesson) ?? 0) + 1;
    seen.set(item.lesson, index);
    map.set(item.id, { index, total: totals.get(item.lesson) ?? 1 });
  }
  return map;
}

/** استخراج مجموعهٔ شناسه‌هایی که تمرین هدفمند آن‌ها در کتاب فعال با موفقیت گذرانده شده است */
export function collectPracticePassedIds(
  studioState: GrammarStudioState,
  bookId: string | null,
  lessons: readonly GrammarLesson[],
): Set<string> {
  const passed = new Set<string>();
  for (const item of lessons) {
    if (getPracticeRecordForLesson(studioState, bookId, item.id)?.passed === true) {
      passed.add(item.id);
    }
  }
  return passed;
}

/** محاسبهٔ آمار تفکیک‌شدهٔ «مطالعه‌شده» و «تسلط در تمرین» برای نوار پیشرفت دوگانه */
export function computeGrammarMasteryStats(
  lessons: readonly GrammarLesson[],
  completedIds: ReadonlySet<string>,
  practicePassedIds: ReadonlySet<string>,
): GrammarMasteryStats {
  const total = lessons.length;
  let studiedCount = 0;
  let practicedCount = 0;

  for (const item of lessons) {
    if (completedIds.has(item.id)) studiedCount += 1;
    if (practicePassedIds.has(item.id)) practicedCount += 1;
  }

  return {
    total,
    studiedCount,
    practicedCount,
    studiedPct: total > 0 ? Math.round((studiedCount / total) * 100) : 0,
    practicedPct: total > 0 ? Math.round((practicedCount / total) * 100) : 0,
  };
}
