import { cleanHeadword } from "../word-clean";
import {
  buildStaticCollocationCandidates,
  classifySuggestionEntryKind,
  rankPersianSuggestions,
  type PersianSuggestCandidate,
} from "./persian-reverse-search";
import type { DictSuggestionItem, UniversalDictEntry } from "./types";

export const PERSIAN_RE = /[\u0600-\u06FF]/;

export interface AggregatedIndex {
  entries: Map<string, UniversalDictEntry>;
  aliases: Map<string, string>;
  irregularToBase: Map<string, string>;
  list: UniversalDictEntry[];
}

/** نرمال‌سازی استاندارد متن فارسی برای نمایش (حفظ نیم‌فاصلهٔ درست، یکدست‌سازی ی/ک/ه/ا و حذف اعراب اضافی) */
export function normalizeFaDisplay(raw: string): string {
  return raw
    .replace(/ي|ى/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[أإ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/\u200C{2,}/g, "\u200C")
    .replace(/\s*\u200C\s*/g, "\u200C")
    .replace(/[^\S\r\n]+/g, " ")
    .trim();
}

/** کلید جست‌وجو و تطبیق فارسی (حذف نیم‌فاصله و اعراب برای جست‌وجوی مقاوم به تایپ) */
export function normFa(raw: string): string {
  return normalizeFaDisplay(raw)
    .replace(/\u200C/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function posFamilyOf(pos: string): string {
  const p = pos.toLowerCase().replace(/[^a-z]/g, "");
  if (!p || p === "word" || p === "vocab") return "";
  if (p.startsWith("phr")) return "phr";
  if (p.startsWith("adj")) return "adj";
  if (p.startsWith("adv")) return "adv";
  if (p.startsWith("prep")) return "prep";
  if (p.startsWith("conj")) return "conj";
  if (p.startsWith("pron")) return "pron";
  if (p.startsWith("int")) return "int";
  if (p === "n" || p.startsWith("noun")) return "n";
  if (p === "v" || p.startsWith("verb")) return "v";
  return p;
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

function toSuggestion(entry: UniversalDictEntry, matchKind: DictSuggestionItem["matchKind"]): DictSuggestionItem {
  const first = entry.senses.find((s) => s.meaningFa) ?? entry.senses[0];
  const isCollocBook = entry.headword.includes(" ") && entry.bookOccurrences.some((o) => o.bookId === "collocations");
  return {
    headword: entry.headword,
    meaningFa: first?.meaningFa ? normalizeFaDisplay(first.meaningFa) : first?.definitionEn || "",
    pos: first?.pos,
    phonetic: entry.phoneticUk || entry.phoneticUs,
    cefr: entry.cefr,
    thumbUrl: entry.thumbUrl,
    matchKind,
    entryKind: classifySuggestionEntryKind(entry.headword, first?.pos, isCollocBook),
  };
}

function collectPersianCandidates(idx: AggregatedIndex): PersianSuggestCandidate[] {
  const out: PersianSuggestCandidate[] = [];
  for (const e of idx.list) {
    const isCollocBook = e.headword.includes(" ") && e.bookOccurrences.some((o) => o.bookId === "collocations");
    const phonetic = e.phoneticUk || e.phoneticUs;
    for (const s of e.senses) {
      if (s.meaningFa) {
        const display = normalizeFaDisplay(s.meaningFa);
        out.push({
          headword: e.headword, meaningFa: display, meaningFaNorm: normFa(display),
          pos: s.pos, phonetic, cefr: e.cefr, thumbUrl: e.thumbUrl,
          entryKind: classifySuggestionEntryKind(e.headword, s.pos, isCollocBook),
        });
      }
      if (s.naturalFa) {
        const nat = normalizeFaDisplay(s.naturalFa);
        out.push({
          headword: e.headword, meaningFa: nat, meaningFaNorm: normFa(nat),
          pos: s.pos, phonetic, cefr: e.cefr, thumbUrl: e.thumbUrl,
          entryKind: classifySuggestionEntryKind(e.headword, s.pos, isCollocBook),
        });
      }
    }
    for (const col of e.collocations) {
      if (!col.meaningFa) continue;
      const colFa = normalizeFaDisplay(col.meaningFa);
      out.push({
        headword: col.phrase, meaningFa: colFa, meaningFaNorm: normFa(colFa),
        pos: "colloc.", cefr: idx.entries.get(col.phrase.toLowerCase())?.cefr ?? e.cefr,
        entryKind: "collocation",
      });
    }
  }
  out.push(...buildStaticCollocationCandidates((w) => idx.entries.get(w)?.cefr));
  return out;
}

export function suggestFromIndex(idx: AggregatedIndex, rawQuery: string, limit = 8): DictSuggestionItem[] {
  const q = rawQuery.trim();
  if (!q) return [];
  const out: DictSuggestionItem[] = [];
  const seen = new Set<string>();

  if (PERSIAN_RE.test(q)) {
    return rankPersianSuggestions(collectPersianCandidates(idx), q, limit);
  }

  const clean = cleanHeadword(q) || q.toLowerCase();
  const push = (e: UniversalDictEntry | undefined, kind: DictSuggestionItem["matchKind"]) => {
    if (!e || seen.has(e.headword) || out.length >= limit) return;
    seen.add(e.headword);
    out.push(toSuggestion(e, kind));
  };

  push(idx.entries.get(clean) ?? idx.entries.get(idx.irregularToBase.get(clean) ?? ""), "exact");
  for (const e of idx.list) {
    if (out.length >= limit) break;
    if (e.headword.startsWith(clean) && e.headword !== clean) push(e, "prefix");
  }
  if (out.length < limit && clean.length >= 3) {
    const fuzzy = idx.list
      .filter((e) => !seen.has(e.headword) && !e.headword.includes(" "))
      .map((e) => ({ e, d: damerauDistance(clean, e.headword) }))
      .filter((x) => x.d <= (clean.length >= 5 ? 2 : 1))
      .sort((a, b) => a.d - b.d || a.e.headword.length - b.e.headword.length);
    for (const { e } of fuzzy) push(e, "fuzzy");
  }
  return out;
}
