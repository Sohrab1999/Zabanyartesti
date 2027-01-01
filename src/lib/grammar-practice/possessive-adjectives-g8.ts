/**
 * منطق دامنهٔ مبحث [g8-3-1] — صفت‌های ملکی (Possessive Adjectives).
 * منطبق با صفحات ۳۳ و ۳۴ کتاب پایه هشتم (src/data/grade-8/grammar.ts خطوط ۴۶۶–۵۰۸).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G8_3_1_TABLE: ReadonlyArray<readonly [string, string]> = [
  ["I", "my"],
  ["you", "your"],
  ["she", "her"],
  ["he", "his"],
  ["it", "its"],
  ["we", "our"],
  ["you", "your"],
  ["they", "their"],
];

export const TEXTBOOK_G8_3_1_EXAMPLES = [
  "I have a bag. My bag is yellow.",
  "She has two pens. Her pens are on the table.",
  "We have a house. Our house is in this street.",
] as const;

const NOUNS =
  "(?:bag|bags|pen|pens|house|houses|book|books|car|cars|dog|cat|sister|sisters|brother|brothers|friend|friends|bike|bikes|desk|room|classroom|school|mosques|milk|phone|phones|shoes)";

function cleanEn(text: string): string {
  return text.trim().replace(/[’`]/g, "'");
}

export function detectSubjectPronounInsteadOfPossessiveError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return new RegExp(`\\b(?:i|you|he|she|it|we|they)\\s+${NOUNS}\\b`, "i").test(s);
}

export function detectChoosingTheirForPluralObjectError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  const hasSingularOwner =
    /\b(?:she|he|it|ali|sara|reza|maryam|my\s+(?:friend|brother|sister))\s+has\b/i.test(s);
  return hasSingularOwner && /\btheir\b/i.test(s);
}

export function detectStandalonePossessiveAdjError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\b(?:is|are|am)\s+(?:my|your|her|our|their|its)\s*[.!?]?$/i.test(s) ||
    /\bit's\s+(?:old|new|big|small|milk|color|name|mosques)\b/i.test(s)
  );
}

export function detectHisHerGenderSwapError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  const femaleOwner = /\b(?:she|sara|maryam|mina|my\s+sister|her\s+mother)\s+has\b/i.test(s);
  const maleOwner = /\b(?:he|ali|reza|amir|my\s+brother|his\s+father)\s+has\b/i.test(s);
  return (femaleOwner && /\bhis\b/i.test(s)) || (maleOwner && /\bher\b/i.test(s));
}

export interface G831PairAnalysis {
  hasOwnerLeadSentence: boolean;
  hasCorrectPossessiveBeforeNoun: boolean;
  hasNoPossessiveErrors: boolean;
}

export function analyzeG831TheyPair(text: string): G831PairAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return {
      hasOwnerLeadSentence: false,
      hasCorrectPossessiveBeforeNoun: false,
      hasNoPossessiveErrors: false,
    };
  }
  const hasOwnerLeadSentence = /\bthey\s+have\b/i.test(s);
  const hasCorrectPossessiveBeforeNoun =
    /\btheir\s+[a-z]{2,}\s+(?:is|are)\b/i.test(s) &&
    !detectSubjectPronounInsteadOfPossessiveError(s);
  const hasNoPossessiveErrors =
    !detectSubjectPronounInsteadOfPossessiveError(s) &&
    !detectStandalonePossessiveAdjError(s);
  return {
    hasOwnerLeadSentence,
    hasCorrectPossessiveBeforeNoun,
    hasNoPossessiveErrors,
  };
}

export function analyzeG831HePluralPair(text: string): G831PairAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return {
      hasOwnerLeadSentence: false,
      hasCorrectPossessiveBeforeNoun: false,
      hasNoPossessiveErrors: false,
    };
  }
  const hasOwnerLeadSentence = /\bhe\s+has\b/i.test(s);
  const hasCorrectPossessiveBeforeNoun =
    /\bhis\s+[a-z]{2,}\s+(?:are|is)\b/i.test(s) &&
    !detectChoosingTheirForPluralObjectError(s);
  const hasNoPossessiveErrors =
    !detectSubjectPronounInsteadOfPossessiveError(s) &&
    !detectChoosingTheirForPluralObjectError(s) &&
    !detectHisHerGenderSwapError(s) &&
    !detectStandalonePossessiveAdjError(s);
  return {
    hasOwnerLeadSentence,
    hasCorrectPossessiveBeforeNoun,
    hasNoPossessiveErrors,
  };
}
