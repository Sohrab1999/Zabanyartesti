import type { VocabEntry } from "@/data/types";
import { inflectionCandidates, normalizeWord } from "@/lib/word-morphology";

export interface PassageVocabResult {
  lessonVocabMatches: VocabEntry[];
  otherBookVocabMatches: VocabEntry[];
  totalMatchedCount: number;
}

const TOKEN_SPLIT_RE = /[^A-Za-z'’-]+/;

function buildPassageIndex(texts: readonly string[]): {
  singleRoots: Set<string>;
  normalizedJoined: string;
} {
  const singleRoots = new Set<string>();
  const normalizedParts: string[] = [];

  for (const rawText of texts) {
    if (!rawText) continue;
    const cleanedLine = rawText
      .replace(/[’‘]/g, "'")
      .toLowerCase()
      .replace(/[^a-z0-9' \-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (cleanedLine) normalizedParts.push(cleanedLine);

    for (const piece of rawText.split(TOKEN_SPLIT_RE)) {
      const norm = normalizeWord(piece);
      if (!norm) continue;
      for (const cand of inflectionCandidates(norm)) {
        singleRoots.add(cand);
      }
    }
  }

  return {
    singleRoots,
    normalizedJoined: ` ${normalizedParts.join("  ")} `,
  };
}

function matchesEntryInPassage(
  entryWord: string,
  singleRoots: ReadonlySet<string>,
  normalizedJoined: string,
): boolean {
  const norm = normalizeWord(entryWord);
  if (!norm) return false;

  if (norm.includes(" ")) {
    const phrase = norm.replace(/\s+/g, " ");
    return normalizedJoined.includes(` ${phrase} `);
  }

  if (singleRoots.has(norm)) return true;
  for (const cand of inflectionCandidates(norm)) {
    if (singleRoots.has(cand)) return true;
  }
  return false;
}

/**
 * استخراج دقیق واژگان هدف حاضر در متن یا مکالمه با تشخیص ریخت‌شناسی (`normalizeWord` + `inflectionCandidates`)
 * و تفکیک شفاف میان واژگان همین درس (`lessonVocabMatches`) و سایر واژگان کتاب (`otherBookVocabMatches`).
 */
export function extractPassageTargetVocab(
  texts: readonly string[],
  lessonNumber: number,
  allVocab: readonly VocabEntry[],
): PassageVocabResult {
  if (texts.length === 0 || allVocab.length === 0) {
    return { lessonVocabMatches: [], otherBookVocabMatches: [], totalMatchedCount: 0 };
  }

  const { singleRoots, normalizedJoined } = buildPassageIndex(texts);
  const lessonVocabMatches: VocabEntry[] = [];
  const otherBookVocabMatches: VocabEntry[] = [];
  const seenLesson = new Set<string>();
  const seenOther = new Set<string>();

  for (const entry of allVocab) {
    if (entry.lesson !== lessonNumber) continue;
    const key = normalizeWord(entry.word);
    if (!key || seenLesson.has(key)) continue;
    if (matchesEntryInPassage(entry.word, singleRoots, normalizedJoined)) {
      seenLesson.add(key);
      lessonVocabMatches.push(entry);
    }
  }

  for (const entry of allVocab) {
    if (entry.lesson === lessonNumber) continue;
    const key = normalizeWord(entry.word);
    if (!key || seenLesson.has(key) || seenOther.has(key)) continue;
    if (matchesEntryInPassage(entry.word, singleRoots, normalizedJoined)) {
      seenOther.add(key);
      otherBookVocabMatches.push(entry);
    }
  }

  return {
    lessonVocabMatches,
    otherBookVocabMatches,
    totalMatchedCount: lessonVocabMatches.length + otherBookVocabMatches.length,
  };
}
