import type { DictEntry, Reading } from "@/data/types";
import { resolveExampleTranslationFa } from "@/data/dictionary-examples";
import { normFa, PERSIAN_RE } from "./local-aggregator-suggest";
import type { CefrLevel } from "./types";
import { classifyDictPos, type DictPosCategory, type DictSortMode } from "@/components/book/dictionary/dictionary-helpers";
import { cleanHeadword } from "../word-clean";

export type DictStudyFilter = "all" | "learned" | "reviewing" | "starred";
export type DictCefrFilter = CefrLevel | "all";

export const DICT_CEFR_OPTIONS: readonly { id: DictCefrFilter; label: string }[] = [
  { id: "all", label: "همه سطوح CEFR" },
  { id: "A1", label: "A1" },
  { id: "A2", label: "A2" },
  { id: "B1", label: "B1" },
  { id: "B2", label: "B2" },
  { id: "C1", label: "C1" },
  { id: "C2", label: "C2" },
] as const;

export const DICT_STUDY_OPTIONS: readonly { id: DictStudyFilter; label: string }[] = [
  { id: "all", label: "همه وضعیت‌ها" },
  { id: "learned", label: "یادگرفته" },
  { id: "reviewing", label: "در حال مرور" },
  { id: "starred", label: "ستاره‌دار" },
] as const;

const WORD_TOKEN_RE = /[a-z]{2,}/g;

/** استخراج مجموعهٔ واژه‌هایی که در پاراگراف‌های دوزبانهٔ واقعی ریدینگ کتاب حضور دارند */
export function buildBilingualWordSet(readings: readonly Reading[]): Set<string> {
  const out = new Set<string>();
  for (const r of readings) {
    for (const p of r.paragraphs) {
      if (!p.en || !p.fa || !PERSIAN_RE.test(p.fa)) continue;
      for (const tok of p.en.toLowerCase().match(WORD_TOKEN_RE) ?? []) {
        out.add(tok);
        if (tok.length > 4 && tok.endsWith("ing")) out.add(tok.slice(0, -3));
        else if (tok.length > 4 && tok.endsWith("ed")) { out.add(tok.slice(0, -2)); out.add(tok.slice(0, -1)); }
        else if (tok.length > 4 && tok.endsWith("es")) out.add(tok.slice(0, -2));
        else if (tok.length > 3 && tok.endsWith("s")) out.add(tok.slice(0, -1));
      }
    }
  }
  return out;
}

export interface AdvancedDictFilter {
  query: string;
  lesson: number | "all";
  pos: DictPosCategory;
  sortBy: DictSortMode;
  cefr: DictCefrFilter;
  bilingualOnly: boolean;
  examFreqOnly?: boolean;
  studyFilter: DictStudyFilter;
  wordListId?: string;
  cefrMap?: ReadonlyMap<string, CefrLevel>;
  bilingualWords?: ReadonlySet<string>;
  resolveExampleFa?: (en: string) => string | undefined;
  isExamFrequent?: (word: string) => boolean;
  isInWordList?: (word: string) => boolean;
  isLearned?: (word: string) => boolean;
  isReviewing?: (word: string) => boolean;
  isStarred?: (word: string) => boolean;
}

/** فیلتر ترکیبی پیشرفته (نوع کلمه، CEFR، مثال دوزبانه، وضعیت یادگیری و جست‌وجوی نرمال‌شدهٔ دوزبانه) */
export function filterAndSortBookDictionaryAdvanced(
  entries: readonly DictEntry[],
  filter: AdvancedDictFilter,
): DictEntry[] {
  const rawQ = filter.query.trim();
  const isFaQ = PERSIAN_RE.test(rawQ);
  const qEn = rawQ.toLowerCase();
  const qFa = isFaQ ? normFa(rawQ) : "";

  const getExFa = filter.resolveExampleFa ?? resolveExampleTranslationFa;

  const out = entries.filter((d) => {
    const cleanKey = (cleanHeadword(d.word) || d.word).toLowerCase();
    if (filter.lesson !== "all" && d.lesson !== filter.lesson) return false;
    if (filter.pos !== "all" && classifyDictPos(d.pos) !== filter.pos) return false;
    if (filter.cefr !== "all" && filter.cefrMap?.get(cleanKey) !== filter.cefr) return false;
    if (filter.bilingualOnly) {
      const hasBilingualEx = d.examples.some((ex) => PERSIAN_RE.test(ex) || Boolean(getExFa(ex)));
      const inBilingualReading = Boolean(filter.bilingualWords?.has(cleanKey));
      if (!hasBilingualEx && !inBilingualReading) return false;
    }
    if (filter.examFreqOnly && !filter.isExamFrequent?.(d.word) && !filter.isExamFrequent?.(cleanKey)) return false;
    if (filter.studyFilter === "learned" && !filter.isLearned?.(d.word) && !filter.isLearned?.(cleanKey)) return false;
    if (filter.studyFilter === "reviewing" && !filter.isReviewing?.(d.word) && !filter.isReviewing?.(cleanKey)) return false;
    if (filter.studyFilter === "starred" && !filter.isStarred?.(d.word) && !filter.isStarred?.(cleanKey)) return false;
    if (filter.wordListId && filter.wordListId !== "all" && !filter.isInWordList?.(d.word) && !filter.isInWordList?.(cleanKey)) return false;
    if (!rawQ) return true;
    if (isFaQ) {
      return (
        normFa(d.definition).includes(qFa) ||
        d.examples.some((ex) => normFa(ex).includes(qFa) || normFa(getExFa(ex) ?? "").includes(qFa))
      );
    }
    return (
      d.word.toLowerCase().includes(qEn) ||
      d.definition.toLowerCase().includes(qEn) ||
      d.pos.toLowerCase().includes(qEn) ||
      d.phonetic.toLowerCase().includes(qEn)
    );
  });

  if (filter.sortBy === "alpha") {
    return [...out].sort((a, b) => a.word.localeCompare(b.word, "en", { sensitivity: "base" }));
  }
  return [...out].sort((a, b) => a.lesson - b.lesson || a.word.localeCompare(b.word, "en"));
}

function damerauDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i]![0] = i;
  for (let j = 0; j <= n; j++) dp[0]![j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(dp[i - 1]![j]! + 1, dp[i]![j - 1]! + 1, dp[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2]![j - 2]! + 1);
      }
      dp[i]![j] = best;
    }
  }
  return dp[m]![n]!;
}

/** پیشنهاد املایی هوشمند («آیا منظورت ... بود؟») برای اشتباهات تایپی انگلیسی و جست‌وجوی نزدیک فارسی */
export function suggestFuzzyBookMatches(
  entries: readonly DictEntry[],
  rawQuery: string,
  limit = 3,
): string[] {
  const q = rawQuery.trim();
  if (q.length < 2) return [];
  const seen = new Set<string>();

  if (PERSIAN_RE.test(q)) {
    const tokens = normFa(q).split(" ").filter((t) => t.length >= 2);
    if (!tokens.length) return [];
    const hits: { word: string; score: number }[] = [];
    for (const e of entries) {
      const def = normFa(e.definition);
      const key = e.word.toLowerCase();
      if (seen.has(key)) continue;
      const score = tokens.reduce((acc, tok) => acc + (def.includes(tok) ? 1 : 0), 0);
      if (score > 0) { seen.add(key); hits.push({ word: e.word, score }); }
    }
    return hits.sort((a, b) => b.score - a.score || a.word.length - b.word.length).slice(0, limit).map((h) => h.word);
  }

  const target = (cleanHeadword(q) || q).toLowerCase();
  if (target.length < 3) return [];
  const maxDist = target.length >= 5 ? 2 : 1;
  const scored: { word: string; dist: number }[] = [];
  for (const e of entries) {
    const cand = (cleanHeadword(e.word) || e.word).toLowerCase();
    if (!cand || cand === target || seen.has(cand)) continue;
    const dist = damerauDistance(target, cand);
    if (dist <= maxDist) { seen.add(cand); scored.push({ word: e.word, dist }); }
  }
  return scored.sort((a, b) => a.dist - b.dist || a.word.length - b.word.length).slice(0, limit).map((h) => h.word);
}
