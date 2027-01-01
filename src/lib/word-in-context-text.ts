import type { BookId } from "../data/books/types";
import {
  forwardForms,
  inflectionCandidates,
  normalizeWord as normalize,
} from "./word-morphology";

export { forwardForms, inflectionCandidates, normalize };

export type ContextRefKind = "conversation" | "grammar" | "reading" | "quote";
export type TranslationLevel = "sentence" | "paragraph";

export interface ContextSourceInfo {
  lessonLabel: string | null;
  contentType: string;
  printedSource: string | null;
}

export interface ContextSentence {
  bookId: BookId;
  refKind: ContextRefKind;
  refId: string;
  sentIdx: number;
  en: string;
  fa: string;
  level: TranslationLevel;
  spanStart: number;
  spanEnd: number;
  source: ContextSourceInfo;
  paraEn?: string;
  paraFa?: string;
  paraSentenceStart?: number;
}

export interface WordContextResult {
  sentences: ContextSentence[];
  degraded: boolean;
}

export interface Token {
  norm: string;
  start: number;
  end: number;
}

export interface StoredSentence {
  sentence: ContextSentence;
  tokens: Token[];
}

export interface SentenceIndex {
  sentences: StoredSentence[];
  byToken: Map<string, number[]>;
  verbReverse: Map<string, string>;
  verbForward: Map<string, string[]>;
}

export const WORD_CONTEXT_MAX_RESULTS = 12;

export function buildFormSet(
  norm: string,
  verbReverse: Map<string, string>,
  verbForward: Map<string, string[]>,
): Set<string> {
  const set = new Set<string>();
  for (const c of inflectionCandidates(norm)) {
    if (!c) continue;
    set.add(c);
    for (const f of forwardForms(c)) set.add(f);
    const base = verbReverse.get(c);
    if (base) {
      set.add(base);
      for (const f of forwardForms(base)) set.add(f);
      const irregular = verbForward.get(base);
      if (irregular) {
        for (const form of irregular) set.add(form);
      }
    }
  }
  const directIrregular = verbForward.get(norm);
  if (directIrregular) {
    for (const form of directIrregular) set.add(form);
  }
  set.delete("");
  return set;
}

const CJK_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;
const PERSIAN_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function hasValidFa(fa: string | undefined | null): boolean {
  if (!fa) return false;
  const t = fa.trim();
  if (!t || CJK_RE.test(t)) return false;
  return PERSIAN_RE.test(t);
}

const ABBREV_RE = /\b(?:Mr|Mrs|Ms|Dr|a\.m|p\.m|e\.g|i\.e|etc)\./g;
const DECIMAL_RE = /(\d)\.(\d)/g;
const DOT_SENTINEL = "¤";

export function splitSentences(en: string): string[] {
  const protectedText = en
    .replace(ABBREV_RE, (m) => m.replace(/\./g, DOT_SENTINEL))
    .replace(DECIMAL_RE, "$1¤$2");
  const pieces: string[] = [];
  let start = 0;
  const boundary = /[.!?]+["')\]]*(?=\s|$)/g;
  for (const m of protectedText.matchAll(boundary)) {
    const end = (m.index ?? 0) + m[0].length;
    if (end > start) pieces.push(protectedText.slice(start, end));
    start = end;
  }
  if (start < protectedText.length) pieces.push(protectedText.slice(start));
  return pieces.map((p) => p.split(DOT_SENTINEL).join(".").trim()).filter((p) => p.length > 0);
}

const WORD_RE = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;

export function tokenize(en: string): Token[] {
  const tokens: Token[] = [];
  for (const m of en.matchAll(WORD_RE)) {
    const start = m.index ?? 0;
    const raw = m[0];
    const norm = normalize(raw);
    if (norm) tokens.push({ norm, start, end: start + raw.length });
  }
  return tokens;
}

export function firstSpan(tokens: Token[], set: Set<string>): { start: number; end: number } | null {
  for (const t of tokens) {
    if (set.has(t.norm)) return { start: t.start, end: t.end };
  }
  return null;
}

export function phraseSpan(tokens: Token[], en: string, sets: Set<string>[]): { start: number; end: number } | null {
  const n = sets.length;
  if (tokens.length < n) return null;
  for (let i = 0; i + n <= tokens.length; i++) {
    let ok = true;
    for (let j = 0; j < n; j++) {
      if (!sets[j].has(tokens[i + j].norm)) { ok = false; break; }
      if (j > 0 && !/^\s+$/.test(en.slice(tokens[i + j - 1].end, tokens[i + j].start))) { ok = false; break; }
    }
    if (ok) return { start: tokens[i].start, end: tokens[i + n - 1].end };
  }
  return null;
}
