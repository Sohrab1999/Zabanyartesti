/**
 * منطق دامنهٔ مبحث `[g7-6-1]` — سؤال با `Where` و `What` (`Where & What Questions`).
 * منطبق با صفحه ۸۹ جزوهٔ پایه هفتم (`src/data/grade-7/grammar.ts` خطوط ۶۷۶–۷۲۲).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G7_6_1_TRANSFORMATIONS = [
  { statement: "They live in Tehran.", question: "Where do they live?" },
  { statement: "Samira is in Karaj.", question: "Where is Samira?" },
] as const;

export const TEXTBOOK_G7_6_1_WH_TABLE = [
  { wh: "what", meaningFa: "چه، چه چیز، چه‌کاره" },
  { wh: "where", meaningFa: "کجا، چه مکانی" },
] as const;

export const TEXTBOOK_G7_6_1_COMMON_QUESTIONS = [
  "Where are you?",
  "Where is he / she / it?",
  "Where are they?",
  "What are they doing?",
  "What is he/she doing?",
] as const;

export const TEXTBOOK_G7_6_1_PRONUNCIATION_SAMPLE = {
  word: "working",
  sentence: "He's working.",
  phoneme: "/w/",
} as const;

const SUBJ_SG = "(?:he|she|it|samira|ali|reza|mina|sara|amir|zahra|dad|mom|my\\s+[a-z]+|the\\s+(?:boy|girl|man|woman|car|cat|book|teacher|student))";
const SUBJ_PL = "(?:you|we|they|the\\s+[a-z]+s|my\\s+[a-z]+s|[a-z]+\\s+and\\s+[a-z]+)";
const SUBJ_ANY = `(?:i|${SUBJ_SG}|${SUBJ_PL})`;
const MAIN_VERBS = "(?:live|work|study|play|go|eat|read|watch|wash|fix|cook)";
const MAIN_VERBS_3SG = "(?:lives|works|studies|plays|goes|eats|reads|watches|washes|fixes|cooks)";

const RE_KEPT_PLACE = /\bwhere\b.*\b(?:in|at|on)\s+(?:the\s+)?[a-z]+\b/i;
const RE_WHERE_DOING = /^where\b.*\bdoing\b/i;
const RE_WHAT_LIVE = /^what\s+(?:do|does)\s+[a-z]+(?:\s+[a-z]+)?\s+live\b/i;

const RE_WHERE_SUBJ_DIRECT_VERB = new RegExp(`^where\\s+${SUBJ_ANY}\\s+(?:${MAIN_VERBS}|${MAIN_VERBS_3SG})\\b`, "i");
const RE_WHERE_VERB_SUBJ = new RegExp(`^where\\s+(?:${MAIN_VERBS}|${MAIN_VERBS_3SG})\\s+${SUBJ_ANY}\\b`, "i");
const RE_WHERE_BE_MAIN_VERB = new RegExp(`^where\\s+(?:am|is|are)\\s+${SUBJ_ANY}\\s+${MAIN_VERBS}\\b`, "i");
const RE_WHERE_DOES_3SG_VERB = new RegExp(`^where\\s+does\\s+${SUBJ_ANY}\\s+${MAIN_VERBS_3SG}\\b`, "i");
const RE_WHERE_BAD_DO_DOES_AGR = new RegExp(
  `^where\\s+(?:do\\s+${SUBJ_SG}|does\\s+(?:i|${SUBJ_PL}))\\s+${MAIN_VERBS}\\b`,
  "i",
);

const RE_WRONG_WH_ORDER = new RegExp(`^(?:where|what)\\s+${SUBJ_ANY}\\s+(?:am|is|are|do|does)\\b`, "i");
const RE_BAD_BE_AGR = new RegExp(
  `^(?:where|what)\\s+(?:is\\s+(?:i|${SUBJ_PL})|are\\s+(?:i|${SUBJ_SG})|am\\s+(?:${SUBJ_SG}|${SUBJ_PL}))\\b`,
  "i",
);
const RE_VALID_WHERE_BE = new RegExp(`^where\\s+(?:am\\s+i|is\\s+${SUBJ_SG}|are\\s+${SUBJ_PL})(?:\\s*\\?|\\s|$)`, "i");
const RE_VALID_WHERE_DO = new RegExp(
  `^where\\s+(?:do\\s+(?:i|${SUBJ_PL})|does\\s+${SUBJ_SG})\\s+${MAIN_VERBS}\\b`,
  "i",
);
const RE_VALID_WHAT_BE = new RegExp(`^what\\s+(?:am\\s+i|is\\s+${SUBJ_SG}|are\\s+${SUBJ_PL})\\b`, "i");

function cleanText(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

export function detectKeptPlaceInWhereQuestionError(text: string): boolean {
  const c = cleanText(text);
  return Boolean(c) && RE_KEPT_PLACE.test(c);
}

export function detectWhatVsWhereConfusionError(text: string): boolean {
  const c = cleanText(text);
  return Boolean(c) && (RE_WHERE_DOING.test(c) || RE_WHAT_LIVE.test(c));
}

export function detectMissingDoDoesInWhereQuestionError(text: string): boolean {
  const c = cleanText(text);
  if (!c) return false;
  return (
    RE_WHERE_SUBJ_DIRECT_VERB.test(c) ||
    RE_WHERE_VERB_SUBJ.test(c) ||
    RE_WHERE_BE_MAIN_VERB.test(c) ||
    RE_WHERE_DOES_3SG_VERB.test(c) ||
    RE_WHERE_BAD_DO_DOES_AGR.test(c)
  );
}

export function detectWrongWhWordOrderError(text: string): boolean {
  const c = cleanText(text);
  return Boolean(c) && RE_WRONG_WH_ORDER.test(c);
}

export interface WhereLocationAnalysis {
  startsWithWhereQuestion: boolean;
  hasValidAuxBeforeSubject: boolean;
  omitsLocationPhrase: boolean;
}

export function analyzeWhereLocationQuestion(text: string): WhereLocationAnalysis {
  const c = cleanText(text);
  const words = c ? c.replace(/[?!.,]+/g, "").split(" ").filter(Boolean) : [];
  const startsWithWhereQuestion = /^where\b/i.test(c) && words.length >= 3 && !detectWhatVsWhereConfusionError(c);
  const hasValidAuxBeforeSubject =
    startsWithWhereQuestion &&
    !RE_BAD_BE_AGR.test(c) &&
    !detectMissingDoDoesInWhereQuestionError(c) &&
    !detectWrongWhWordOrderError(c) &&
    (RE_VALID_WHERE_BE.test(c) || RE_VALID_WHERE_DO.test(c));
  const omitsLocationPhrase = startsWithWhereQuestion && !detectKeptPlaceInWhereQuestionError(c);
  return { startsWithWhereQuestion, hasValidAuxBeforeSubject, omitsLocationPhrase };
}

export interface WhatDoingAnalysis {
  startsWithWhat: boolean;
  hasValidBeBeforeSubject: boolean;
  hasDoingEnding: boolean;
}

export function analyzeWhatDoingQuestion(text: string): WhatDoingAnalysis {
  const c = cleanText(text);
  const startsWithWhat = /^what\b/i.test(c) && !detectWhatVsWhereConfusionError(c);
  const hasValidBeBeforeSubject =
    startsWithWhat &&
    !RE_BAD_BE_AGR.test(c) &&
    !detectWrongWhWordOrderError(c) &&
    RE_VALID_WHAT_BE.test(c);
  const hasDoingEnding = /\bdoing\s*\??\s*$/i.test(c);
  return { startsWithWhat, hasValidBeBeforeSubject, hasDoingEnding };
}
