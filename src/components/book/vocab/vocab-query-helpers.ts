import type { VocabEntry } from "@/data/types";
import type { SrsItem } from "@/lib/srs-store";
import type { VocabPosFilter, VocabSortMode } from "@/lib/vocab-prefs-store";
import { cleanHeadword, extractInlinePos } from "@/lib/word-clean";
import { normFa } from "@/lib/dictionary/local-aggregator-suggest";
import { classifyDictPos } from "../dictionary/dictionary-helpers";

export type VocabStatusFilter = "all" | "unlearned" | "learned" | "starred" | "shared" | "due" | "noted" | "hard";

export interface VocabStatusCounts {
  all: number;
  unlearned: number;
  learned: number;
  starred: number;
  shared?: number;
  due?: number;
  noted?: number;
  hard?: number;
}

export interface VocabSmartCallbacks {
  hasNote?: (word: string) => boolean;
  getSrs?: (word: string) => SrsItem | undefined;
  now?: number;
}

export const VOCAB_SORT_OPTIONS: readonly { id: VocabSortMode; label: string }[] = [
  { id: "lesson", label: "ترتیب کتاب" },
  { id: "unlearned-first", label: "یادگرفته‌نشده اول" },
  { id: "starred-first", label: "نشان‌شده اول" },
  { id: "due-soon", label: "زمان مرور بعدی" },
  { id: "most-errors", label: "بیشترین خطا" },
  { id: "alpha", label: "الفبایی A→Z" },
] as const;

export const VOCAB_POS_OPTIONS: readonly { id: VocabPosFilter; label: string }[] = [
  { id: "all", label: "همه نقش‌ها" },
  { id: "noun", label: "اسم (n.)" },
  { id: "verb", label: "فعل (v.)" },
  { id: "adj", label: "صفت (adj.)" },
  { id: "adv", label: "قید (adv.)" },
] as const;

const isDueItem = (item: SrsItem | undefined, now: number) =>
  Boolean(item && item.reps > 0 && item.dueAt <= now);

const isHardItem = (item: SrsItem | undefined) =>
  Boolean(item && (item.wrong > 0 || item.lapses > 0 || item.lastGrade === 0));

/** محاسبهٔ شمارندهٔ زندهٔ هر فیلتر وضعیت تسلط و صف‌های هوشمند روی واژگان محدودهٔ انتخابی */
export function computeVocabStatusCounts(
  words: readonly VocabEntry[],
  isLearned: (word: string) => boolean,
  hasStar: (word: string) => boolean,
  isShared?: (word: string) => boolean,
  smart?: VocabSmartCallbacks,
): VocabStatusCounts {
  let learned = 0;
  let starred = 0;
  let shared = 0;
  let due = 0;
  let noted = 0;
  let hard = 0;
  const now = smart?.now ?? 0;

  for (const w of words) {
    if (isLearned(w.word)) learned += 1;
    if (hasStar(w.word)) starred += 1;
    if (isShared?.(w.word)) shared += 1;
    if (smart?.hasNote?.(w.word)) noted += 1;
    const srs = smart?.getSrs?.(w.word);
    if (isDueItem(srs, now)) due += 1;
    if (isHardItem(srs)) hard += 1;
  }
  return {
    all: words.length,
    unlearned: Math.max(0, words.length - learned),
    learned,
    starred,
    ...(isShared ? { shared } : {}),
    ...(smart ? { due, noted, hard } : {}),
  };
}

/** فیلتر خالص واژگان بر اساس وضعیت تسلط، صف هوشمند و عبارت جست‌وجوی نرمال‌شده */
export function filterVocabEntries(
  words: readonly VocabEntry[],
  rawQuery: string,
  statusFilter: VocabStatusFilter,
  isLearned: (word: string) => boolean,
  hasStar: (word: string) => boolean,
  isShared?: (word: string) => boolean,
  smart?: VocabSmartCallbacks,
): VocabEntry[] {
  const now = smart?.now ?? 0;
  const byStatus = words.filter((w) => {
    if (statusFilter === "unlearned") return !isLearned(w.word);
    if (statusFilter === "learned") return isLearned(w.word);
    if (statusFilter === "starred") return hasStar(w.word);
    if (statusFilter === "shared") return isShared ? isShared(w.word) : false;
    if (statusFilter === "due") return isDueItem(smart?.getSrs?.(w.word), now);
    if (statusFilter === "noted") return Boolean(smart?.hasNote?.(w.word));
    if (statusFilter === "hard") return isHardItem(smart?.getSrs?.(w.word));
    return true;
  });
  const q = rawQuery.trim().toLowerCase();
  if (!q) return byStatus;
  const qFa = normFa(rawQuery);
  return byStatus.filter(
    (w) =>
      w.word.toLowerCase().includes(q) ||
      normFa(w.meaning).includes(qFa) ||
      (w.pos ?? "").toLowerCase().includes(q),
  );
}

export interface VocabQueryOptions {
  query: string;
  statusFilter: VocabStatusFilter;
  posFilter: VocabPosFilter;
  sortBy: VocabSortMode;
  isLearned: (word: string) => boolean;
  hasStar: (word: string) => boolean;
  isShared?: (word: string) => boolean;
  smart?: VocabSmartCallbacks;
}

/** موتور پرس‌وجوی ترکیبی کاوشگر واژگان: فیلتر وضعیت + صف هوشمند + نقش دستوری + ۶ حالت مرتب‌سازی */
export function queryVocabEntries(words: readonly VocabEntry[], opts: VocabQueryOptions): VocabEntry[] {
  const base = filterVocabEntries(words, opts.query, opts.statusFilter, opts.isLearned, opts.hasStar, opts.isShared, opts.smart);
  const byPos =
    opts.posFilter === "all"
      ? base
      : base.filter((w) => classifyDictPos(extractInlinePos(w.word, w.pos) ?? "") === opts.posFilter);

  if (opts.sortBy === "lesson") return byPos;
  if (opts.sortBy === "alpha") return [...byPos].sort((a, b) => a.word.localeCompare(b.word, "en", { sensitivity: "base" }));
  if (opts.sortBy === "unlearned-first") return [...byPos].sort((a, b) => Number(opts.isLearned(a.word)) - Number(opts.isLearned(b.word)));
  if (opts.sortBy === "starred-first") return [...byPos].sort((a, b) => Number(opts.hasStar(b.word)) - Number(opts.hasStar(a.word)));
  if (opts.sortBy === "due-soon") {
    return [...byPos].sort((a, b) => {
      const da = opts.smart?.getSrs?.(a.word)?.dueAt ?? Number.POSITIVE_INFINITY;
      const db = opts.smart?.getSrs?.(b.word)?.dueAt ?? Number.POSITIVE_INFINITY;
      return da - db;
    });
  }
  return [...byPos].sort((a, b) => {
    const sa = opts.smart?.getSrs?.(a.word);
    const sb = opts.smart?.getSrs?.(b.word);
    const ea = sa?.wrong ?? sa?.lapses ?? 0;
    const eb = sb?.wrong ?? sb?.lapses ?? 0;
    if (eb !== ea) return eb - ea;
    return (sa?.box ?? 99) - (sb?.box ?? 99);
  });
}

/** یافتن واژهٔ هدف (مترادف/هم‌نشین) داخل لیست واژگان کتاب فعال برای پرش درون‌صفحه‌ای */
export function findVocabEntryByTarget(words: readonly VocabEntry[], target: string): VocabEntry | undefined {
  const key = cleanHeadword(target).toLowerCase() || target.trim().toLowerCase();
  if (!key) return undefined;
  return words.find((w) => (cleanHeadword(w.word).toLowerCase() || w.word.toLowerCase()) === key);
}
