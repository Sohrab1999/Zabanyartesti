import type { VocabEntry } from "@/data/types";
import type { SrsItem } from "@/lib/srs-store";
import { SUGGESTED_SEARCH_QUERIES } from "./global-search-helpers";

export interface SmartSearchSuggestion {
  query: string;
  source: "srs" | "book" | "fallback";
}

function cleanSrsWordKey(rawKey: string): string {
  const cleaned = rawKey.replace(/^(verb|vocab|word):/i, "").trim();
  return cleaned;
}

/**
 * ساخت فهرست هوشمند پیشنهادهای Zero-Query:
 * ۱) حداکثر ۴ واژهٔ موعددار یا ضعیف SRS کاربر (با اولویت سررسید گذشته، خطاهای بیشتر و جعبهٔ پایین‌تر)
 * ۲) تکمیل تا سقف ۶ مورد از واژگان کتاب فعال
 * ۳) Fallback تمیز هنگام خالی بودن SRS و کتاب فعال
 */
export function buildSmartZeroQuerySuggestions(
  srsItems: Readonly<Record<string, SrsItem>>,
  activeBookVocab?: readonly Pick<VocabEntry, "word">[] | null,
  now: number = Date.now(),
  maxTotal = 6,
  maxSrs = 4,
): SmartSearchSuggestion[] {
  const out: SmartSearchSuggestion[] = [];
  const seen = new Set<string>();

  const pushUnique = (word: string, source: SmartSearchSuggestion["source"]) => {
    const trimmed = word.trim();
    if (trimmed.length < 2 || trimmed.length > 28) return false;
    const lower = trimmed.toLowerCase();
    if (seen.has(lower)) return false;
    seen.add(lower);
    out.push({ query: trimmed, source });
    return true;
  };

  // ۱) استخراج واژگان موعددار/ضعیف SRS
  const srsCandidates: Array<{ word: string; isDue: boolean; lapses: number; box: number; dueAt: number }> = [];
  for (const [key, item] of Object.entries(srsItems)) {
    if (!item || item.reps <= 0) continue;
    const isDue = item.dueAt > 0 && item.dueAt <= now;
    const isWeak = item.box <= 1 || item.lapses > 0;
    if (!isDue && !isWeak) continue;
    const word = cleanSrsWordKey(key);
    if (word.length < 2) continue;
    srsCandidates.push({ word, isDue, lapses: item.lapses, box: item.box, dueAt: item.dueAt });
  }

  srsCandidates.sort((a, b) => {
    if (a.isDue !== b.isDue) return a.isDue ? -1 : 1;
    if (a.lapses !== b.lapses) return b.lapses - a.lapses;
    if (a.box !== b.box) return a.box - b.box;
    return a.dueAt - b.dueAt;
  });

  for (const c of srsCandidates) {
    if (out.length >= Math.min(maxSrs, maxTotal)) break;
    pushUnique(c.word, "srs");
  }

  // ۲) تکمیل با نمونه واژگان کتاب فعال (توزیع‌شده در طول واژگان کتاب)
  if (out.length < maxTotal && activeBookVocab && activeBookVocab.length > 0) {
    const step = Math.max(1, Math.floor(activeBookVocab.length / (maxTotal * 2)));
    for (let i = 0; i < activeBookVocab.length && out.length < maxTotal; i += step) {
      pushUnique(activeBookVocab[i].word, "book");
    }
    for (let i = 0; i < activeBookVocab.length && out.length < maxTotal; i++) {
      pushUnique(activeBookVocab[i].word, "book");
    }
  }

  // ۳) Fallback ثابت در نبود کتاب فعال یا کافی نبودن واژگان
  for (const fallbackWord of SUGGESTED_SEARCH_QUERIES) {
    if (out.length >= maxTotal) break;
    pushUnique(fallbackWord, "fallback");
  }

  return out;
}
