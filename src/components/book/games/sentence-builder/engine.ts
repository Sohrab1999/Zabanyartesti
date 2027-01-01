import type { BookData } from "@/data/books/types";
import { resolveAnyExampleFa, type PartialBookForExamples } from "@/lib/dictionary/example-translation-resolver";
import { shuffle } from "@/lib/utils";

export type Phase = "setup" | "playing" | "done";
export type SentenceKind = "example" | "sentence" | "proverb";

export interface SentenceItem {
  words: string[];
  en: string;
  fa: string;
  lesson: number;
  kind: SentenceKind;
  src?: string;
}

export interface Tile {
  id: number;
  word: string;
}

export interface BestRec {
  time: number;
}

export interface PoolInfo {
  pool: SentenceItem[];
  widened: boolean;
}

export interface SentenceSourceData {
  vocab: {
    all: { word: string; meaning: string; lesson: number; example?: string; examples?: string[]; examplesFa?: string[] }[];
    ofLesson(lesson: number): { word: string; meaning: string; lesson: number; example?: string; examples?: string[]; examplesFa?: string[] }[];
  };
  dictionary?: { word: string; examples: string[]; lesson: number }[];
  grammar?: { lessons: { lesson: number; blocks: { items?: { en: string; fa: string }[] }[] }[] };
  conversations?: { lesson: number; lines: { en: string; fa: string }[] }[];
  chapters?: { id: number; quote: { en: string; fa: string } }[];
  sentences?: { en: string; fa: string; lesson?: number }[];
  proverbs?: { en: string; fa: string }[];
}

export const ALL_LESSONS = -1;
export const GAME_KEY = "sentence-builder";
export const COUNT_OPTIONS = [5, 8];
export const MIN_WORDS = 4;
export const MAX_WORDS = 10;
export const WIDEN_THRESHOLD = 4;
export const MIN_WORDS_WIDE = 3;
export const MAX_WORDS_WIDE = 12;
export const SOLVE_LOCK_MS = 1100;
export const SKIP_LOCK_MS = 600;

export const KIND_LABEL: Record<SentenceKind, string> = {
  example: "مثال واژه",
  sentence: "جملهٔ کلیدی",
  proverb: "ضرب‌المثل",
};

const WORD_OK = /^[A-Za-z][A-Za-z0-9',.!?;:-]*$/;

export function sentenceKeyOf(s: Pick<SentenceItem, "en">): string {
  return s.en.toLowerCase().trim();
}

export function buildPool(data: BookData | SentenceSourceData, lesson: number, minW = MIN_WORDS, maxW = MAX_WORDS): SentenceItem[] {
  const srcData = data as SentenceSourceData;
  const out: SentenceItem[] = [];
  const seen = new Set<string>();

  const push = (enRaw: string, faRaw: string | undefined, ls: number, kind: SentenceKind, src?: string) => {
    const en = enRaw.trim().replace(/\s+/g, " ");
    if (!en) return;
    const key = en.toLowerCase();
    if (seen.has(key)) return;
    const words = en.split(" ");
    if (words.length < minW || words.length > maxW || !words.every((w) => WORD_OK.test(w))) return;
    seen.add(key);
    out.push({ words, en, fa: (faRaw ?? "").trim(), lesson: ls, kind, src });
  };

  const bookHint = data as PartialBookForExamples;
  const vocabSrc = lesson === ALL_LESSONS ? srcData.vocab.all : srcData.vocab.ofLesson(lesson);
  for (const v of vocabSrc) {
    const exs = v.examples ?? [];
    for (let i = 0; i < exs.length; i++) push(exs[i]!, v.examplesFa?.[i] || resolveAnyExampleFa(exs[i], bookHint), v.lesson, "example", v.word);
    if (v.example) push(v.example, resolveAnyExampleFa(v.example, bookHint), v.lesson, "example", v.word);
  }
  for (const d of srcData.dictionary ?? []) {
    if (lesson !== ALL_LESSONS && d.lesson !== lesson) continue;
    for (const ex of d.examples) push(ex, resolveAnyExampleFa(ex, bookHint), d.lesson, "example", d.word);
  }
  for (const gl of srcData.grammar?.lessons ?? []) {
    if (lesson !== ALL_LESSONS && gl.lesson !== lesson) continue;
    for (const b of gl.blocks) for (const item of b.items ?? []) push(item.en, item.fa, gl.lesson, "sentence");
  }
  for (const conv of srcData.conversations ?? []) {
    if (lesson !== ALL_LESSONS && conv.lesson !== lesson) continue;
    for (const line of conv.lines) push(line.en, line.fa, conv.lesson, "sentence");
  }
  for (const s of srcData.sentences ?? []) {
    const ls = s.lesson ?? 0;
    if (lesson !== ALL_LESSONS && ls !== lesson) continue;
    push(s.en, s.fa, ls, "sentence");
  }
  if (lesson === ALL_LESSONS) {
    for (const ch of srcData.chapters ?? []) push(ch.quote.en, ch.quote.fa, ch.id, "proverb");
    for (const p of srcData.proverbs ?? []) push(p.en, p.fa, 0, "proverb");
  }
  return out;
}

export function selectPoolInfo(data: BookData | SentenceSourceData, lesson: number): PoolInfo {
  const normal = buildPool(data, lesson, MIN_WORDS, MAX_WORDS);
  if (normal.length >= WIDEN_THRESHOLD) return { pool: normal, widened: false };
  const wide = buildPool(data, lesson, MIN_WORDS_WIDE, MAX_WORDS_WIDE);
  return { pool: wide, widened: wide.length > normal.length };
}

export function makeScrambledTiles(words: string[], rng: () => number = Math.random): Tile[] {
  const base: Tile[] = words.map((word, id) => ({ id, word }));
  let mixed = shuffle(base, rng);
  if (words.length > 1 && mixed.every((t, i) => t.word === words[i])) mixed = [...mixed.slice(1), mixed[0]!];
  return mixed;
}

export function isSolved(slots: (number | null)[], tiles: Tile[], targetWords: string[]): boolean {
  if (slots.length !== targetWords.length || slots.some((s) => s === null)) return false;
  return slots.every((id, i) => tiles.find((x) => x.id === id)?.word === targetWords[i]);
}

/** شمارش خانه‌های درست پیوسته از ابتدای جمله (Prefix Lock Indicator) */
export function countPrefixLocks(slots: (number | null)[], tiles: Tile[], targetWords: string[]): number {
  let count = 0;
  for (let i = 0; i < Math.min(slots.length, targetWords.length); i++) {
    const slotId = slots[i];
    if (slotId === null || slotId === undefined) break;
    const word = tiles.find((t) => t.id === slotId)?.word;
    if (!word || word !== targetWords[i]) break;
    count++;
  }
  return count;
}

export function swapSlots(slots: (number | null)[], activeSlot: number, dir: -1 | 1): (number | null)[] | null {
  const nextIdx = activeSlot + dir;
  if (nextIdx < 0 || nextIdx >= slots.length) return null;
  if (slots[activeSlot] === null && slots[nextIdx] === null) return null;
  const next = [...slots];
  const tmp = next[activeSlot] ?? null;
  next[activeSlot] = next[nextIdx] ?? null;
  next[nextIdx] = tmp;
  return next;
}

export function findHintTileId(slots: (number | null)[], tiles: Tile[], targetWords: string[], targetIdx: number): number | null {
  const targetWord = targetWords[targetIdx];
  if (!targetWord) return null;
  const locked = new Set(slots.slice(0, targetIdx).filter((x): x is number => x !== null));
  return tiles.find((t) => !locked.has(t.id) && t.word === targetWord)?.id ?? null;
}

export function calcSentenceStars(solved: number, total: number, skipped = Math.max(0, total - solved)): 1 | 2 | 3 {
  if (skipped === 0 && solved === total) return 3;
  if (solved / Math.max(total, 1) >= 0.6) return 2;
  return 1;
}

export function burnsSentenceRecord(skippedOrHinted: number, hintedOrScale: number, hintCostScale?: number): boolean {
  if (hintCostScale !== undefined) return skippedOrHinted > 0 || (hintedOrScale > 0 && hintCostScale > 1);
  return skippedOrHinted > 0 && hintedOrScale > 1;
}

export function resolveSentenceLesson(
  current: number,
  lessons: readonly (number | { lesson: number })[],
): number {
  if (current === ALL_LESSONS) return ALL_LESSONS;
  const nums = lessons.map((l) => (typeof l === "number" ? l : l.lesson));
  return nums.includes(current) ? current : ALL_LESSONS;
}
