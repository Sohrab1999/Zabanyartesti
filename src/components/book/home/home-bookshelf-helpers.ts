import type { BookMeta } from "@/data/books/types";
import type { VocabEntry } from "@/data/types";

export type BookshelfCategory = "all" | "junior" | "senior" | "general";

export interface BookshelfCategoryOption {
  id: BookshelfCategory;
  label: string;
}

export const BOOKSHELF_CATEGORIES: readonly BookshelfCategoryOption[] = [
  { id: "all", label: "همه کتاب‌ها" },
  { id: "junior", label: "متوسطه اول (۷ تا ۹)" },
  { id: "senior", label: "متوسطه دوم (۱۰ تا ۱۲)" },
  { id: "general", label: "عمومی و پیشرفته" },
] as const;

const JUNIOR_IDS = new Set(["grade-7", "grade-8", "grade-9"]);
const SENIOR_IDS = new Set(["vision-one", "grade-11", "grade-12"]);

/**
 * دسته‌بندی استاندارد هر جزوه بر اساس شناسه یا برچسب پایه
 */
export function classifyBookCategory(
  meta: Pick<BookMeta, "id" | "gradeLabel">,
): Exclude<BookshelfCategory, "all"> {
  if (JUNIOR_IDS.has(meta.id)) return "junior";
  if (SENIOR_IDS.has(meta.id)) return "senior";
  const grade = meta.gradeLabel || "";
  if (grade.includes("هفتم") || grade.includes("هشتم") || grade.includes("نهم")) {
    return "junior";
  }
  if (grade.includes("دهم") || grade.includes("یازدهم") || grade.includes("دوازدهم")) {
    return "senior";
  }
  return "general";
}

/**
 * فیلتر و جستجوی سریع کتاب‌ها در قفسه کتاب
 */
export function filterBookshelf(
  books: readonly BookMeta[],
  category: BookshelfCategory,
  query: string,
): BookMeta[] {
  const normalizedQuery = query.trim().toLowerCase();
  return books.filter((book) => {
    if (category !== "all" && classifyBookCategory(book) !== category) {
      return false;
    }
    if (!normalizedQuery) return true;
    const haystack = [
      book.title,
      book.gradeLabel,
      book.tagline,
      book.id,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

/**
 * انتخاب چرخشی واژه روز با امکان جابه‌جایی (offset) توسط کاربر
 */
export function pickWordOfDayWithOffset(
  vocab: readonly VocabEntry[],
  daySeed: number,
  offset = 0,
): VocabEntry | undefined {
  if (!vocab.length) return undefined;
  const safeDay = Number.isFinite(daySeed) ? Math.floor(daySeed) : 0;
  const safeOffset = Number.isFinite(offset) ? Math.floor(offset) : 0;
  const idx = ((safeDay + safeOffset) % vocab.length + vocab.length) % vocab.length;
  return vocab[idx];
}

/**
 * برش هوشمند لیست فصل‌ها برای پیش‌نمایش در پایین داشبورد خانه
 */
export function slicePreviewChapters<T>(
  chapters: readonly T[],
  maxCount = 5,
): { visible: T[]; hiddenCount: number } {
  const limit = Math.max(1, Math.floor(maxCount));
  const visible = chapters.slice(0, limit);
  const hiddenCount = Math.max(0, chapters.length - visible.length);
  return { visible, hiddenCount };
}
