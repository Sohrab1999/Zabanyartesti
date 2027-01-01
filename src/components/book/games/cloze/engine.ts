import type { BookData } from "@/data/books/types";
import { resolveAnyExampleFa, type PartialBookForExamples } from "@/lib/dictionary/example-translation-resolver";
import { faNum, pickUnique, shuffle } from "@/lib/utils";
import type { DifficultyKey } from "../kit/difficulty";

export type Phase = "setup" | "playing" | "done";

export interface ClozeItem {
  sentence: string; fa: string; answer: string; rawWord: string;
  options: string[]; lesson: number; lessonLabel: string; source?: "book" | "ai";
  aiFallback?: boolean;
}

export interface WrongItem { word: string; meaning: string; picked: string; }
export interface BestRecord { score: number; acc?: number; }
export interface AiClozeRaw { sentence: string; blank: string; options: string[]; translation: string; fallback?: boolean; }
export interface AiGameQuestionRaw { word: string; sentence: string; options: string[]; answerIndex: number; fallback?: boolean; }
export type AiClozeInput = AiClozeRaw | AiGameQuestionRaw;

interface SourceSentence { en: string; fa: string; lesson: number; lessonLabel: string; rawWord?: string; }

export interface ClozeSourceData {
  vocab: {
    lessons: { lesson: number; label: string }[];
    all: { word: string; meaning: string; lesson: number; lessonLabel: string; example?: string; examples?: string[]; examplesFa?: string[] }[];
    ofLesson(lesson: number): { word: string; meaning: string; lesson: number; lessonLabel: string; example?: string; examples?: string[]; examplesFa?: string[] }[];
  };
  dictionary?: { word: string; examples: string[]; lesson: number; lessonLabel?: string }[];
  grammar?: { lessons: { lesson: number; blocks: { items?: { en: string; fa: string }[] }[] }[] };
  conversations?: { lesson: number; lines: { en: string; fa: string }[] }[];
  readings?: { lesson: number; paragraphs: { en: string; fa: string }[] }[];
  sentences?: { en: string; fa: string; lesson?: number }[];
}

export const ALL_LESSONS = -1;
export const GAME_KEY = "cloze";
export const ROUND_OPTIONS = [8, 12];
export const MAX_ITEMS = 12;
export const BLANK = "_____";
export const ADVANCE_MS = 1400;
export const OPTION_KEYS = new Set(["1", "2", "3", "4", "۱", "۲", "۳", "۴"]);
export const NORMAL_OPTIONS = 4;
export const AI_TIMEOUT_MS = 8000;
export const AI_COUNT = 5;
export const AI_POOL_SAMPLE = 24;
export const AI_MIN_POOL = 4;

export function toBase(word: string): string { return word.replace(/\s*\([^)]*\)\s*/g, " ").trim().toLowerCase(); }
export function escapeRe(s: string): string { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
export function wordCount(s: string): number { return s.trim().split(/\s+/).filter(Boolean).length; }

export function collectSentences(data: BookData | ClozeSourceData, lesson: number): SourceSentence[] {
  const src = data as ClozeSourceData;
  const labelOf = new Map<number, string>(src.vocab.lessons.map((l) => [l.lesson, l.label]));
  const out: SourceSentence[] = [];
  const labelFor = (ls: number) => labelOf.get(ls) ?? (ls > 0 ? `درس ${faNum(ls)}` : "عمومی");

  for (const s of src.sentences ?? []) {
    const ls = s.lesson ?? 0;
    if (s.en && s.fa && (lesson === ALL_LESSONS || ls === lesson)) out.push({ en: s.en, fa: s.fa, lesson: ls, lessonLabel: labelFor(ls) });
  }
  for (const gl of src.grammar?.lessons ?? []) {
    if (lesson !== ALL_LESSONS && gl.lesson !== lesson) continue;
    for (const b of gl.blocks) for (const item of b.items ?? []) if (item.en && item.fa) out.push({ en: item.en, fa: item.fa, lesson: gl.lesson, lessonLabel: labelFor(gl.lesson) });
  }
  for (const conv of src.conversations ?? []) {
    if (lesson !== ALL_LESSONS && conv.lesson !== lesson) continue;
    for (const line of conv.lines) if (line.en && line.fa) out.push({ en: line.en, fa: line.fa, lesson: conv.lesson, lessonLabel: labelFor(conv.lesson) });
  }
  const bookHint = data as PartialBookForExamples;
  for (const w of lesson === ALL_LESSONS ? src.vocab.all : src.vocab.ofLesson(lesson)) {
    const fas = w.examplesFa ?? [];
    (w.examples ?? []).forEach((en, i) => { const fa = fas[i] || resolveAnyExampleFa(en, bookHint); if (en && fa) out.push({ en, fa, lesson: w.lesson, lessonLabel: w.lessonLabel, rawWord: w.word }); });
    if (w.example) { const fa = resolveAnyExampleFa(w.example, bookHint); if (fa) out.push({ en: w.example, fa, lesson: w.lesson, lessonLabel: w.lessonLabel, rawWord: w.word }); }
  }
  for (const d of src.dictionary ?? []) {
    if (lesson !== ALL_LESSONS && d.lesson !== lesson) continue;
    const lbl = d.lessonLabel ?? labelFor(d.lesson);
    for (const en of d.examples) { const fa = resolveAnyExampleFa(en, bookHint); if (en && fa) out.push({ en, fa, lesson: d.lesson, lessonLabel: lbl, rawWord: d.word }); }
  }
  return out;
}

export function buildPool(data: BookData | ClozeSourceData, lesson: number, optionCount = NORMAL_OPTIONS): ClozeItem[] {
  const src = data as ClozeSourceData;
  const vocabList = lesson === ALL_LESSONS ? src.vocab.all : src.vocab.ofLesson(lesson);
  const byBase = new Map<string, string>();
  for (const w of vocabList) {
    const b = toBase(w.word);
    if (b.length >= 3 && !b.includes(" ") && !byBase.has(b)) byBase.set(b, w.word);
  }
  const allBases = Array.from(byBase.keys());
  if (allBases.length < optionCount) return [];

  const distractorsNeed = Math.max(1, optionCount - 1);
  const entries = Array.from(byBase.entries()).sort((a, b) => b[0].length - a[0].length);
  const items: ClozeItem[] = [];
  const seenSentence = new Set<string>();

  for (const s of collectSentences(src, lesson)) {
    if (seenSentence.has(s.en)) continue;
    let matchedBase: string | null = null, matchedRaw: string | null = null;
    if (s.rawWord) {
      const b = toBase(s.rawWord);
      if (byBase.has(b) && new RegExp(`\\b${escapeRe(b)}\\b`, "i").test(s.en)) { matchedBase = b; matchedRaw = s.rawWord; }
    }
    if (!matchedBase) {
      for (const [base, raw] of entries) {
        if (new RegExp(`\\b${escapeRe(base)}\\b`, "i").test(s.en)) { matchedBase = base; matchedRaw = raw; break; }
      }
    }
    if (!matchedBase || !matchedRaw) continue;
    const masked = s.en.replace(new RegExp(`\\b${escapeRe(matchedBase)}\\b`, "i"), BLANK);
    if (masked === s.en) continue;
    const distractors = pickUnique(allBases.filter((b) => b !== matchedBase), distractorsNeed, (b) => b);
    if (distractors.length < distractorsNeed) continue;
    seenSentence.add(s.en);
    items.push({
      sentence: masked, fa: s.fa, answer: matchedBase, rawWord: matchedRaw,
      options: shuffle([matchedBase, ...distractors]), lesson: s.lesson, lessonLabel: s.lessonLabel, source: "book",
    });
  }
  return items;
}

export function isAiQuestionShape(x: unknown): x is AiClozeInput {
  if (!x || typeof x !== "object") return false;
  const q = x as Record<string, unknown>;
  if (typeof q.sentence !== "string" || !Array.isArray(q.options) || q.options.length !== 4) return false;
  const opts = q.options.map((o) => (typeof o === "string" ? o.trim().toLowerCase() : ""));
  if (!opts.every(Boolean) || new Set(opts).size !== 4) return false;
  if (typeof q.blank === "string" && typeof q.translation === "string") {
    const blank = q.blank.trim().toLowerCase();
    return Boolean(blank) && q.sentence.includes(BLANK) && opts.includes(blank);
  }
  if (typeof q.word === "string" && typeof q.answerIndex === "number") {
    const word = q.word.trim().toLowerCase();
    return Boolean(word) && /_{3,}/.test(q.sentence) && opts[q.answerIndex] === word;
  }
  return false;
}

export function aiQuestionsToCloze(
  raw: AiClozeInput[],
  data: BookData | ClozeSourceData,
  lesson: number,
  optCount: number,
  isFallback?: boolean,
): ClozeItem[] {
  const src = data as ClozeSourceData;
  const vocabList = lesson === ALL_LESSONS ? src.vocab.all : src.vocab.ofLesson(lesson);
  const byBase = new Map<string, { raw: string; meaning: string; lesson: number; lessonLabel: string }>();
  for (const w of vocabList) {
    const b = toBase(w.word);
    if (b && !byBase.has(b)) byBase.set(b, { raw: w.word, meaning: w.meaning, lesson: w.lesson, lessonLabel: w.lessonLabel });
  }
  const fallbackLabel = lesson === ALL_LESSONS ? "کل کتاب" : (src.vocab.lessons.find((l) => l.lesson === lesson)?.label ?? `درس ${faNum(lesson)}`);
  return raw.map((q) => {
    const isLegacy = "blank" in q;
    const ans = (isLegacy ? q.blank : q.word).trim().toLowerCase();
    const others = shuffle(q.options.map((o) => o.trim().toLowerCase()).filter((o) => o !== ans)).slice(0, Math.max(1, optCount - 1));
    const hit = byBase.get(ans);
    const sentence = q.sentence.trim().replace(/_{3,}/g, BLANK);
    const fa = isLegacy ? q.translation.trim() : (hit?.meaning ? `معنی واژهٔ هدف: ${hit.meaning}` : ans);
    const aiFallback = Boolean(isFallback || q.fallback);
    return {
      sentence, fa, answer: ans, rawWord: hit?.raw ?? ans,
      options: shuffle([ans, ...others]), lesson: hit?.lesson ?? (lesson === ALL_LESSONS ? 0 : lesson),
      lessonLabel: hit?.lessonLabel ?? fallbackLabel, source: "ai" as const,
      ...(aiFallback ? { aiFallback: true } : {}),
    };
  });
}

export function buildClozeAttemptDetail(deck: ClozeItem[], wrongList: WrongItem[], level: DifficultyKey, useAi?: boolean) {
  const wrongSet = new Set(wrongList.map((w) => w.word));
  return deck.map((d) => ({ word: d.rawWord, ok: !wrongSet.has(d.rawWord), level, ...(useAi !== undefined ? { ai: d.source === "ai" } : {}) }));
}

export function calcClozeStars(correctCount: number, total: number): 1 | 2 | 3 {
  const pct = (correctCount / Math.max(total, 1)) * 100;
  return pct >= 90 ? 3 : pct >= 60 ? 2 : 1;
}

export function resolveClozeLesson(current: number, lessons: readonly (number | { lesson: number })[]): number {
  if (current === ALL_LESSONS) return ALL_LESSONS;
  const nums = lessons.map((l) => (typeof l === "number" ? l : l.lesson));
  return nums.includes(current) ? current : ALL_LESSONS;
}

