import type { WordOverlapSummary } from "../cross-book-overlap";
import { formatBookBadgeLabel } from "./book-labels";
import type { BookWordOccurrence } from "./types";

/** ترتیب منطقی پیشرفت آموزشی در ۱۱ کتاب (پایهٔ ۷ تا ۱۲ ← کالوکیشن ← Steps Intro تا Adv) */
export const CURRICULUM_BOOK_ORDER = [
  "grade-7",
  "grade-8",
  "grade-9",
  "vision-one",
  "grade-11",
  "grade-12",
  "collocations",
  "hill-intro",
  "hill-elem",
  "hill-inter",
  "hill-adv",
] as const;

const RANK_BY_BOOK: Record<string, number> = Object.fromEntries(
  CURRICULUM_BOOK_ORDER.map((id, idx) => [id, idx + 1]),
);

const SHORT_JOURNEY_LABELS: Record<string, string> = {
  "grade-7": "هفتم",
  "grade-8": "هشتم",
  "grade-9": "نهم",
  "vision-one": "دهم",
  "grade-11": "یازدهم",
  "grade-12": "دوازدهم",
  collocations: "کالوکیشن",
  "hill-intro": "Steps Intro",
  "hill-elem": "Steps Elem",
  "hill-inter": "Steps Inter",
  "hill-adv": "Steps Adv",
};

export const SCHOOL_GRADE_BOOK_IDS = new Set<string>([
  "grade-7",
  "grade-8",
  "grade-9",
  "vision-one",
  "grade-11",
  "grade-12",
]);

export interface WordJourneyStep {
  bookId: string;
  shortLabel: string;
  fullLabel: string;
  isSchoolGrade: boolean;
}

export interface WordJourneyAnalysis {
  sorted: BookWordOccurrence[];
  uniqueBookIds: string[];
  schoolGradeCount: number;
  isHighFrequencyExam: boolean;
  examBadgeLabel?: string;
  journeySteps: WordJourneyStep[];
}

export function getBookCurriculumRank(bookId: string): number {
  return RANK_BY_BOOK[bookId] ?? 99;
}

function parseLessonOrder(label: string): number {
  const digits = label.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).match(/\d+/);
  return digits ? Number(digits[0]) : 999;
}

/** مرتب‌سازی حضور واژه در کتاب‌ها بر اساس مسیر رشد آموزشی (پایه ۷ تا ۱۲ و Steps Intro → Adv) */
export function sortOccurrencesByJourney(occurrences: readonly BookWordOccurrence[]): BookWordOccurrence[] {
  return [...occurrences].sort(
    (a, b) =>
      getBookCurriculumRank(a.bookId) - getBookCurriculumRank(b.bookId) ||
      parseLessonOrder(a.lessonLabel) - parseLessonOrder(b.lessonLabel) ||
      a.lessonLabel.localeCompare(b.lessonLabel, "fa"),
  );
}

/** تحلیل مسیر رشد واژه در ۱۱ کتاب و تشخیص خودکار واژهٔ «پرتکرار امتحانی» */
export function analyzeWordJourney(occurrences: readonly BookWordOccurrence[]): WordJourneyAnalysis {
  const sorted = sortOccurrencesByJourney(occurrences);
  const seenBooks = new Set<string>();
  const uniqueBookIds: string[] = [];
  const journeySteps: WordJourneyStep[] = [];

  for (const occ of sorted) {
    if (seenBooks.has(occ.bookId)) continue;
    seenBooks.add(occ.bookId);
    uniqueBookIds.push(occ.bookId);
    journeySteps.push({
      bookId: occ.bookId,
      shortLabel: SHORT_JOURNEY_LABELS[occ.bookId] ?? formatBookBadgeLabel(occ.bookId, occ.gradeLabel),
      fullLabel: formatBookBadgeLabel(occ.bookId, occ.gradeLabel),
      isSchoolGrade: SCHOOL_GRADE_BOOK_IDS.has(occ.bookId),
    });
  }

  const schoolGradeCount = uniqueBookIds.filter((id) => SCHOOL_GRADE_BOOK_IDS.has(id)).length;
  const isHighFrequencyExam = uniqueBookIds.length >= 3 || schoolGradeCount >= 2;
  const examBadgeLabel = !isHighFrequencyExam
    ? undefined
    : schoolGradeCount >= 2
      ? `پرتکرار امتحانی · ${schoolGradeCount.toLocaleString("fa-IR")} پایه`
      : `پرتکرار امتحانی · ${uniqueBookIds.length.toLocaleString("fa-IR")} کتاب`;

  return { sorted, uniqueBookIds, schoolGradeCount, isHighFrequencyExam, examBadgeLabel, journeySteps };
}

/** تشخیص واژهٔ «پرتکرار امتحانی» در گرید دیکشنری کتاب فعال از روی نقشهٔ هم‌پوشانی بین‌کتابی */
export function isOverlapHighFrequencyExam(
  activeBookId: string | null | undefined,
  summary: WordOverlapSummary | undefined,
): boolean {
  if (!summary || summary.bookIds.length === 0) return false;
  const uniqueBooks = new Set<string>(summary.bookIds);
  if (activeBookId) uniqueBooks.add(activeBookId);
  if (uniqueBooks.size >= 3) return true;
  let schoolGrades = 0;
  for (const id of uniqueBooks) {
    if (SCHOOL_GRADE_BOOK_IDS.has(id)) schoolGrades += 1;
  }
  return schoolGrades >= 2;
}
