import type { BookId } from "@/data/books/types";
import type { BookSearchResult, SearchHit } from "../global-search-types";
import { NAV, type NavGroupId, type ViewId } from "./nav-config";

export type SearchTypeFilter = "all" | SearchHit["type"];
export type SearchScopeFilter = "all" | "active-book";

export const SEARCH_TYPE_FILTERS: readonly { id: SearchTypeFilter; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "vocab", label: "واژه" },
  { id: "grammar", label: "گرامر" },
  { id: "text", label: "متن و مکالمه" },
  { id: "verb", label: "فعل" },
  { id: "dict", label: "دیکشنری" },
  { id: "quiz", label: "تست" },
];

export const SUGGESTED_SEARCH_QUERIES: readonly string[] = [
  "environment", "endangered", "travel", "healthy", "dictionary", "go",
];

export const RECENT_SEARCHES_KEY = "vision-global-search-recent-v1";
const MAX_RECENT_SEARCHES = 6;

export interface PrioritizedBookSearchResult extends BookSearchResult {
  isActiveBook: boolean;
}

export interface FilteredGlobalSearchOutput {
  books: PrioritizedBookSearchResult[];
  totalHits: number;
  activeBookHitsCount: number;
  typeCounts: Record<SearchTypeFilter, number>;
}

export function filterAndPrioritizeSearchResults(
  results: readonly BookSearchResult[],
  activeBookId: BookId | null,
  scopeFilter: SearchScopeFilter,
  typeFilter: SearchTypeFilter,
): FilteredGlobalSearchOutput {
  const typeCounts: Record<SearchTypeFilter, number> = {
    all: 0, vocab: 0, grammar: 0, text: 0, verb: 0, dict: 0, quiz: 0,
  };

  let activeBookHitsCount = 0;
  for (const b of results) {
    if (activeBookId && b.id === activeBookId) activeBookHitsCount += b.hits.length;
  }

  const scopedBooks =
    scopeFilter === "active-book" && activeBookId
      ? results.filter((b) => b.id === activeBookId)
      : results;

  for (const b of scopedBooks) {
    for (const h of b.hits) {
      typeCounts.all += 1;
      typeCounts[h.type] = (typeCounts[h.type] ?? 0) + 1;
    }
  }

  const filteredBooks: PrioritizedBookSearchResult[] = [];
  let totalHits = 0;

  for (const b of scopedBooks) {
    const hits = typeFilter === "all" ? b.hits : b.hits.filter((h) => h.type === typeFilter);
    if (hits.length === 0) continue;
    filteredBooks.push({
      ...b,
      hits,
      isActiveBook: Boolean(activeBookId && b.id === activeBookId),
    });
    totalHits += hits.length;
  }

  filteredBooks.sort((a, b) => {
    if (a.isActiveBook !== b.isActiveBook) return a.isActiveBook ? -1 : 1;
    return b.hits.length - a.hits.length;
  });

  return { books: filteredBooks, totalHits, activeBookHitsCount, typeCounts };
}

export interface QuickNavCommand {
  id: ViewId;
  label: string;
  subtitle: string;
  group: NavGroupId;
  keywords: string[];
}

const STUDIO_DESCRIPTIONS: Partial<Record<ViewId, { subtitle: string; keywords: string[] }>> = {
  review: { subtitle: "مرور هوشمند SRS و واژه‌های سررسید امروز", keywords: ["srs", "review", "مرور", "حافظه"] },
  flashcards: { subtitle: "تمرین فلش‌کارت سه‌بعدی و جعبه‌های یادگیری", keywords: ["flashcard", "فلش", "تمرین", "کارت"] },
  notebook: { subtitle: "دفتر خطاها و تحلیل نقاط ضعف آزمون", keywords: ["notebook", "خطا", "اشتباه", "دفتر"] },
  games: { subtitle: "آزمایشگاه ۱۵ بازی آموزشی و دوئل آنلاین", keywords: ["game", "بازی", "دوئل", "وردل"] },
  speaking: { subtitle: "آزمایشگاه گفتار، تلفظ و مکالمه تعاملی", keywords: ["speaking", "تلفظ", "گفتار", "مکالمه"] },
  tutor: { subtitle: "معلم هوشمند، داستان‌ساز و تحلیلگر خطا", keywords: ["tutor", "ai", "معلم", "دستیار", "داستان"] },
  dict: { subtitle: "دیکشنری جامع هوشمند و واژه‌یاب ۱۱ کتاب", keywords: ["dictionary", "دیکشنری", "واژه یاب", "فرهنگ"] },
  quiz: { subtitle: "استودیو آزمون چهارگزینه‌ای و شبیه‌ساز", keywords: ["quiz", "exam", "آزمون", "تست"] },
  grammar: { subtitle: "درسنامه‌های تعاملی گرامر و نکات امتحانی", keywords: ["grammar", "گرامر", "دستور"] },
  stats: { subtitle: "کارنامه تحلیلی، نمودار پیشرفت و نشان‌ها", keywords: ["stats", "آمار", "کارنامه", "نمودار"] },
  rewards: { subtitle: "استودیو جایزه‌ها، مأموریت‌های روزانه و فروشگاه", keywords: ["rewards", "جایزه", "ماموریت", "فروشگاه"] },
  class: { subtitle: "کلاس مجازی، تکالیف و چالش زنده کلاسی", keywords: ["class", "کلاس", "معلم", "تکلیف"] },
};

const ZERO_QUERY_DEFAULT_VIEWS: readonly ViewId[] = ["review", "games", "tutor", "speaking", "notebook", "dict"];

export function matchQuickNavCommands(query: string, limit = 6): QuickNavCommand[] {
  const allCommands: QuickNavCommand[] = NAV.map((item) => {
    const meta = STUDIO_DESCRIPTIONS[item.id];
    return {
      id: item.id,
      label: item.label,
      subtitle: meta?.subtitle ?? `پرش سریع به بخش ${item.label}`,
      group: item.group,
      keywords: [item.id, item.label, ...(meta?.keywords ?? [])],
    };
  });

  const q = query.trim().toLowerCase();
  if (!q) {
    return ZERO_QUERY_DEFAULT_VIEWS.map((id) => allCommands.find((c) => c.id === id))
      .filter((c): c is QuickNavCommand => Boolean(c))
      .slice(0, limit);
  }

  return allCommands
    .filter((cmd) => cmd.keywords.some((k) => k.toLowerCase().includes(q)) || cmd.subtitle.toLowerCase().includes(q))
    .slice(0, limit);
}

export function loadRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string" && item.trim().length >= 2)
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

export function saveRecentSearch(query: string): string[] {
  const cleaned = query.trim().replace(/\s+/g, " ");
  if (cleaned.length < 2) return loadRecentSearches();
  const current = loadRecentSearches();
  const next = [cleaned, ...current.filter((item) => item.toLowerCase() !== cleaned.toLowerCase())].slice(0, MAX_RECENT_SEARCHES);
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  }
  return next;
}

export function removeRecentSearch(query: string): string[] {
  const lower = query.trim().toLowerCase();
  const next = loadRecentSearches().filter((item) => item.toLowerCase() !== lower);
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  }
  return next;
}

export function clearRecentSearches(): void {
  if (typeof window === "undefined") return;
  try { window.localStorage.removeItem(RECENT_SEARCHES_KEY); } catch { /* ignore */ }
}

export function shouldTriggerGlobalSearchSlash(
  e: { key: string; metaKey?: boolean; ctrlKey?: boolean; altKey?: boolean },
  activeTagName?: string | null,
  isContentEditable?: boolean,
): boolean {
  if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || isContentEditable) return false;
  const tag = (activeTagName ?? "").toUpperCase();
  return tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT";
}
