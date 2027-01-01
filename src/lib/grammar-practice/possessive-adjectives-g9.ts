/**
 * منطق دامنهٔ مبحث [g9-3-2] — صفات ملکی (Possessive Adjectives).
 * منطبق با درس ۳ کتاب پایه نهم (src/data/grade-9/grammar.ts خطوط ۴۶۵ تا ۵۰۲).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM و بدون بک‌تیک خام در رشته‌ها.
 */

export const TEXTBOOK_G9_3_2_ROWS: ReadonlyArray<readonly [string, string, string]> = [
  ["I", "my", "مال من"],
  ["you", "your", "مال تو"],
  ["he", "his", "مال او (مذکر)"],
  ["she", "her", "مال او (مؤنث)"],
  ["it", "its", "مال آن"],
  ["we", "our", "مال ما"],
  ["you", "your", "مال شما"],
  ["they", "their", "مال آنها"],
] as const;

export const TEXTBOOK_G9_3_2_EXAMPLES = [
  "My car is in the yard.",
  "Your book is so boring.",
  "His cat is very quiet.",
  "Her dog is small.",
  "Look at that fox. Its tail is short.",
  "Their room is clean.",
  "Whose wallet is this?",
] as const;

const POSS_ADJS = "(?:my|your|his|her|its|our|their)";
const COMMON_NOUNS =
  "(?:car|book|cat|dog|room|wallet|tail|house|school|bag|pen|phone|bike|desk|chair|box|door|roof|coat|hat|shoes|keys|brother|sister|father|mother|teacher|friend|friends|name|names|home|city|team|class|food|fur|leg|legs|ear|ears|head|body|color|neck|wings|beak)";

const ITS_APOSTROPHE_RE =
  /\bit's\s+(?:tail|name|leg|legs|ear|ears|head|body|color|door|roof|cover|home|food|fur|neck|back|eyes|wing|wings|beak|size|owner|collar)\b/i;
const DOUBLE_DETERMINER_RE = new RegExp(
  "\\b(?:(?:a|an|the)\\s+" + POSS_ADJS + "|" + POSS_ADJS + "\\s+(?:a|an|the))\\s+[a-z]+\\b",
  "i",
);
const WHOS_BEFORE_NOUN_RE = new RegExp("\\bwho's\\s+" + COMMON_NOUNS + "\\b", "i");
const SUBJECT_PRONOUN_BEFORE_NOUN_RE = new RegExp(
  "\\b(?:i|you|he|we|they)\\s+(?:car|cat|dog|room|house|school|bag|wallet|pen|teacher|brother|sister|father|mother|tail|desk|bike)\\b",
  "i",
);

const WHOSE_QUESTION_RE = /\bwhose\s+[a-z]+(?:\s+[a-z']+)*\s*\??/i;
const POSS_ADJ_NOUN_RE = new RegExp("\\b" + POSS_ADJS + "\\s+[a-z]+\\b", "i");
const ITS_NOUN_RE = /\bits\s+[a-z]+\b/i;

function cleanEn(text: string): string {
  return text.trim().replace(/[\u2019\u0060]/g, "'");
}

export function detectItsApostropheError(text: string): boolean {
  const s = cleanEn(text);
  return s ? ITS_APOSTROPHE_RE.test(s) : false;
}

export function detectDoubleDeterminerError(text: string): boolean {
  const s = cleanEn(text);
  return s ? DOUBLE_DETERMINER_RE.test(s) : false;
}

export function detectWhoseVsWhosError(text: string): boolean {
  const s = cleanEn(text);
  return s ? WHOS_BEFORE_NOUN_RE.test(s) : false;
}

export function detectSubjectPronounBeforeNounError(text: string): boolean {
  const s = cleanEn(text);
  return s ? SUBJECT_PRONOUN_BEFORE_NOUN_RE.test(s) : false;
}

function hasAnyG932Error(s: string): boolean {
  return (
    detectItsApostropheError(s) ||
    detectDoubleDeterminerError(s) ||
    detectWhoseVsWhosError(s) ||
    detectSubjectPronounBeforeNounError(s)
  );
}

export interface G932WhoseQaAnalysis {
  hasWhoseQuestion: boolean;
  hasPossessiveAnswer: boolean;
  hasNoErrors: boolean;
}

export function analyzeG932WhoseQa(text: string): G932WhoseQaAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasWhoseQuestion: false, hasPossessiveAnswer: false, hasNoErrors: false };
  return {
    hasWhoseQuestion: WHOSE_QUESTION_RE.test(s),
    hasPossessiveAnswer: POSS_ADJ_NOUN_RE.test(s),
    hasNoErrors: !hasAnyG932Error(s),
  };
}

export interface G932ItsSentenceAnalysis {
  hasItsDeterminer: boolean;
  hasNounAfterIts: boolean;
  hasNoErrors: boolean;
}

export function analyzeG932ItsSentence(text: string): G932ItsSentenceAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasItsDeterminer: false, hasNounAfterIts: false, hasNoErrors: false };
  const hasIts = /\bits\b/i.test(s);
  return {
    hasItsDeterminer: hasIts,
    hasNounAfterIts: ITS_NOUN_RE.test(s),
    hasNoErrors: !hasAnyG932Error(s),
  };
}
