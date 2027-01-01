"use client";

import type { GrammarLesson, IrregularVerb } from "@/data/types";
import {
  DEFAULT_GRAMMAR_PREFS,
  normalizeGrammarPrefs,
  normalizePersianDigits,
  type GrammarStudioPrefs,
  type StudyViewMode,
  type VerbMaskMode,
  type VerbPatternFilter,
  type VerbPatternId,
} from "./grammar-state-model";
import {
  getGrammarStudioPrefs,
  updateGrammarStudioPrefs,
  useGrammarStudioPrefs,
} from "./grammar-studio-store";

export {
  DEFAULT_GRAMMAR_PREFS,
  normalizeGrammarPrefs,
  getGrammarStudioPrefs,
  updateGrammarStudioPrefs,
  useGrammarStudioPrefs,
  type GrammarStudioPrefs,
  type StudyViewMode,
  type VerbMaskMode,
  type VerbPatternFilter,
  type VerbPatternId,
};

export interface GrammarMiniCloze {
  promptEn: string;
  answerWord: string;
  options: string[];
  fa: string;
}

const GRAMMAR_FOCUS_TOKENS = new Set([
  "was", "were", "had", "have", "has", "will", "would", "can", "could", "should",
  "must", "might", "who", "which", "that", "where", "while", "when", "made", "make",
  "do", "did", "done", "take", "took", "taken", "depends", "depend", "proud",
  "interested", "going", "been", "being", "than", "more", "most", "himself", "herself",
  "themselves", "myself", "yourself", "ourselves", "already", "since", "for",
]);

const DISTRACTOR_BANK: Record<string, [string, string]> = {
  was: ["were", "had"],
  were: ["was", "have"],
  had: ["has", "will"],
  have: ["has", "had"],
  has: ["have", "doing"],
  will: ["would", "did"],
  would: ["will", "can"],
  who: ["which", "where"],
  which: ["who", "when"],
  made: ["did", "took"],
  do: ["make", "take"],
  depends: ["proud", "interested"],
  proud: ["interested", "depend"],
  interested: ["proud", "depends"],
};

function cleanVerbToken(form: string): string {
  return form.split("/")[0].trim().toLowerCase();
}

export function classifyIrregularVerbPattern(verb: IrregularVerb): VerbPatternId {
  const b = cleanVerbToken(verb.base);
  const p = cleanVerbToken(verb.past);
  const pp = cleanVerbToken(verb.participle);
  if (b === p && p === pp) return "AAA";
  if (p === pp) return "ABB";
  if (b === pp) return "ABA";
  return "ABC";
}

export function getVerbPatternLabel(pattern: VerbPatternId): string {
  if (pattern === "AAA") return "۳ شکل یکسان (A-A-A)";
  if (pattern === "ABB") return "گذشته و مفعول یکسان (A-B-B)";
  if (pattern === "ABA") return "اول و سوم یکسان (A-B-A)";
  return "۳ شکل متفاوت (A-B-C)";
}

export function buildGrammarMiniCloze(lesson: GrammarLesson): GrammarMiniCloze | null {
  for (const b of lesson.blocks) {
    if (b.kind !== "examples" || !b.items || b.items.length === 0) continue;
    const item = b.items[0];
    const rawTokens = item.en.trim().split(/\s+/);
    const cleaned = rawTokens.map((t) => t.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ""));
    let targetIdx = cleaned.findIndex((w) => GRAMMAR_FOCUS_TOKENS.has(w.toLowerCase()));
    if (targetIdx < 0) {
      targetIdx = cleaned.findIndex((w, idx) => idx > 0 && w.length >= 4 && /^[A-Za-z]+$/.test(w));
    }
    if (targetIdx < 0) continue;
    const answerWord = cleaned[targetIdx];
    const lower = answerWord.toLowerCase();
    const promptEn = rawTokens
      .map((tok, idx) => (idx === targetIdx ? tok.replace(answerWord, "_____") : tok))
      .join(" ");
    const pair = DISTRACTOR_BANK[lower] ?? [
      lower.endsWith("ed") ? lower.replace(/ed$/, "ing") : `${lower}ed`,
      lower.endsWith("s") ? lower.slice(0, -1) : `${lower}s`,
    ];
    const options = [answerWord, pair[0], pair[1]];
    const shift = lesson.id.length % 3;
    const rotated = [...options.slice(shift), ...options.slice(0, shift)];
    return { promptEn, answerWord, options: rotated, fa: item.fa };
  }
  return null;
}

export function filterGrammarByQuery(
  lessons: readonly GrammarLesson[],
  query: string,
): GrammarLesson[] {
  const q = normalizePersianDigits(query).trim().toLowerCase();
  if (!q) return [...lessons];
  return lessons.filter((g) => {
    const lessonMeta = normalizePersianDigits(
      `${g.lesson} درس ${g.lesson} ${g.lesson === 0 ? "پایه 7 8 9" : ""} ${g.title} ${g.titleFa} ${g.summary}`,
    ).toLowerCase();
    if (lessonMeta.includes(q)) return true;
    return g.blocks.some((b) => {
      if (b.title && normalizePersianDigits(b.title).toLowerCase().includes(q)) return true;
      if (b.text && normalizePersianDigits(b.text).toLowerCase().includes(q)) return true;
      if (b.items?.some((it) => normalizePersianDigits(`${it.en} ${it.fa}`).toLowerCase().includes(q))) return true;
      if (b.rows?.some((r) => r.some((c) => normalizePersianDigits(c).toLowerCase().includes(q)))) return true;
      return false;
    });
  });
}

export function toggleCompletedLessonId(list: readonly string[], lessonId: string): string[] {
  return list.includes(lessonId) ? list.filter((id) => id !== lessonId) : [...list, lessonId];
}
