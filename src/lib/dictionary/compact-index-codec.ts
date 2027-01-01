/**
 * کدک فشرده‌سازی و بازیابی ایندکس ۱۱ کتاب دیکشنری (فاز ۶ — گام ۶.۱).
 * بدون وابستگی به Node fs تا هم در سرور و هم در مرورگر/آفلاین قابل استفاده باشد.
 */
import type { AggregatedIndex } from "./local-aggregator-suggest";
import type {
  BookWordOccurrence, CefrLevel, CollocationItem, DictSense,
  IrregularVerbForms, RelatedPhraseItem, UniversalDictEntry, WordFamilyItem,
} from "./types";

export const COMPACT_INDEX_VERSION = 1;

/** ردیف فشردهٔ حضور کتاب: [bookIdx, lessonIdx, meaningFa, pos?] */
export type CompactOccTuple = [number, number, string, string?];

export interface CompactServerEntry {
  h: string; uk?: string; us?: string; c?: CefrLevel; t?: string; s: DictSense[];
  syn?: string[]; ant?: string[]; sg?: Record<string, string>; ag?: Record<string, string>;
  col?: CollocationItem[]; rp?: RelatedPhraseItem[]; wf?: WordFamilyItem[];
  ir?: IrregularVerbForms; bo?: CompactOccTuple[]; img?: string; th?: string;
}

export interface CompactServerSnapshot {
  version: number; generatedAt: string; entryCount: number;
  books: [string, string][]; lessons: string[];
  aliases: Record<string, string>; irregularToBase: Record<string, string>;
  entries: CompactServerEntry[];
}

/** ردیف سبک آفلاین کلاینت: [headword, meaningFa, pos, uk, us, cefr, defEn, exEn, exFa, bookIdxs, irregPastPart?] */
export type CompactOfflineRow = [string, string, string, string, string, string, string, string, string, number[], string?];

export interface CompactOfflineBundle {
  v: number; b: [string, string][]; i: Record<string, string>; a: Record<string, string>; e: CompactOfflineRow[];
}

export function encodeCompactServerSnapshot(idx: AggregatedIndex): CompactServerSnapshot {
  const bookMap = new Map<string, number>();
  const books: [string, string][] = [];
  const lessonMap = new Map<string, number>();
  const lessons: string[] = [];

  const getBookIdx = (id: string, title: string): number => {
    const key = `${id}\0${title}`;
    const prev = bookMap.get(key);
    if (prev !== undefined) return prev;
    const next = books.length;
    books.push([id, title]);
    bookMap.set(key, next);
    return next;
  };
  const getLessonIdx = (label: string): number => {
    const prev = lessonMap.get(label);
    if (prev !== undefined) return prev;
    const next = lessons.length;
    lessons.push(label);
    lessonMap.set(label, next);
    return next;
  };

  const entries: CompactServerEntry[] = idx.list.map((e) => {
    const compact: CompactServerEntry = { h: e.headword, s: e.senses };
    if (e.phoneticUk) compact.uk = e.phoneticUk;
    if (e.phoneticUs) compact.us = e.phoneticUs;
    if (e.cefr) compact.c = e.cefr;
    if (e.topic) compact.t = e.topic;
    if (e.synonyms.length) compact.syn = e.synonyms;
    if (e.antonyms.length) compact.ant = e.antonyms;
    if (e.synonymGlosses && Object.keys(e.synonymGlosses).length) compact.sg = e.synonymGlosses;
    if (e.antonymGlosses && Object.keys(e.antonymGlosses).length) compact.ag = e.antonymGlosses;
    if (e.collocations.length) compact.col = e.collocations;
    if (e.relatedPhrases?.length) compact.rp = e.relatedPhrases;
    if (e.wordFamily.length) compact.wf = e.wordFamily;
    if (e.irregularForms) compact.ir = e.irregularForms;
    if (e.bookOccurrences.length) {
      compact.bo = e.bookOccurrences.map((o) => {
        const bi = getBookIdx(o.bookId, o.bookTitle);
        const li = getLessonIdx(o.lessonLabel);
        return o.pos ? [bi, li, o.meaningFa, o.pos] : [bi, li, o.meaningFa];
      });
    }
    if (e.imageUrl) compact.img = e.imageUrl;
    if (e.thumbUrl) compact.th = e.thumbUrl;
    return compact;
  });

  return {
    version: COMPACT_INDEX_VERSION, generatedAt: new Date().toISOString(), entryCount: entries.length,
    books, lessons,
    aliases: Object.fromEntries(idx.aliases.entries()),
    irregularToBase: Object.fromEntries(idx.irregularToBase.entries()),
    entries,
  };
}

export function decodeCompactServerSnapshot(snap: CompactServerSnapshot): AggregatedIndex {
  const entries = new Map<string, UniversalDictEntry>();
  const list: UniversalDictEntry[] = new Array(snap.entries.length);

  for (let i = 0; i < snap.entries.length; i++) {
    const c = snap.entries[i]!;
    const bookOccurrences: BookWordOccurrence[] = c.bo
      ? c.bo.map(([bi, li, meaningFa, pos]) => {
          const [bookId, bookTitle] = snap.books[bi] ?? ["", ""];
          return { bookId, bookTitle, gradeLabel: bookTitle, lessonLabel: snap.lessons[li] ?? "", meaningFa, ...(pos ? { pos } : {}) };
        })
      : [];
    const entry: UniversalDictEntry = {
      headword: c.h, phoneticUk: c.uk, phoneticUs: c.us, cefr: c.c, topic: c.t, senses: c.s,
      synonyms: c.syn ?? [], antonyms: c.ant ?? [],
      ...(c.sg ? { synonymGlosses: c.sg } : {}), ...(c.ag ? { antonymGlosses: c.ag } : {}),
      collocations: c.col ?? [], ...(c.rp ? { relatedPhrases: c.rp } : {}),
      wordFamily: c.wf ?? [], ...(c.ir ? { irregularForms: c.ir } : {}),
      bookOccurrences, imageUrl: c.img, thumbUrl: c.th, source: "local",
    };
    entries.set(entry.headword, entry);
    list[i] = entry;
  }

  return {
    entries,
    aliases: new Map(Object.entries(snap.aliases)),
    irregularToBase: new Map(Object.entries(snap.irregularToBase)),
    list,
  };
}

export function encodeCompactOfflineBundle(idx: AggregatedIndex): CompactOfflineBundle {
  const bookMap = new Map<string, number>();
  const books: [string, string][] = [];
  const getBookIdx = (id: string, title: string): number => {
    const prev = bookMap.get(id);
    if (prev !== undefined) return prev;
    const next = books.length;
    books.push([id, title]);
    bookMap.set(id, next);
    return next;
  };

  const rows: CompactOfflineRow[] = idx.list.map((e) => {
    const s = e.senses.find((x) => x.meaningFa) ?? e.senses[0];
    const ex = s?.examples.find((x) => x.fa) ?? s?.examples[0];
    const occSet = new Set<number>();
    for (const o of e.bookOccurrences) occSet.add(getBookIdx(o.bookId, o.bookTitle));
    const irreg = e.irregularForms ? `${e.irregularForms.past}|${e.irregularForms.participle}` : undefined;
    const row: CompactOfflineRow = [
      e.headword, s?.meaningFa ?? "", s?.pos ?? "", e.phoneticUk ?? "", e.phoneticUs ?? "",
      e.cefr ?? "", s?.definitionEn ?? "", ex?.en ?? "", ex?.fa ?? "", [...occSet],
    ];
    if (irreg) row.push(irreg);
    return row;
  });

  return {
    v: COMPACT_INDEX_VERSION, b: books,
    i: Object.fromEntries(idx.irregularToBase.entries()),
    a: Object.fromEntries(idx.aliases.entries()),
    e: rows,
  };
}
