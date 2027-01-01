import { BOOKS, loadRawBookData } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";
import { CORE_DICTIONARY_WORDS } from "@/data/dictionary-core";
import { resolveWordAtlasMedia } from "../word-atlas/resolver";
import { cleanHeadword, extractInlinePos, resolveBestPhonetic } from "../word-clean";
import { resolveWordCefr } from "./cefr-topic-resolver";
import { readPrebuiltFastSuggestIndex } from "./compact-index-server";
import { PERSIAN_RE, normFa } from "./local-aggregator-suggest";
import { sanitizeMeaningFa } from "./meaning-hygiene";
import { resolveMissingPos } from "./pos-backfill";
import {
  buildStaticCollocationCandidates,
  classifySuggestionEntryKind,
  rankPersianSuggestions,
  type PersianSuggestCandidate,
} from "./persian-reverse-search";
import type { CefrLevel, DictSuggestionEntryKind, DictSuggestionItem } from "./types";

interface SuggestEntry {
  headword: string;
  meaningFa: string;
  meaningFaNorm: string;
  pos?: string;
  phonetic?: string;
  cefr?: CefrLevel;
  thumbUrl?: string;
  entryKind: DictSuggestionEntryKind;
}

export interface FastSuggestIndex {
  byHead: Map<string, SuggestEntry>;
  irregularToBase: Map<string, string>;
  list: SuggestEntry[];
  persianCandidates: PersianSuggestCandidate[];
}

interface GlobalSuggestCache {
  index: FastSuggestIndex | null;
  promise: Promise<FastSuggestIndex> | null;
}

const g = globalThis as typeof globalThis & { __visionOneFastSuggest?: GlobalSuggestCache };
const store: GlobalSuggestCache = (g.__visionOneFastSuggest ??= { index: null, promise: null });

export function resetFastSuggestCache(): void {
  store.index = null;
  store.promise = null;
}

export function isFastSuggestIndexReady(): boolean {
  return store.index !== null;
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

/** ساخت ایندکس سبک پیشنهاددهنده بدون بارگذاری ریدینگ‌ها، مکالمات و موتور تطبیق مثال */
async function buildFastSuggestIndex(): Promise<FastSuggestIndex> {
  const byHead = new Map<string, SuggestEntry>();
  const irregularToBase = new Map<string, string>();
  const loaded = await Promise.all(BOOKS.map(async (m) => ({ id: m.id as BookId, data: await loadRawBookData(m.id as BookId) })));

  const upsert = (head: string, faRaw: string, pos?: string, rawPhonetic?: string, bookId?: string, cefr?: CefrLevel) => {
    if (!head) return;
    const prev = byHead.get(head);
    const fa = sanitizeMeaningFa(head, faRaw);
    const resolvedPos = resolveMissingPos(head, pos);
    const isColloc = bookId === "collocations" && head.includes(" ");
    const entryKind = classifySuggestionEntryKind(head, resolvedPos, isColloc);
    if (prev) {
      if (!prev.meaningFa && fa) { prev.meaningFa = fa; prev.meaningFaNorm = normFa(fa); }
      if ((!prev.pos || prev.pos === "word") && resolvedPos) prev.pos = resolvedPos;
      if (!prev.phonetic && rawPhonetic) prev.phonetic = resolveBestPhonetic(head, rawPhonetic);
      if (!prev.cefr) prev.cefr = cefr ?? resolveWordCefr(head, bookId);
      if (isColloc && prev.entryKind === "phrase") prev.entryKind = "collocation";
      return;
    }
    const atlas = resolveWordAtlasMedia(head, { allowKeywordFallback: false });
    byHead.set(head, {
      headword: head,
      meaningFa: fa,
      meaningFaNorm: fa ? normFa(fa) : "",
      pos: resolvedPos,
      phonetic: resolveBestPhonetic(head, rawPhonetic, atlas?.phoneticUk, atlas?.phoneticUs) || undefined,
      cefr: cefr ?? atlas?.cefr ?? resolveWordCefr(head, bookId),
      thumbUrl: atlas?.thumbUrl,
      entryKind,
    });
  };

  for (const { id, data } of loaded) {
    if (!data) continue;
    for (const v of data.vocab.all) {
      const head = cleanHeadword(v.word);
      if (head) upsert(head, v.meaning, extractInlinePos(v.word, v.pos), v.phonetic, id);
    }
    for (const d of data.dictionary) {
      const head = cleanHeadword(d.word);
      if (!head) continue;
      const isFa = PERSIAN_RE.test(d.definition);
      upsert(head, isFa ? d.definition : "", d.pos, d.phonetic, id);
    }
    for (const verb of data.verbs) {
      const base = cleanHeadword(verb.base);
      if (!base) continue;
      upsert(base, verb.meaning, "v.", undefined, id);
      for (const rawForm of [verb.base, verb.past, verb.participle]) {
        for (const piece of rawForm.split(/[\/,]/)) {
          const nf = cleanHeadword(piece);
          if (nf) irregularToBase.set(nf, base);
        }
      }
    }
  }

  for (const c of CORE_DICTIONARY_WORDS) {
    const head = cleanHeadword(c.headword);
    if (head) upsert(head, c.fa, c.pos, c.uk || c.us, undefined, c.cefr);
  }

  const list = [...byHead.values()];
  const staticCollocs = buildStaticCollocationCandidates((w) => byHead.get(w)?.cefr);
  const persianCandidates: PersianSuggestCandidate[] = [
    ...list.filter((e) => Boolean(e.meaningFaNorm)),
    ...staticCollocs,
  ];
  return { byHead, irregularToBase, list, persianCandidates };
}

export async function getFastSuggestIndex(): Promise<FastSuggestIndex> {
  if (store.index) return store.index;
  store.promise ??= (async () => {
    const idx = (await readPrebuiltFastSuggestIndex()) ?? (await buildFastSuggestIndex());
    store.index = idx;
    return idx;
  })();
  return store.promise;
}

const toItem = (e: SuggestEntry, matchKind: DictSuggestionItem["matchKind"]): DictSuggestionItem => ({
  headword: e.headword, meaningFa: e.meaningFa, pos: e.pos, phonetic: e.phonetic, cefr: e.cefr, thumbUrl: e.thumbUrl, matchKind, entryKind: e.entryKind,
});

export async function fastSuggestDictionaryWords(rawQuery: string, limit = 8): Promise<DictSuggestionItem[]> {
  const q = rawQuery.trim();
  if (!q) return [];
  const idx = await getFastSuggestIndex();
  const out: DictSuggestionItem[] = [];
  const seen = new Set<string>();

  if (PERSIAN_RE.test(q)) {
    return rankPersianSuggestions(idx.persianCandidates, q, limit);
  }

  const clean = cleanHeadword(q) || q.toLowerCase();
  const push = (e: SuggestEntry | undefined, kind: DictSuggestionItem["matchKind"]) => {
    if (!e || seen.has(e.headword) || out.length >= limit) return;
    seen.add(e.headword);
    out.push(toItem(e, kind));
  };

  push(idx.byHead.get(clean) ?? idx.byHead.get(idx.irregularToBase.get(clean) ?? ""), "exact");
  for (const e of idx.list) {
    if (out.length >= limit) break;
    if (e.headword.startsWith(clean) && e.headword !== clean) push(e, "prefix");
  }
  if (out.length < limit && clean.length >= 3) {
    const fuzzy = idx.list
      .filter((e) => !seen.has(e.headword) && !e.headword.includes(" "))
      .map((e) => ({ e, d: damerau(clean, e.headword) }))
      .filter((x) => x.d <= (clean.length >= 5 ? 2 : 1))
      .sort((a, b) => a.d - b.d || a.e.headword.length - b.e.headword.length);
    for (const { e } of fuzzy) push(e, "fuzzy");
  }
  return out;
}
