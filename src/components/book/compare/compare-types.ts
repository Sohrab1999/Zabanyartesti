import { BOOKS } from "@/data/books/registry";
import type { BookColor, BookId, BookMeta } from "@/data/books/types";
import { localDateKey } from "@/lib/local-day-math";
import { faNum } from "@/lib/utils";
import { ANALYTICS_TOOLTIP_STYLE } from "../stats/analytics-shared";

export { localDateKey };
export const TOOLTIP_STYLE = ANALYTICS_TOOLTIP_STYLE;

export type CompareBookGroup = "school" | "supplementary";
export type CompareFilterGroup = "all" | CompareBookGroup;
export type CompareBookIconKey = "school" | "collocations" | "story";

export interface BookMetaRow {
  id: BookId;
  group: CompareBookGroup;
  iconKey: CompareBookIconKey;
  title: string;
  gradeLabel: string;
  short: string;
  text: string;
  soft: string;
  bar: string;
  hex: string;
}

interface PaletteTokens {
  text: string;
  soft: string;
  bar: string;
  hex: string;
}

const COLOR_PALETTE: Record<BookColor, PaletteTokens> = {
  emerald: { text: "text-emerald-600 dark:text-emerald-400", soft: "bg-emerald-500/10", bar: "bg-emerald-500", hex: "#10b981" },
  amber: { text: "text-amber-600 dark:text-amber-400", soft: "bg-amber-500/10", bar: "bg-amber-500", hex: "#f59e0b" },
  teal: { text: "text-teal-600 dark:text-teal-400", soft: "bg-teal-500/10", bar: "bg-teal-500", hex: "#14b8a6" },
  violet: { text: "text-violet-600 dark:text-violet-400", soft: "bg-violet-500/10", bar: "bg-violet-500", hex: "#8b5cf6" },
  orange: { text: "text-orange-600 dark:text-orange-400", soft: "bg-orange-500/10", bar: "bg-orange-500", hex: "#f97316" },
  rose: { text: "text-rose-600 dark:text-rose-400", soft: "bg-rose-500/10", bar: "bg-rose-500", hex: "#f43f5e" },
};

const COMPARE_LABELS: Partial<Record<BookId, { short: string; gradeLabel: string }>> = {
  "vision-one": { short: "دهم", gradeLabel: "پایه دهم" },
  "grade-7": { short: "هفتم", gradeLabel: "پایه هفتم" },
  "grade-8": { short: "هشتم", gradeLabel: "پایه هشتم" },
  "grade-9": { short: "نهم", gradeLabel: "پایه نهم" },
  "grade-11": { short: "یازدهم", gradeLabel: "پایه یازدهم" },
  "grade-12": { short: "دوازدهم", gradeLabel: "پایه دوازدهم" },
  collocations: { short: "کالوکیشن", gradeLabel: "۱۰۰۰ کالوکیشن" },
  "hill-intro": { short: "Intro", gradeLabel: "داستان مقدماتی" },
  "hill-elem": { short: "Elem", gradeLabel: "داستان مبتدی" },
  "hill-inter": { short: "Inter", gradeLabel: "داستان متوسط" },
  "hill-adv": { short: "Adv", gradeLabel: "داستان پیشرفته" },
};

function classifyBook(book: BookMeta): {
  group: CompareBookGroup;
  iconKey: CompareBookIconKey;
} {
  if (book.id === "collocations") {
    return { group: "supplementary", iconKey: "collocations" };
  }
  if (book.id.startsWith("hill-")) {
    return { group: "supplementary", iconKey: "story" };
  }
  return { group: "school", iconKey: "school" };
}

export const BOOK_META: BookMetaRow[] = BOOKS.map((book) => {
  const { group, iconKey } = classifyBook(book);
  const palette = COLOR_PALETTE[book.color] ?? COLOR_PALETTE.emerald;
  const labelOverride = COMPARE_LABELS[book.id];
  return {
    id: book.id,
    group,
    iconKey,
    title: book.title,
    gradeLabel: labelOverride?.gradeLabel ?? book.gradeLabel,
    short: labelOverride?.short ?? book.title.slice(0, 10),
    ...palette,
  };
});

const SCHOOL_COUNT = BOOK_META.filter((m) => m.group === "school").length;
const SUPP_COUNT = BOOK_META.filter((m) => m.group === "supplementary").length;

export const COMPARE_FILTER_TABS: { id: CompareFilterGroup; label: string; count: number }[] = [
  { id: "all", label: `همه ${faNum(BOOK_META.length)} کتاب`, count: BOOK_META.length },
  { id: "school", label: "کتب درسی متوسطه", count: SCHOOL_COUNT },
  { id: "supplementary", label: "کالوکیشن و داستان", count: SUPP_COUNT },
];

export function filterCompareBookMeta(group: CompareFilterGroup): BookMetaRow[] {
  if (group === "all") return BOOK_META;
  return BOOK_META.filter((m) => m.group === group);
}

export interface BookRow {
  book: string;
  attempts: number;
  answered: number;
  correct: number;
  accuracy: number | null;
  best: number | null;
  lastActivity: string | null;
}

export interface TrendPoint {
  date: string;
  accuracy: number;
}

export interface ComparePayload {
  books: BookRow[];
  heatmap: Record<string, Record<string, number>>;
  trend: Record<string, TrendPoint[]>;
  rangeDays: number;
}

export type ComparePhase = "loading" | "ready" | "error";

export const HEAT_LEGEND = [0, 2, 4, 6];

export function shortDate(key: string): string {
  const parts = key.split("-");
  return `${Number(parts[1])}/${Number(parts[2])}`;
}

export function heatClass(n: number): string {
  if (n <= 0) return "bg-muted";
  if (n <= 2) return "bg-emerald-200 dark:bg-emerald-900";
  if (n <= 4) return "bg-emerald-400 dark:bg-emerald-700";
  return "bg-emerald-600 dark:bg-emerald-500";
}
