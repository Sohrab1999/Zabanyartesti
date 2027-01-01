/**
 * منطق دامنهٔ مبحث [g9-6-1] — ضمایر مفعولی (Object Pronouns).
 * منطبق با درس ۶ کتاب پایه نهم (src/data/grade-9/grammar.ts خطوط ۶۴۲ تا ۶۸۲، صفحه ۹۴ کتاب).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM و بدون بک‌تیک خام در رشته‌ها.
 */

export const TEXTBOOK_G9_6_1_PRONOUN_TABLE = [
  { subject: "I", object: "me", fa: "به من / مرا" },
  { subject: "you", object: "you", fa: "به تو / تو را" },
  { subject: "he", object: "him", fa: "به او / او را (مذکر)" },
  { subject: "she", object: "her", fa: "به او / او را (مؤنث)" },
  { subject: "it", object: "it", fa: "به آن / آن را" },
  { subject: "we", object: "us", fa: "به ما / ما را" },
  { subject: "you", object: "you", fa: "به شما / شما را" },
  { subject: "they", object: "them", fa: "به آنها / آنها را" },
] as const;

export const TEXTBOOK_G9_6_1_EXAMPLES = [
  "Our teacher was angry with us.",
  "Give me a ring tomorrow.",
  "When he comes in, please tell him I phoned.",
  "I'm older than you.",
  "'I'm hungry.' 'Me too.'",
] as const;

export const TEXTBOOK_G9_6_1_AND_PHRASES = [
  "you and I",
  "my father and I",
  "them and us",
  "you and your wife",
  "you and her",
] as const;

const OBJ_PRON = "(?:me|you|him|her|it|us|them)";
const NON_AMBIG_OBJ = "(?:me|him|us|them)";
const PREP = "(?:with|to|for|at|from|about|after|before|between|behind|near|on|of|by)";
const ACTION_VERB =
  "(?:give|gave|tell|told|see|saw|help|helped|call|called|phone|phoned|like|liked|know|knew|love|loved|meet|met|visit|visited|ask|asked|invite|invited|thank|thanked|watch|watched|need|needed|wait\\s+for)";

const SUBJ_AFTER_VERB_OR_PREP_RE = new RegExp(
  "\\b(?:" + PREP + "\\s+(?:i|he|she|we|they)|(?:give|tell|help|call|phone|like|know|love|meet|visit|ask|invite|thank|saw|see)\\s+(?:i|he|she|we|they))\\b(?!\\s+(?:am|is|are|was|were|will|can|did|does|do|phoned|called|went|came|likes|knows|plays|is|are))",
  "i",
);
const OBJ_IN_SUBJ_SLOT_RE = new RegExp(
  "(?:^|[.!?]\\s+)" + NON_AMBIG_OBJ + "\\s+(?:am|is|are|was|were|go|goes|went|like|likes|liked|know|knows|knew|love|loves|play|plays|played|live|lives|lived|phone|phoned|call|called|saw|see|help|helps|helped|want|wants|wanted|have|has|had|can|will|did)\\b",
  "i",
);
const WRONG_POLITENESS_RE =
  /\b(?:i\s+and\s+(?:you|my\s+\w+|his\s+\w+|her\s+\w+|our\s+\w+|ali|sara|mina|reza|him|her|them)|we\s+and\s+(?:you|they|them|my\s+\w+)|us\s+and\s+them|(?:your\s+wife|her|him|them|my\s+\w+|ali|sara|mina)\s+and\s+you)\b/i;
const I_TOO_RE = /(?:^|[.!?'"\s])i\s+too[.!?'"\s]*$/i;

const VERB_OBJ_OK_RE = new RegExp("\\b" + ACTION_VERB + "\\s+" + OBJ_PRON + "\\b", "i");
const PREP_OBJ_OK_RE = new RegExp("\\b" + PREP + "\\s+" + OBJ_PRON + "\\b", "i");

function cleanEn(text: string): string {
  return text.trim().replace(/[\u2019\u0060]/g, "'");
}

export function detectSubjectAfterVerbOrPrepError(text: string): boolean {
  const s = cleanEn(text);
  return s ? SUBJ_AFTER_VERB_OR_PREP_RE.test(s) : false;
}

export function detectObjectInSubjectSlotError(text: string): boolean {
  const s = cleanEn(text);
  return s ? OBJ_IN_SUBJ_SLOT_RE.test(s) : false;
}

export function detectWrongPolitenessOrderError(text: string): boolean {
  const s = cleanEn(text);
  return s ? WRONG_POLITENESS_RE.test(s) : false;
}

export function detectITooError(text: string): boolean {
  const s = cleanEn(text);
  return s ? I_TOO_RE.test(s) : false;
}

function hasAnyG961Error(s: string): boolean {
  return (
    detectSubjectAfterVerbOrPrepError(s) ||
    detectObjectInSubjectSlotError(s) ||
    detectWrongPolitenessOrderError(s) ||
    detectITooError(s)
  );
}

export interface G961ObjectSlotAnalysis {
  hasPronounInSlot: boolean;
  hasValidLength: boolean;
  hasNoErrors: boolean;
}

export function analyzeG961AfterVerb(text: string): G961ObjectSlotAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasPronounInSlot: false, hasValidLength: false, hasNoErrors: false };
  return {
    hasPronounInSlot: VERB_OBJ_OK_RE.test(s),
    hasValidLength: s.split(/\s+/).length >= 3,
    hasNoErrors: !hasAnyG961Error(s),
  };
}

export function analyzeG961AfterPrep(text: string): G961ObjectSlotAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasPronounInSlot: false, hasValidLength: false, hasNoErrors: false };
  return {
    hasPronounInSlot: PREP_OBJ_OK_RE.test(s),
    hasValidLength: s.split(/\s+/).length >= 3,
    hasNoErrors: !hasAnyG961Error(s),
  };
}
