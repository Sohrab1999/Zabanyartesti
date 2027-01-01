/**
 * منطق دامنهٔ مبحث [g9-1-1] — ترتیب اجزای جمله و ضمایر فاعلی (Word Order & Subject Pronouns).
 * منطبق با درس ۱ کتاب پایه نهم (src/data/grade-9/grammar.ts خطوط ۱۰ تا ۶۱).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G9_1_1_EXAMPLES = [
  "I study English every night.",
  "You are very beautiful.",
  "Alex is my classmate. He is very clever.",
  "Sara is absent today. I think she is sick.",
  "There's a dog in the yard. It is very big.",
  "We are going to cinema tonight. Do you like to come?",
  "Reza and Mahdi are wealthy. They work for a famous company.",
] as const;

export const TEXTBOOK_G9_1_1_PRONOUNS = [
  "I",
  "You",
  "He / She / It",
  "We",
  "You",
  "They",
] as const;

export const TEXTBOOK_G9_1_1_AUXILIARIES = [
  "am", "is", "are", "was", "were",
  "do", "does", "did",
  "can", "could", "should", "may", "might", "will", "shall", "would",
  "have", "has", "had",
] as const;

const MANNER_RE = /\b(?:well|fast|hard|carefully|quietly|politely|clearly|slowly|easily|happily|nicely)\b/i;
const PLACE_RE = /\b(?:in\s+the\s+(?:city|park|yard|class|classroom|library|room|garden)|at\s+(?:home|school|work)|to\s+(?:the\s+)?(?:cinema|school|park)|in\s+(?:class|iran|tehran)|here|there|on\s+the\s+wall)\b/i;
const TIME_RE = /\b(?:every\s+(?:day|night|morning|evening|week|friday)|today|tonight|yesterday|now|always|on\s+fridays|at\s+\d+\s+o'clock|in\s+the\s+morning)\b/i;
const AUX_RE = new RegExp(`^(?:${TEXTBOOK_G9_1_1_AUXILIARIES.join("|")})\\b`, "i");

function cleanEn(text: string): string {
  return text.trim().replace(/[’`]/g, "'");
}

export function detectPersianWordOrderError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  const timeBeforePlace = new RegExp(`${TIME_RE.source}.*?${PLACE_RE.source}`, "i");
  const placeBeforeManner = new RegExp(`${PLACE_RE.source}.*?${MANNER_RE.source}`, "i");
  const timeOrPlaceBeforeVerb = /\b(?:i|he|she|we|they)\s+(?:every\s+(?:night|day|morning)|today|tonight|in\s+the\s+\w+|at\s+school)\s+(?:study|studies|play|plays|drive|drives|write|writes|speak|speaks|go|goes|work|works)\b/i;
  const objBeforeVerb = /\b(?:i|he|she|we|they)\s+(?:every\s+\w+\s+)?(?:english|homework|her\s+homework|movies|football)\s+(?:study|studies|do|does|write|writes|watch|watches|play|plays)\b/i;
  return timeBeforePlace.test(s) || placeBeforeManner.test(s) || timeOrPlaceBeforeVerb.test(s) || objBeforeVerb.test(s);
}

export function detectHeSheForUnknownAnimalError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\b(?:a|the)\s+(?:dog|cat|bird|horse|tiger|elephant|lion|fish)\b[^.?!]*[.?!]?\s*(?:i\s+think\s+)?\b(?:he|she)\s+(?:is|was|has|runs|sleeps)\b/i.test(s) ||
    /^(?:he|she)$/i.test(s)
  );
}

export function detectSingularPronounForCompoundSubjectError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\b[a-z]+\s+and\s+[a-z]+\b[^.?!]*[.?!]\s*(?:he|she)\s+(?:is|was|work|works|are|study|studies)\b/i.test(s) ||
    /\b(?:reza\s+and\s+mahdi|ali\s+and\s+i|sara\s+and\s+maryam)\b[^.?!]*\b(?:he|she|me|him)\b/i.test(s)
  );
}

export function detectWrongAuxiliaryQuestionOrNegativeError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  const auxNeg = `(?:${TEXTBOOK_G9_1_1_AUXILIARIES.join("|")})`;
  const notBeforeAux = new RegExp(`\\bnot\\s+${auxNeg}\\b`, "i");
  const uninvertedQuestion = /\b(?:they|he|she|we|you|i)\s+(?:can|will|should|are|is|were|was)\b[^?]*\?\s*$/i;
  const doWithModalOrBe = /\b(?:do|does|did)\s+(?:you|they|he|she|we)\s+(?:can|will|should|are|is|was|were)\b/i;
  return notBeforeAux.test(s) || uninvertedQuestion.test(s) || doWithModalOrBe.test(s);
}

export interface G911MptSentenceAnalysis {
  hasSubjectAndVerb: boolean;
  hasPlaceBeforeTimeOrder: boolean;
  hasMannerPlaceTimeChain: boolean;
  hasNoWordOrderErrors: boolean;
}

export function analyzeG911MptSentence(text: string): G911MptSentenceAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return {
      hasSubjectAndVerb: false,
      hasPlaceBeforeTimeOrder: false,
      hasMannerPlaceTimeChain: false,
      hasNoWordOrderErrors: false,
    };
  }
  const hasSubjectAndVerb = /^(?:i|you|he|she|it|we|they|[a-z]{2,}(?:\s+and\s+[a-z]{2,})?)\s+(?:(?:am|is|are|was|were|can|will|should|do|does|did)\s+)?[a-z]+/i.test(s);
  const placeMatch = s.match(PLACE_RE);
  const timeMatch = s.match(TIME_RE);
  const mannerMatch = s.match(MANNER_RE);
  const hasPlaceBeforeTimeOrder =
    Boolean(placeMatch && timeMatch && (placeMatch.index ?? 0) < (timeMatch.index ?? 0));
  const hasMannerPlaceTimeChain =
    hasPlaceBeforeTimeOrder &&
    Boolean(mannerMatch && (mannerMatch.index ?? 0) < (placeMatch!.index ?? 0));
  const noErrors =
    !detectPersianWordOrderError(s) &&
    !detectHeSheForUnknownAnimalError(s) &&
    !detectWrongAuxiliaryQuestionOrNegativeError(s);
  return {
    hasSubjectAndVerb,
    hasPlaceBeforeTimeOrder,
    hasMannerPlaceTimeChain,
    hasNoWordOrderErrors: noErrors,
  };
}

export interface G911AuxQuestionAnalysis {
  startsWithAuxiliaryAndSubject: boolean;
  endsWithQuestionMark: boolean;
  hasNoAuxQuestionError: boolean;
}

export function analyzeG911AuxQuestion(text: string): G911AuxQuestionAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { startsWithAuxiliaryAndSubject: false, endsWithQuestionMark: false, hasNoAuxQuestionError: false };
  }
  const startsWithAuxiliaryAndSubject =
    AUX_RE.test(s) &&
    new RegExp(`^(?:${TEXTBOOK_G9_1_1_AUXILIARIES.join("|")})\\s+(?:i|you|he|she|it|we|they|[a-z]{2,})\\s+[a-z]+`, "i").test(s);
  const endsWithQuestionMark = /\?\s*$/.test(s);
  const bad =
    detectWrongAuxiliaryQuestionOrNegativeError(s) ||
    detectPersianWordOrderError(s);
  return {
    startsWithAuxiliaryAndSubject,
    endsWithQuestionMark,
    hasNoAuxQuestionError: startsWithAuxiliaryAndSubject && !bad,
  };
}
