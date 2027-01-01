import { DEFAULT_BOOK_ID } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";
import type { NavView } from "@/lib/nav-store";
import type { SuggestionItem } from "@/lib/suggestion-votes-store";

export type SuggestionCategoryId = "games" | "content" | "ai" | "ux";

export interface SuggestionCategoryMeta {
  id: SuggestionCategoryId;
  label: string;
  prefix: string;
}

export const CLEAN_SUGGESTION_CATEGORIES: readonly SuggestionCategoryMeta[] = [
  { id: "games", label: "بازی‌ها", prefix: "[بازی‌ها] " },
  { id: "content", label: "درس و واژه", prefix: "[درس و واژه] " },
  { id: "ai", label: "هوش مصنوعی", prefix: "[هوش مصنوعی] " },
  { id: "ux", label: "ظاهر و UX", prefix: "[ظاهر و UX] " },
];

export interface WhatsNewTargetMeta {
  label: string;
  view: NavView;
  targetBookId: BookId | null;
}

const HILL_BOOK_IDS: readonly BookId[] = ["hill-intro", "hill-elem", "hill-inter", "hill-adv"];

const BASE_TARGETS: Record<string, { label: string; view: NavView; preferredBookId?: BookId; bookOptional?: boolean }> = {
  "2026-12-24": { label: "باز کردن دیکشنری جامع", view: "dict" },
  "2026-10-28": { label: "مشاهده داستان‌ها و متن‌ها", view: "texts", preferredBookId: "hill-adv" },
  "2026-11-13": { label: "ورود به آزمایشگاه بازی‌ها", view: "games" },
  "2026-11-12": { label: "مشاهده تخته پیشنهادها و جوایز", view: "rewards", bookOptional: true },
  "2026-11-11": { label: "شروع مرور هوشمند امروز", view: "review" },
  "2026-11-10": { label: "باز کردن دفتر خطاها", view: "notebook" },
  "2026-11-05": { label: "ورود به کلاس مجازی", view: "class" },
  "2026-11-04": { label: "گفت‌وگو با دستیار هوشمند", view: "tutor" },
  "2026-10-11": { label: "شروع بازی‌ها و دوئل", view: "games" },
  "2026-09-25": { label: "مشاهده فهرست درس‌ها", view: "contents" },
};

/**
 * تعیین نمای هدف و کتاب ایمن برای هر کارت «تازه‌ها».
 * از باگ صفحه خالی هنگام کلیک روی قفسه کتاب (activeBookId === null) جلوگیری می‌کند.
 */
export function resolveWhatsNewTarget(
  entryId: string,
  activeBookId: BookId | null,
): WhatsNewTargetMeta | null {
  const meta = BASE_TARGETS[entryId];
  if (!meta) return null;
  if (meta.bookOptional) {
    return { label: meta.label, view: meta.view, targetBookId: activeBookId };
  }
  if (meta.preferredBookId === "hill-adv") {
    const keepHill = activeBookId && HILL_BOOK_IDS.includes(activeBookId) ? activeBookId : "hill-adv";
    return { label: meta.label, view: meta.view, targetBookId: keepHill };
  }
  return {
    label: meta.label,
    view: meta.view,
    targetBookId: activeBookId ?? meta.preferredBookId ?? DEFAULT_BOOK_ID,
  };
}

export interface ParsedSuggestionCategory {
  categoryId: SuggestionCategoryId | null;
  categoryLabel: string | null;
  cleanText: string;
}

/** استخراج تمیز تگ قدیمی `[دسته]` از ابتدای متن پیشنهاد برای نمایش ساخت‌یافته بدون براکت خام */
export function parseSuggestionCategory(text: string): ParsedSuggestionCategory {
  const trimmed = text.trim();
  const match = trimmed.match(/^\[([^\]]+)\]\s*(.*)$/);
  if (!match) return { categoryId: null, categoryLabel: null, cleanText: trimmed };
  const rawLabel = match[1].trim();
  const body = match[2].trim() || trimmed;
  const found = CLEAN_SUGGESTION_CATEGORIES.find(
    (c) => c.label === rawLabel || rawLabel.includes(c.label),
  );
  return {
    categoryId: found?.id ?? null,
    categoryLabel: found?.label ?? rawLabel,
    cleanText: body,
  };
}

function normalizeFaSearch(s: string): string {
  return s
    .replace(/^\[[^\]]+\]\s*/, "")
    .replace(/[يی]/g, "ی")
    .replace(/[كک]/g, "ک")
    .replace(/[\u200c\s]+/g, " ")
    .trim()
    .toLowerCase();
}

/** یافتن پیشنهادهای مشابه زنده حین تایپ کاربر (برای جلوگیری از ثبت تکراری) */
export function findSimilarSuggestions(
  items: readonly SuggestionItem[],
  draft: string,
  limit = 3,
): SuggestionItem[] {
  const normDraft = normalizeFaSearch(draft);
  if (normDraft.length < 3) return [];
  const tokens = normDraft.split(" ").filter((t) => t.length >= 2);
  if (tokens.length === 0) return [];

  const scored: { item: SuggestionItem; score: number }[] = [];
  for (const item of items) {
    const normItem = normalizeFaSearch(item.text);
    if (!normItem) continue;
    let score = 0;
    if (normItem.includes(normDraft)) score += 10;
    for (const tok of tokens) {
      if (normItem.includes(tok)) score += tok.length >= 4 ? 3 : 2;
    }
    if (score >= 3) scored.push({ item, score });
  }
  return scored
    .sort((a, b) => (b.score !== a.score ? b.score - a.score : b.item.votes - a.item.votes))
    .slice(0, limit)
    .map((s) => s.item);
}

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
function toFaNum(n: number): string {
  return String(Math.max(0, Math.floor(n))).replace(/\d/g, (d) => FA_DIGITS[Number(d)] ?? d);
}

/** تبدیل تاریخ ISO به برچسب زمان نسبی فارسی */
export function formatRelativeFaDate(iso: string, nowMs = Date.now()): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "";
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 60) return "همین الان";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${toFaNum(diffMin)} دقیقه پیش`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${toFaNum(diffHr)} ساعت پیش`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${toFaNum(diffDay)} روز پیش`;
  const diffMonth = Math.floor(diffDay / 30);
  if (diffMonth < 12) return `${toFaNum(diffMonth)} ماه پیش`;
  return `${toFaNum(Math.floor(diffMonth / 12))} سال پیش`;
}

export const SURVEY_CONSTRUCTIVE_TAGS: readonly string[] = [
  "نیاز به توضیح بیشتر",
  "گزارش خطا یا کندی",
  "تست و تمرین بیشتر",
  "بهبود نمایش موبایل",
];

export const SURVEY_POSITIVE_TAGS: readonly string[] = [
  "بازی‌های جذاب",
  "تلفظ و گفتار عالی",
  "واژگان و تصاویر",
  "فلش‌کارت و مرور هوشمند",
];

/** چیپ‌های بازخورد تطبیقی بر اساس امتیاز انتخاب‌شده (سازنده برای ۱–۳، مثبت برای ۴–۵) */
export function getSurveyTagsForScore(score: number): readonly string[] {
  if (score >= 1 && score <= 3) return SURVEY_CONSTRUCTIVE_TAGS;
  return SURVEY_POSITIVE_TAGS;
}

export interface SuggestionTabCounts {
  popular: number;
  newest: number;
  mine: number;
}

/** محاسبه شمارنده زنده تب‌های مرتب‌سازی تخته پیشنهادها */
export function computeSuggestionTabCounts(
  items: readonly SuggestionItem[],
  myVotes: readonly string[],
): SuggestionTabCounts {
  const voteSet = new Set(myVotes);
  let mine = 0;
  for (const item of items) {
    if (voteSet.has(item.id) || item.isMine) mine += 1;
  }
  return { popular: items.length, newest: items.length, mine };
}
