import type { NavView } from "@/lib/nav-store";
import type { SuggestionItem } from "@/lib/suggestion-votes-store";
import {
  CLEAN_SUGGESTION_CATEGORIES,
  SURVEY_POSITIVE_TAGS,
  parseSuggestionCategory,
  type SuggestionCategoryId,
} from "./feedback/feedback-helpers";

export {
  CLEAN_SUGGESTION_CATEGORIES,
  SURVEY_CONSTRUCTIVE_TAGS,
  SURVEY_POSITIVE_TAGS,
  computeSuggestionTabCounts,
  findSimilarSuggestions,
  formatRelativeFaDate,
  getSurveyTagsForScore,
  parseSuggestionCategory,
  resolveWhatsNewTarget,
  type ParsedSuggestionCategory,
  type SuggestionCategoryId,
  type SuggestionCategoryMeta,
  type SuggestionTabCounts,
  type WhatsNewTargetMeta,
} from "./feedback/feedback-helpers";

export const OPEN_SURVEY_EVENT = "visionone:open-survey";
export const SURVEY_UPDATED_EVENT = "visionone:survey-updated";

export const SURVEY_QUICK_TAGS: readonly string[] = SURVEY_POSITIVE_TAGS;

export type SuggestionSortTabId = "popular" | "newest" | "mine";

export const SUGGESTION_SORT_TABS: readonly { id: SuggestionSortTabId; label: string }[] = [
  { id: "popular", label: "محبوب‌ترین" },
  { id: "newest", label: "جدیدترین" },
  { id: "mine", label: "رأی‌های من" },
];

export const SUGGESTION_CATEGORY_TAGS: readonly { id: SuggestionCategoryId; label: string; prefix: string }[] =
  CLEAN_SUGGESTION_CATEGORIES;

export function filterAndSortSuggestions(
  items: readonly SuggestionItem[],
  myVotes: readonly string[],
  sortBy: SuggestionSortTabId,
  query = "",
  categoryId: SuggestionCategoryId | "all" = "all",
): SuggestionItem[] {
  const voteSet = new Set(myVotes);
  const q = query.trim().toLowerCase();

  let list = items.filter((item) => {
    if (sortBy === "mine" && !voteSet.has(item.id) && !item.isMine) return false;
    if (categoryId !== "all" && parseSuggestionCategory(item.text).categoryId !== categoryId) {
      return false;
    }
    if (q.length >= 2 && !item.text.toLowerCase().includes(q)) return false;
    return true;
  });

  list = [...list].sort((a, b) => {
    if (sortBy === "newest") {
      return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
    }
    if (b.votes !== a.votes) return b.votes - a.votes;
    return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
  });

  return list;
}

export function applyCategoryTagToDraft(
  currentText: string,
  prefix: string,
  maxLen = 140,
): string {
  const cleanPrefix = prefix.trim() + " ";
  const stripped = currentText.replace(/^\[[^\]]+\]\s*/, "").trim();
  if (currentText.startsWith(cleanPrefix)) {
    return stripped.slice(0, maxLen);
  }
  const combined = stripped ? `${cleanPrefix}${stripped}` : cleanPrefix;
  return combined.slice(0, maxLen);
}

export function appendSurveyQuickTag(
  currentText: string,
  tag: string,
  maxLen = 200,
): string {
  const trimmed = currentText.trim();
  if (trimmed.includes(tag)) return currentText;
  const next = trimmed ? `${trimmed} · ${tag}` : tag;
  return next.slice(0, maxLen);
}

export interface WhatsNewActionMeta {
  label: string;
  view: NavView;
}

const WHATS_NEW_ACTIONS: Record<string, WhatsNewActionMeta> = {
  "2026-12-24": { label: "باز کردن دیکشنری جامع", view: "dict" },
  "2026-10-28": { label: "مشاهده داستان‌ها و متن‌ها", view: "texts" },
  "2026-11-13": { label: "ورود به آزمایشگاه بازی‌ها", view: "games" },
  "2026-11-12": { label: "مشاهده تخته پیشنهادها و جوایز", view: "rewards" },
  "2026-11-11": { label: "شروع مرور هوشمند امروز", view: "review" },
  "2026-11-10": { label: "باز کردن دفتر خطاها", view: "notebook" },
  "2026-11-05": { label: "ورود به کلاس مجازی", view: "class" },
  "2026-11-04": { label: "گفت‌وگو با دستیار هوشمند", view: "tutor" },
  "2026-10-11": { label: "شروع بازی‌ها و دوئل", view: "games" },
  "2026-09-25": { label: "مشاهده فهرست درس‌ها", view: "contents" },
};

export function resolveWhatsNewAction(entryId: string): WhatsNewActionMeta | null {
  return WHATS_NEW_ACTIONS[entryId] ?? null;
}
