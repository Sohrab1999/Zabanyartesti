/**
 * موتور جست‌وجو و پیشنهاد آفلاین روی بستهٔ فشردهٔ ۱۱ کتاب (فاز ۶ — گام ۶.۱).
 * قابل اجرا هم در مرورگر (جست‌وجوی آفلاین بدون اینترنت) و هم در سرور (FastSuggest سریع).
 */
import { cleanHeadword } from "../word-clean";
import type { CompactOfflineBundle, CompactOfflineRow } from "./compact-index-codec";
import { PERSIAN_RE, normFa } from "./local-aggregator-suggest";
import {
  buildStaticCollocationCandidates,
  classifySuggestionEntryKind,
  rankPersianSuggestions,
  type PersianSuggestCandidate,
} from "./persian-reverse-search";
import type { CefrLevel, DictSuggestionEntryKind, DictSuggestionItem, UniversalDictEntry } from "./types";

export interface OfflineIndexItem {
  row: CompactOfflineRow;
  headword: string;
  meaningFa: string;
  meaningFaNorm: string;
  pos?: string;
  phonetic?: string;
  cefr?: CefrLevel;
  entryKind: DictSuggestionEntryKind;
}

export interface DecodedOfflineBundle {
  books: [string, string][];
  byHead: Map<string, OfflineIndexItem>;
  aliases: Map<string, string>;
  irregularToBase: Map<string, string>;
  list: OfflineIndexItem[];
  persianCandidates: PersianSuggestCandidate[];
}

function damerau(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i]![0] = i;
  for (let j = 0; j <= n; j++) dp[0]![j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      let best = Math.min(dp[i - 1]![j]! + 1, dp[i]![j - 1]! + 1, dp[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) best = Math.min(best, dp[i - 2]![j - 2]! + 1);
      dp[i]![j] = best;
    }
  }
  return dp[m]![n]!;
}

export function decodeCompactOfflineBundle(bundle: CompactOfflineBundle): DecodedOfflineBundle {
  const byHead = new Map<string, OfflineIndexItem>();
  const collocBookIdx = bundle.b.findIndex(([id]) => id === "collocations");
  const list: OfflineIndexItem[] = new Array(bundle.e.length);
  const persianCandidates: PersianSuggestCandidate[] = [];

  for (let i = 0; i < bundle.e.length; i++) {
    const row = bundle.e[i]!;
    const headword = row[0];
    const meaningFa = row[1];
    const pos = row[2] || undefined;
    const phonetic = row[3] || row[4] || undefined;
    const cefr = (row[5] || undefined) as CefrLevel | undefined;
    const isColloc = collocBookIdx >= 0 && headword.includes(" ") && row[9].includes(collocBookIdx);
    const entryKind = classifySuggestionEntryKind(headword, pos, isColloc);
    const meaningFaNorm = meaningFa ? normFa(meaningFa) : "";
    const item: OfflineIndexItem = { row, headword, meaningFa, meaningFaNorm, pos, phonetic, cefr, entryKind };
    byHead.set(headword, item);
    list[i] = item;
    if (meaningFaNorm) persianCandidates.push(item);
  }

  persianCandidates.push(...buildStaticCollocationCandidates((w) => byHead.get(w)?.cefr));
  return {
    books: bundle.b,
    byHead,
    aliases: new Map(Object.entries(bundle.a)),
    irregularToBase: new Map(Object.entries(bundle.i)),
    list,
    persianCandidates,
  };
}

export function hydrateOfflineRowToEntry(row: CompactOfflineRow, books: [string, string][]): UniversalDictEntry {
  const [headword, meaningFa, pos, uk, us, cefr, defEn, exEn, exFa, bookIdxs, irregRaw] = row;
  const examples = exEn ? [{ en: exEn, ...(exFa ? { fa: exFa } : {}) }] : [];
  const bookOccurrences = bookIdxs.map((idx) => {
    const [bookId, bookTitle] = books[idx] ?? ["", ""];
    return { bookId, bookTitle, gradeLabel: bookTitle, lessonLabel: "بانک آفلاین", meaningFa, ...(pos ? { pos } : {}) };
  });
  const irregularForms = irregRaw
    ? (() => {
        const [past = "", participle = ""] = irregRaw.split("|");
        return { base: headword, past, participle, meaningFa };
      })()
    : undefined;

  return {
    headword,
    phoneticUk: uk || undefined,
    phoneticUs: us || undefined,
    cefr: (cefr || undefined) as CefrLevel | undefined,
    senses: [{ pos: pos || "word", meaningFa, definitionEn: defEn, examples }],
    synonyms: [],
    antonyms: [],
    collocations: [],
    wordFamily: [],
    ...(irregularForms ? { irregularForms } : {}),
    bookOccurrences,
    source: "local",
  };
}

function simpleLemmaCandidates(word: string): string[] {
  const out: string[] = [];
  if (word.endsWith("ies") && word.length > 4) out.push(`${word.slice(0, -3)}y`);
  if (word.endsWith("es") && word.length > 3) out.push(word.slice(0, -2));
  if (word.endsWith("s") && word.length > 3) out.push(word.slice(0, -1));
  if (word.endsWith("ied") && word.length > 4) out.push(`${word.slice(0, -3)}y`);
  if (word.endsWith("ed") && word.length > 4) { out.push(word.slice(0, -2), word.slice(0, -1)); }
  if (word.endsWith("ing") && word.length > 5) { out.push(word.slice(0, -3), `${word.slice(0, -3)}e`); }
  return out;
}

export function lookupFromOfflineBundle(decoded: DecodedOfflineBundle, rawQuery: string): UniversalDictEntry | null {
  const q = rawQuery.trim();
  if (!q) return null;

  if (PERSIAN_RE.test(q)) {
    const target = normFa(q);
    const exact = decoded.list.find((e) => e.meaningFaNorm === target);
    const hit = exact ?? decoded.list.find((e) => e.meaningFaNorm.includes(target));
    return hit ? hydrateOfflineRowToEntry(hit.row, decoded.books) : null;
  }

  const clean = cleanHeadword(q) || q.toLowerCase();
  const resolveKey = (k: string) =>
    decoded.byHead.get(k) ?? decoded.byHead.get(decoded.irregularToBase.get(k) ?? "") ?? decoded.byHead.get(decoded.aliases.get(k) ?? "");

  const direct = resolveKey(clean);
  if (direct) return hydrateOfflineRowToEntry(direct.row, decoded.books);

  for (const cand of simpleLemmaCandidates(clean)) {
    const hit = resolveKey(cand);
    if (hit) return hydrateOfflineRowToEntry(hit.row, decoded.books);
  }
  return null;
}

export function suggestFromOfflineBundle(decoded: DecodedOfflineBundle, rawQuery: string, limit = 8): DictSuggestionItem[] {
  const q = rawQuery.trim();
  if (!q) return [];
  if (PERSIAN_RE.test(q)) return rankPersianSuggestions(decoded.persianCandidates, q, limit);

  const clean = cleanHeadword(q) || q.toLowerCase();
  const out: DictSuggestionItem[] = [];
  const seen = new Set<string>();
  const push = (e: OfflineIndexItem | undefined, matchKind: DictSuggestionItem["matchKind"]) => {
    if (!e || seen.has(e.headword) || out.length >= limit) return;
    seen.add(e.headword);
    out.push({ headword: e.headword, meaningFa: e.meaningFa, pos: e.pos, phonetic: e.phonetic, cefr: e.cefr, matchKind, entryKind: e.entryKind });
  };

  push(decoded.byHead.get(clean) ?? decoded.byHead.get(decoded.irregularToBase.get(clean) ?? ""), "exact");
  for (const e of decoded.list) {
    if (out.length >= limit) break;
    if (e.headword.startsWith(clean) && e.headword !== clean) push(e, "prefix");
  }
  if (out.length < limit && clean.length >= 3) {
    const fuzzy = decoded.list
      .filter((e) => !seen.has(e.headword) && !e.headword.includes(" "))
      .map((e) => ({ e, d: damerau(clean, e.headword) }))
      .filter((x) => x.d <= (clean.length >= 5 ? 2 : 1))
      .sort((a, b) => a.d - b.d || a.e.headword.length - b.e.headword.length);
    for (const { e } of fuzzy) push(e, "fuzzy");
  }
  return out;
}
