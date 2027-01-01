const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "but", "is", "are", "was", "were", "be", "been",
  "being", "am", "to", "of", "in", "on", "at", "for", "with", "by", "from", "as",
  "that", "this", "it", "he", "she", "they", "we", "you", "i", "his", "her", "their",
  "our", "your", "my", "its", "him", "them", "us", "me", "do", "does", "did", "have",
  "has", "had", "will", "would", "can", "could", "should", "may", "might", "must",
  "very", "so", "too", "also", "then", "than", "into", "out", "up", "down",
]);

function cleanToken(raw: string): string {
  return raw
    .replace(/[’‘]/g, "'")
    .toLowerCase()
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
}

function tokenizeWords(text: string): string[] {
  return text
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => cleanToken(w).length > 0);
}

export interface SpokenWordResult {
  word: string;
  matched: boolean;
}

export interface ShadowingComparison {
  scorePct: number;
  matchedCount: number;
  totalCount: number;
  words: SpokenWordResult[];
}

/**
 * Compares spoken ASR transcript against the target English sentence word-by-word
 * after punctuation and case normalization.
 */
export function compareSpokenToTarget(targetEn: string, spokenEn: string): ShadowingComparison {
  const targetTokens = tokenizeWords(targetEn);
  const spokenSet = new Set(tokenizeWords(spokenEn).map(cleanToken).filter(Boolean));
  if (targetTokens.length === 0) {
    return { scorePct: 0, matchedCount: 0, totalCount: 0, words: [] };
  }

  let matchedCount = 0;
  const words = targetTokens.map((word) => {
    const key = cleanToken(word);
    const matched = Boolean(key) && spokenSet.has(key);
    if (matched) matchedCount += 1;
    return { word, matched };
  });

  return {
    scorePct: Math.round((matchedCount / targetTokens.length) * 100),
    matchedCount,
    totalCount: targetTokens.length,
    words,
  };
}

export interface DraftKeywordFeedback {
  overlapPct: number;
  matched: string[];
  missing: string[];
  totalKeywords: number;
  readiness: "strong" | "partial" | "low";
}

function extractKeywords(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tokenizeWords(text)) {
    const k = cleanToken(raw);
    if (k.length < 3 || STOPWORDS.has(k) || seen.has(k)) continue;
    seen.add(k);
    out.push(k);
  }
  return out;
}

/**
 * Evaluates keyword overlap between the learner's English draft and `answerEn`
 * before revealing the sample answer in ReadingExerciseBlock.
 */
export function evaluateDraftKeywords(draftEn: string, answerEn: string): DraftKeywordFeedback {
  const targetKeywords = extractKeywords(answerEn);
  if (targetKeywords.length === 0) {
    return { overlapPct: 0, matched: [], missing: [], totalKeywords: 0, readiness: "low" };
  }

  const draftTokens = new Set(tokenizeWords(draftEn).map(cleanToken).filter(Boolean));
  const matched: string[] = [];
  const missing: string[] = [];

  for (const kw of targetKeywords) {
    const found =
      draftTokens.has(kw) ||
      [...draftTokens].some((dt) => dt.length >= 4 && kw.length >= 4 && (dt.startsWith(kw.slice(0, 4)) && Math.abs(dt.length - kw.length) <= 3));
    if (found) matched.push(kw);
    else missing.push(kw);
  }

  const overlapPct = Math.round((matched.length / targetKeywords.length) * 100);
  const readiness = overlapPct >= 70 ? "strong" : overlapPct >= 35 ? "partial" : "low";
  return {
    overlapPct,
    matched,
    missing,
    totalKeywords: targetKeywords.length,
    readiness,
  };
}
