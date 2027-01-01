import type { DictEntry, VocabEntry } from "@/data/types";
import { cleanHeadword } from "@/lib/word-clean";

export type DictPosCategory = "all" | "noun" | "verb" | "adj" | "adv";
export type DictSortMode = "lesson" | "alpha";

export const DICT_POS_OPTIONS: readonly { id: DictPosCategory; label: string }[] = [
  { id: "all", label: "همه نقش‌ها" },
  { id: "noun", label: "اسم (n.)" },
  { id: "verb", label: "فعل (v.)" },
  { id: "adj", label: "صفت (adj.)" },
  { id: "adv", label: "قید (adv.)" },
] as const;

const FALLBACK_SAMPLES = ["protect", "nature", "healthy", "future", "friend", "محافظت"] as const;

/** دسته‌بندی استاندارد نقش دستوری (Part of Speech) مدخل دیکشنری */
export function classifyDictPos(rawPos: string): Exclude<DictPosCategory, "all"> | "other" {
  const norm = (rawPos || "").trim().toLowerCase();
  if (!norm) return "other";
  if (norm === "adv" || norm === "adverb" || norm.startsWith("adv.") || norm.includes("قید")) return "adv";
  if (norm === "adj" || norm === "adjective" || norm.startsWith("adj.") || norm.includes("صفت")) return "adj";
  if (norm === "v" || norm === "verb" || norm.startsWith("v.") || norm.includes("phrasal verb") || norm.includes("فعل")) {
    return "verb";
  }
  if (norm === "n" || norm === "noun" || norm.startsWith("n.") || norm.includes("اسم")) return "noun";
  return "other";
}

/** استخراج لیست مرتب‌شده شماره درس‌های موجود در دیکشنری کتاب */
export function extractDictLessons(entries: readonly DictEntry[]): number[] {
  const set = new Set<number>();
  for (const entry of entries) {
    if (typeof entry.lesson === "number" && Number.isFinite(entry.lesson) && entry.lesson > 0) {
      set.add(entry.lesson);
    }
  }
  return [...set].sort((a, b) => a - b);
}

/** فیلتر چندبعدی (جستجوی متنی + درس + نقش دستوری) و مرتب‌سازی مدخل‌های دیکشنری کتاب */
export function filterAndSortBookDictionary(
  entries: readonly DictEntry[],
  filter: {
    query: string;
    lesson: number | "all";
    pos: DictPosCategory;
    sortBy: DictSortMode;
  },
): DictEntry[] {
  const q = filter.query.trim().toLowerCase();
  const out = entries.filter((d) => {
    if (filter.lesson !== "all" && d.lesson !== filter.lesson) return false;
    if (filter.pos !== "all" && classifyDictPos(d.pos) !== filter.pos) return false;
    if (!q) return true;
    return (
      d.word.toLowerCase().includes(q) ||
      d.definition.toLowerCase().includes(q) ||
      d.pos.toLowerCase().includes(q) ||
      d.phonetic.toLowerCase().includes(q)
    );
  });

  if (filter.sortBy === "alpha") {
    return [...out].sort((a, b) => a.word.localeCompare(b.word, "en", { sensitivity: "base" }));
  }
  return [...out].sort((a, b) => a.lesson - b.lesson || a.word.localeCompare(b.word, "en"));
}

/** گام‌برداری چرخشی بین پیشنهادهای زنده با کلیدهای ArrowDown / ArrowUp */
export function stepSuggestionIndex(current: number, total: number, delta: 1 | -1): number {
  if (total <= 0) return -1;
  if (current < 0) return delta > 0 ? 0 : total - 1;
  return (current + delta + total) % total;
}

/**
 * استخراج هوشمند نمونه واژه‌های پیشنهادی متناسب با کتاب فعال (۵ واژه انگلیسی از درس‌های مختلف + ۱ معادل فارسی).
 * جایگزین آرایهٔ هاردکد Vision-1 در نوار جست‌وجوی دیکشنری جامع (فاز ۳-۴).
 */
export function pickBookSampleWords(
  dictEntries: readonly DictEntry[],
  vocabEntries: readonly VocabEntry[] = [],
  limit = 6,
): string[] {
  if (limit <= 0) return [];
  const englishTarget = Math.max(1, limit - 1);
  const picked: string[] = [];
  const seen = new Set<string>();

  const pushWord = (raw: string) => {
    const clean = (cleanHeadword(raw) || raw).trim();
    if (!clean || clean.length < 3 || clean.length > 22) return;
    const norm = clean.toLowerCase();
    if (seen.has(norm)) return;
    seen.add(norm);
    picked.push(clean);
  };

  const sourceList = vocabEntries.length > 0 ? vocabEntries : dictEntries;
  if (sourceList.length > 0) {
    const step = Math.max(1, Math.floor(sourceList.length / (englishTarget + 1)));
    for (let i = 0; i < sourceList.length && picked.length < englishTarget; i += step) {
      pushWord(sourceList[i].word);
    }
    for (let i = 0; i < sourceList.length && picked.length < englishTarget; i += 1) {
      pushWord(sourceList[i].word);
    }
  }

  if (picked.length < limit && vocabEntries.length > 0) {
    for (const v of vocabEntries) {
      const firstMeaning = v.meaning.split(/[،,/]/)[0]?.trim() ?? "";
      if (firstMeaning.length >= 2 && firstMeaning.length <= 16 && !seen.has(firstMeaning)) {
        seen.add(firstMeaning);
        picked.push(firstMeaning);
        break;
      }
    }
  }

  return picked.length > 0 ? picked.slice(0, limit) : [...FALLBACK_SAMPLES].slice(0, limit);
}

/** نگاشت شفاف خطای درخواست تکمیل هوشمند (AI Enrich) به پیام فارسی قابل اقدام */
export function resolveDictEnrichError(status: number | null, serverError?: string): string {
  const trimmed = serverError?.trim();
  if (trimmed) return trimmed;
  if (status === 429) {
    return "سقف درخواست تکمیل هوشمند پر شده است؛ کمی بعد دوباره تلاش کنید.";
  }
  if (status !== null && status >= 500) {
    return "سرویس تکمیل هوشمند موقتاً در دسترس نیست؛ لطفاً دوباره تلاش کنید.";
  }
  return "خطا در دریافت مترادف‌ها و مثال‌های تکمیلی؛ اتصال اینترنت را بررسی کرده و دوباره تلاش کنید.";
}

/** ساخت نقشهٔ سریع واژه→معنی فارسی از بانک واژگان کتاب فعال برای نمایش در لایت‌باکس دیکشنری */
export function buildVocabMeaningMap(vocabEntries: readonly VocabEntry[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const v of vocabEntries) {
    const meaning = v.meaning?.trim();
    if (!meaning) continue;
    const rawKey = v.word.trim().toLowerCase();
    const cleanKey = (cleanHeadword(v.word) || v.word).trim().toLowerCase();
    if (rawKey && !map.has(rawKey)) map.set(rawKey, meaning);
    if (cleanKey && !map.has(cleanKey)) map.set(cleanKey, meaning);
  }
  return map;
}

/** انتخاب بهترین متن معنی (ترجمهٔ فارسی کتاب یا تعریف مدخل) برای زیرنویس لایت‌باکس تصویر در گرید دیکشنری */
export function resolveDictEntryMeaningFa(
  entry: Pick<DictEntry, "word" | "definition">,
  meaningMap: ReadonlyMap<string, string>,
  isSynthesizedFromVocab: boolean,
): string | undefined {
  if (isSynthesizedFromVocab) return entry.definition?.trim() || undefined;
  const rawKey = entry.word.trim().toLowerCase();
  const cleanKey = (cleanHeadword(entry.word) || entry.word).trim().toLowerCase();
  return meaningMap.get(rawKey) || meaningMap.get(cleanKey) || entry.definition?.trim() || undefined;
}
