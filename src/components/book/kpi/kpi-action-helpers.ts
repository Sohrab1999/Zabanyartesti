import { BOOKS } from "@/data/books/registry";
import { faDay, type DayCount } from "./kpi-helpers";

export {
  computeGameAbandonPct,
  fillDailyWindowSeries,
  resolveLaunchableGameKey,
} from "./kpi-series";

export interface DailyAxisLabels {
  /** در حالت ۱ روز فعال، فقط یک برچسب تاریخ نمایش داده می‌شود تا تکرار چپ/راست رخ ندهد */
  single: string | null;
  first: string;
  last: string;
  /** نمایش میله‌های با عرض محدود (max-w-12) برای ۱ یا ۲ روز فعال */
  isSparse: boolean;
}

export interface KpiPracticeTarget {
  bookId: string | null;
  lesson: number;
}

const KNOWN_BOOK_IDS = new Set<string>(BOOKS.map((book) => book.id));

/**
 * محاسبهٔ برچسب‌های محور افقی نمودار بازگشت روزانه در داشبورد سلامت بازی‌ها.
 * برای داده‌های ۱ روزه، برچسب یکتا برمی‌گرداند تا تاریخ در دو طرف نمودار تکرار نشود.
 */
export function buildDailyAxisLabels(days: readonly DayCount[]): DailyAxisLabels {
  if (days.length === 0) {
    return { single: null, first: "", last: "", isSparse: false };
  }
  if (days.length === 1) {
    return { single: faDay(days[0]!.date), first: "", last: "", isSparse: true };
  }
  return {
    single: null,
    first: faDay(days[0]!.date),
    last: faDay(days[days.length - 1]!.date),
    isSparse: days.length <= 2,
  };
}

function parsePositiveLesson(token: string): number | null {
  const clean = token.trim();
  if (!clean || clean === "all" || clean === "0") return null;
  const prefixed = clean.match(/^lesson-(\d+)$/);
  const n = prefixed ? Number(prefixed[1]) : Number(clean);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

/**
 * استخراج مقصد مستقیم «تمرین این درس» از کلید سطح KPI (مثل `lesson-2`، `vision-one:lesson-3` یا `2:vocabulary:60`).
 */
export function parsePracticeTargetFromLevel(raw: string): KpiPracticeTarget | null {
  const clean = (raw ?? "").trim();
  if (!clean || clean === "all" || clean === "daily") return null;

  const direct = clean.match(/^lesson-(\d+)$/);
  if (direct) {
    const lesson = Number(direct[1]);
    return lesson > 0 ? { bookId: null, lesson } : null;
  }

  const parts = clean.split(":");
  if (parts.length === 2 && KNOWN_BOOK_IDS.has(parts[0]!)) {
    const lesson = parsePositiveLesson(parts[1]!);
    return lesson ? { bookId: parts[0]!, lesson } : null;
  }

  if (parts.length >= 3) {
    const lesson = parsePositiveLesson(parts[0]!);
    return lesson ? { bookId: null, lesson } : null;
  }

  return null;
}
