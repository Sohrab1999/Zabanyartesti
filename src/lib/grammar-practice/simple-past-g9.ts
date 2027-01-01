/**
 * منطق دامنهٔ مبحث [g9-5-1] — زمان گذشته ساده (Simple Past Tense).
 * منطبق با درس ۵ کتاب پایه نهم (src/data/grade-9/grammar.ts خطوط ۵۹۳ تا ۶۳۷، صفحات ۸۳ و ۸۴ کتاب).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM و بدون بک‌تیک خام در رشته‌ها.
 */

export const TEXTBOOK_G9_5_1_FORMULA =
  "Subject + Past Verb (2nd form) + Object + Adverb of Manner + Place + Time";

export const TEXTBOOK_G9_5_1_VERBS_TABLE = [
  { type: "افعال با قاعده", affirmative: "I played", negative: "I did not play", question: "Did I play?" },
  { type: "افعال بی‌قاعده", affirmative: "I spoke", negative: "I did not speak", question: "Did I speak?" },
] as const;

export const TEXTBOOK_G9_5_1_BE_TABLE = [
  { affirmative: "I / he / she / it was", negative: "I was not", question: "Was I?" },
  { affirmative: "you / we / they were", negative: "you were not", question: "Were you?" },
] as const;

export const TEXTBOOK_G9_5_1_IRREGULAR_PAIRS = [
  { base: "speak", past: "spoke" },
  { base: "meet", past: "met" },
  { base: "get", past: "got" },
  { base: "eat", past: "ate" },
  { base: "go", past: "went" },
  { base: "be", past: "was/were" },
] as const;

export const TEXTBOOK_G9_5_1_EXAMPLES = [
  "She met Sarah three weeks ago.",
  "I got up early in the morning, washed my face, ate breakfast, got dressed, and went to school.",
  "Mina lived in Japan for seven years.",
  "My father always listened to classical music.",
] as const;

const V2_OR_ED =
  "(?:played|washed|lived|listened|watched|dressed|worked|walked|talked|cleaned|cooked|finished|stopped|studied|spoke|met|got|ate|went|saw|had|made|came|took|bought|wrote|read|gave)";
const BASE_VERBS =
  "(?:play|wash|live|listen|watch|dress|work|walk|talk|clean|cook|finish|stop|study|speak|meet|get|eat|go|see|have|make|come|take|buy|write|read|give)";
const BE_PAST = "(?:was|were|wasn't|weren't|was\\s+not|were\\s+not)";
const DID_NEG = "(?:didn't|did\\s+not)";
const SUBJ = "(?:i|you|he|she|it|we|they|[a-z]+)";

const V2_AFTER_DID_RE = new RegExp(
  "\\b(?:" + DID_NEG + "\\s+" + V2_OR_ED + "|did\\s+" + SUBJ + "\\s+" + V2_OR_ED + ")\\b",
  "i",
);
const OVERREG_RE = /\b(?:speaked|meeted|eated|goed|getted|beed|wented|spoked|meted|ated)\b/i;
const DID_WITH_BE_OR_ADJ_RE = new RegExp(
  "\\b(?:did\\s+" + SUBJ + "\\s+(?:was|were|sick|ill|tired|late|happy|angry|hungry|busy|ready|loud|tall|at\\s+home|in\\s+japan|here|there)|" +
    DID_NEG + "\\s+(?:was|were|at\\s+home|in\\s+japan|sick|ill|tired|late|happy|angry|hungry|busy|ready|loud))\\b",
  "i",
);
const WAS_WERE_WITH_BASE_RE = new RegExp(
  "\\b" + BE_PAST + "\\s+(?:play|go|speak|meet|eat|get|wash|live|listen|watch|work|study|come|make|take|buy|write)\\b",
  "i",
);

const PAST_AFF_OK_RE = new RegExp(
  "\\b(?:" + V2_OR_ED + ")\\b",
  "i",
);
const DIDNT_BASE_OK_RE = new RegExp(
  "\\b" + DID_NEG + "\\s+" + BASE_VERBS + "\\b",
  "i",
);
const BE_PAST_OK_RE = /\b(?:was|were|wasn't|weren't|was\s+not|were\s+not)\b/i;
const PAST_BE_CONTEXT_RE =
  /\b(?:yesterday|ago|last\s+(?:night|week|month|year|monday|friday|summer)|for\s+\w+\s+(?:years|days|hours|months)|in\s+(?:19|20)\d{2}|at\s+home|in\s+[a-z]+|tired|ill|sick|late|happy|busy|ready|loud|sad|angry|hungry)\b|\?$/i;

function cleanEn(text: string): string {
  return text.trim().replace(/[\u2019\u0060]/g, "'");
}

export function detectV2AfterDidError(text: string): boolean {
  const s = cleanEn(text);
  return s ? V2_AFTER_DID_RE.test(s) : false;
}

export function detectOverregularizingIrregularError(text: string): boolean {
  const s = cleanEn(text);
  return s ? OVERREG_RE.test(s) : false;
}

export function detectDidWithWasWereOrAdjError(text: string): boolean {
  const s = cleanEn(text);
  return s ? DID_WITH_BE_OR_ADJ_RE.test(s) : false;
}

export function detectWasWereWithBaseVerbError(text: string): boolean {
  const s = cleanEn(text);
  return s ? WAS_WERE_WITH_BASE_RE.test(s) : false;
}

function hasAnyG951Error(s: string): boolean {
  return (
    detectV2AfterDidError(s) ||
    detectOverregularizingIrregularError(s) ||
    detectDidWithWasWereOrAdjError(s) ||
    detectWasWereWithBaseVerbError(s)
  );
}

export interface G951ActionAnalysis {
  hasPastVerb: boolean;
  hasDidntBase: boolean;
  hasNoErrors: boolean;
}

export function analyzeG951ActionSentences(text: string): G951ActionAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasPastVerb: false, hasDidntBase: false, hasNoErrors: false };
  return {
    hasPastVerb: PAST_AFF_OK_RE.test(s),
    hasDidntBase: DIDNT_BASE_OK_RE.test(s),
    hasNoErrors: !hasAnyG951Error(s),
  };
}

export interface G951BeAnalysis {
  hasWasWere: boolean;
  hasPastContext: boolean;
  hasNoErrors: boolean;
}

export function analyzeG951BeSentence(text: string): G951BeAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasWasWere: false, hasPastContext: false, hasNoErrors: false };
  return {
    hasWasWere: BE_PAST_OK_RE.test(s),
    hasPastContext: PAST_BE_CONTEXT_RE.test(s),
    hasNoErrors: !hasAnyG951Error(s),
  };
}
