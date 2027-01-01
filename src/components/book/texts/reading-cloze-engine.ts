import type { PassageVocabResult } from "./passage-vocab";
import { inflectionCandidates, normalizeWord } from "@/lib/word-morphology";

export interface ClozeBlankMeta {
  blankId: number;
  answer: string;
  baseWord: string;
  hintFa: string;
  paragraphIndex: number;
}

export type ClozeSegment =
  | { kind: "text"; value: string }
  | { kind: "blank"; blankId: number; answer: string; baseWord: string; hintFa: string };

export interface ClozeBankItem {
  tokenId: string;
  label: string;
  normalized: string;
}

export interface ReadingClozeData {
  paragraphs: ClozeSegment[][];
  blanks: ClozeBlankMeta[];
  bank: ClozeBankItem[];
}

interface LookupMeta {
  baseWord: string;
  hintFa: string;
  priority: number; // 0 = current lesson target, 1 = other book vocab, 2 = fallback content word
}

const STOPWORDS = new Set([
  "about", "above", "after", "again", "against", "always", "among", "another",
  "around", "because", "before", "behind", "below", "between", "could", "during",
  "every", "first", "found", "great", "having", "house", "into", "large", "later",
  "little", "might", "never", "other", "people", "place", "right", "shall", "should",
  "since", "small", "something", "started", "still", "their", "there", "these",
  "thing", "things", "think", "those", "though", "through", "today", "under",
  "until", "where", "which", "while", "without", "would", "years", "young",
]);

function hashText(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function deterministicShuffle<T>(items: readonly T[], seed: string): T[] {
  const arr = [...items];
  let s = hashText(seed) || 1;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildTargetLookup(
  paragraphs: readonly { en: string }[],
  passageVocab: PassageVocabResult,
): Map<string, LookupMeta> {
  const lookup = new Map<string, LookupMeta>();
  const addEntries = (entries: PassageVocabResult["lessonVocabMatches"], priority: number) => {
    for (const entry of entries) {
      const norm = normalizeWord(entry.word);
      if (!norm || norm.includes(" ") || norm.length < 4) continue;
      if (priority === 1 && STOPWORDS.has(norm)) continue;
      const shortFa = entry.meaning.split(/[,،؛;]/)[0]?.trim() || entry.meaning;
      if (!lookup.has(norm)) lookup.set(norm, { baseWord: entry.word, hintFa: shortFa, priority });
    }
  };
  addEntries(passageVocab.lessonVocabMatches, 0);
  addEntries(passageVocab.otherBookVocabMatches, 1);

  if (lookup.size >= 4) return lookup;

  const freq = new Map<string, number>();
  for (const p of paragraphs) {
    for (const raw of p.en.split(/[^A-Za-z'’-]+/)) {
      const n = normalizeWord(raw);
      if (n.length >= 5 && !STOPWORDS.has(n)) freq.set(n, (freq.get(n) ?? 0) + 1);
    }
  }
  for (const w of [...freq.keys()].sort((a, b) => b.length - a.length).slice(0, 8)) {
    if (!lookup.has(w)) lookup.set(w, { baseWord: w, hintFa: "", priority: 2 });
  }
  return lookup;
}

function matchLookupKey(word: string, lookup: ReadonlyMap<string, LookupMeta>): string | null {
  const norm = normalizeWord(word);
  if (norm.length < 4) return null;
  if (lookup.has(norm)) return norm;
  for (const cand of inflectionCandidates(norm)) {
    if (lookup.has(cand)) return cand;
  }
  return null;
}

/**
 * Transforms reading paragraphs into an interactive cloze exercise using matched
 * vocabulary from `passage-vocab.ts`, prioritizing current-lesson targets first
 * and skipping short function words (with a deterministic content-word fallback).
 */
export function buildReadingCloze(
  paragraphs: readonly { en: string }[],
  passageVocab: PassageVocabResult,
  maxBlanks = 8,
): ReadingClozeData {
  const lookup = buildTargetLookup(paragraphs, passageVocab);
  const tokenized = paragraphs.map((p) => p.en.split(/([A-Za-z][A-Za-z'’-]*)/));
  const chosenPositions = new Set<string>();
  const usedBaseWords = new Set<string>();

  for (const tier of [0, 1, 2]) {
    if (usedBaseWords.size >= maxBlanks) break;
    for (let pIdx = 0; pIdx < tokenized.length && usedBaseWords.size < maxBlanks; pIdx += 1) {
      const parts = tokenized[pIdx];
      for (let tIdx = 0; tIdx < parts.length && usedBaseWords.size < maxBlanks; tIdx += 1) {
        const part = parts[tIdx];
        if (!part || !/^[A-Za-z]/.test(part)) continue;
        const key = matchLookupKey(part, lookup);
        const meta = key ? lookup.get(key) : undefined;
        if (!key || !meta || meta.priority !== tier || usedBaseWords.has(key)) continue;
        usedBaseWords.add(key);
        chosenPositions.add(`${pIdx}:${tIdx}`);
      }
    }
  }

  const blanks: ClozeBlankMeta[] = [];
  const segmented: ClozeSegment[][] = [];

  for (let pIdx = 0; pIdx < tokenized.length; pIdx += 1) {
    const segs: ClozeSegment[] = [];
    for (let tIdx = 0; tIdx < tokenized[pIdx].length; tIdx += 1) {
      const part = tokenized[pIdx][tIdx];
      if (!part) continue;
      if (!chosenPositions.has(`${pIdx}:${tIdx}`)) {
        segs.push({ kind: "text", value: part });
        continue;
      }
      const key = matchLookupKey(part, lookup);
      const meta = key ? lookup.get(key) : undefined;
      if (!meta) {
        segs.push({ kind: "text", value: part });
        continue;
      }
      const blankId = blanks.length;
      blanks.push({ blankId, answer: part, baseWord: meta.baseWord, hintFa: meta.hintFa, paragraphIndex: pIdx });
      segs.push({ kind: "blank", blankId, answer: part, baseWord: meta.baseWord, hintFa: meta.hintFa });
    }
    segmented.push(segs);
  }

  const bankSource: ClozeBankItem[] = blanks.map((b) => ({
    tokenId: `b-${b.blankId}`,
    label: b.answer,
    normalized: b.answer.toLowerCase(),
  }));
  return {
    paragraphs: segmented,
    blanks,
    bank: deterministicShuffle(bankSource, paragraphs.map((p) => p.en).join("|")),
  };
}
