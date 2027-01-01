/** نام کوتاه، ثابت و یکدست کتاب‌ها در هدر، منبع مثال‌ها و نشان حضور در کتاب‌ها */
export const BOOK_BADGE_LABELS: Record<string, string> = {
  "vision-one": "پایه دهم (Vision 1)",
  "grade-7": "پایه هفتم",
  "grade-8": "پایه هشتم",
  "grade-9": "پایه نهم",
  "grade-11": "پایه یازدهم (Vision 2)",
  "grade-12": "پایه دوازدهم (Vision 3)",
  collocations: "۱۰۰۰ کالوکیشن",
  "hill-intro": "Introductory Steps (مقدماتی)",
  "hill-elem": "Elementary Steps (مبتدی)",
  "hill-inter": "Intermediate Steps (متوسط)",
  "hill-adv": "Advanced Steps (پیشرفته)",
};

/** برگرداندن نام یکپارچهٔ کتاب برای نمایش در تمام بخش‌های دیکشنری */
export function formatBookBadgeLabel(bookId?: string | null, fallback?: string): string {
  if (bookId && BOOK_BADGE_LABELS[bookId]) return BOOK_BADGE_LABELS[bookId]!;
  return fallback?.trim() || "کتاب فعال";
}
