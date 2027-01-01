/**
 * منبع حقیقت واحد و تحلیلگر خالص آفلاین مبحث [g12-2-1] (`grade-12:g12-2-1` — ضمایر موصولی):
 * ۷ ضمیر موصولی اصلی + `what`، ساختارهای `of whom / of which`، ۴ الگوی کاهش جمله‌واره
 * و توابع تشخیص ۶ خطای سند بالادستی و اعتبارسنجی ۳ محور بازیابی آفلاین.
 */

export const RELATIVE_PRONOUNS_7 = ["who", "whom", "which", "that", "where", "when", "whose"] as const;

export const QUANTIFIER_PREP_PATTERNS_6 = [
  "many of whom",
  "most of whom",
  "none of whom",
  "one of which",
  "some of which",
  "two of which",
] as const;

export const THAT_TRIGGER_CUES = [
  "all", "the only", "anything", "everything", "nothing", "nobody", "someone", "first", "second", "third",
] as const;

export type RelativeRetrievalAxis = "core-possession" | "prep-comma-what" | "where-reduced";

const RESUMPTIVE_PATTERNS: readonly RegExp[] = [
  /\bwho\s+(?:he|she|they)\s+(?:is|are|was|were|has|have|had|can|could|will|would|plays?|lives?|works?|called|saved|taught|teaches?|came|went|won)\b/i,
  /\b(?:who|whom|which|that)\s+(?:i|you|he|she|it|we|they|[A-Z][a-z]+)\s+(?:bought|met|saw|found|lost|read|visited|invited|liked|loved|showed|told|watched|ate)\s+(?:it|him|her|them)\b/i,
  /\b(?:who|whom|which|that)\s+(?:i|you|he|she|it|we|they)\s+[a-z]+\s+(?:to|about|with|for|at|in)\s+(?:him|her|it|them)\b/i,
];

const PREP_WITH_WHO_OR_THAT_PATTERNS: readonly RegExp[] = [
  /\b(?:to|in|on|at|with|for|about|from|of|by)\s+(?:who|where|when)\b/i,
  /\b(?:to|in|on|at|with|for|about|from|of)\s+that\s+(?:i|you|he|she|it|we|they|my|our|the|a|an|is|are|was|were|has|have|had)\b/i,
];

const THAT_AFTER_COMMA_RE = /,\s*that\s+(?:i|you|he|she|it|we|they|is|are|was|were|has|have|had|can|could|will|would|lives?|worked|annoyed|means|happened|[a-z]+(?:s|ed))\b/i;

const WHO_FOR_POSSESSION_RE = /\b(?:man|woman|boy|girl|student|teacher|doctor|friend|person|actor|brother|sister|car|house|company|dog|cat)\s+(?:who|which|whom)\s+(?:house|brother|sister|parents|name|birthday|car|father|mother|roof|door|color|book|bag|phone|dog|son|daughter|wife|husband|job|voice|eyes)\b/i;

const WHERE_WITH_VERB_OR_PREP_PATTERNS: readonly RegExp[] = [
  /\bwhere\s+(?:is|are|was|were|has|have|had|can|could|will|would|offers?|contains?|sells?|makes?|gives?|stands?|lies?)\b/i,
  /\bwhere\s+[^.?!]{2,45}\b(?:born|live|lived|living|stay|stayed|work|worked|study|studied|go|went|sit|sat|sleep|slept)\s+(?:in|at|on)\b/i,
  /\b(?:country|city|town|place|museum|park)\s+(?:where|in\s+which)\s+[^.?!]{1,35}\bvisit(?:ed|ing)?\b/i,
];

const REDUCED_SWAP_PATTERNS: readonly RegExp[] = [
  /\b(?:students?|people|guests?|letters?|books?|cars?|houses?|boxes?|drugs?)\s+(?:inviting|sending|writing|making|building|recommending|breaking|stealing)\s+(?:to|by|in|from|last)\b/i,
  /\b(?:person|student|man|woman|boy|girl)\s+(?:talked\s+to\s+[A-Za-z]+|watched\s+TV\s+(?:is|was)|donated\s+this\s+money\s+(?:is|was))\b/i,
];

const CORE_RELATIVE_RE = /\b[a-z']+\s+(?:who|whom|which|that|whose)\s+[a-z']+\s+[a-z']+/i;
const PREP_WHOM_WHICH_RE = /\b(?:to|in|on|at|with|for|about|from|of|by)\s+(?:whom|which)\s+[a-z']+/i;
const NON_DEFINING_COMMA_RE = /,\s*(?:who|whom|which|whose)\s+[a-z']+\s+[a-z']+/i;
const WHAT_NO_ANTECEDENT_RE = /(?:^\s*what\s+[a-z']+\s+[a-z']+|\b(?:tell|told|know|knew|say|said|see|saw|do|did|like|liked|want|wanted|understand|understood|remember|believe|hear|heard)\s+(?:(?:me|you|him|her|us|them)\s+)?what\s+[a-z']+\s+[a-z']+)/i;
const SPECIAL_THAT_RE = /\b(?:all(?:\s+the\s+[a-z]+)?|the\s+only\s+[a-z]+|anything|everything|nothing|the\s+(?:first|second|third|[a-z]+est)\s+[a-z]+)\s+that\s+[a-z']+/i;
const WHERE_WHEN_RE = /\b(?:town|city|place|house|school|country|room|village|hospital|restaurant|park|year|day|time|week|month|moment|morning|night)\s+(?:where|when)\s+[a-z']+\s+[a-z']+/i;
const WHICH_STRANDED_PREP_RE = /\b(?:city|town|place|house|school|country|room|party|music)\s+(?:which|that)\s+[a-z']+\s+[a-z']+[^.?!]{0,30}\b(?:in|at|on|to|about)\b/i;
const REDUCED_CLAUSE_RE = /\b(?:person|student|students|man|men|woman|women|boy|girl|people|books?|letters?|cars?|houses?|guests?|drugs?)\s+(?:[a-z]+ing|invited|written|sent|made|built|recommended|spoken|broken|designed|called)\s+[a-z']+/i;

const norm = (text: string): string => text.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim();

export function detectResumptivePronoun(text: string): string | null {
  const s = norm(text);
  for (const re of RESUMPTIVE_PATTERNS) {
    const m = s.match(re);
    if (m) return m[0].trim();
  }
  return null;
}

export function detectPrepWithWhoOrThat(text: string): string | null {
  const s = norm(text);
  for (const re of PREP_WITH_WHO_OR_THAT_PATTERNS) {
    const m = s.match(re);
    if (m) return m[0].trim();
  }
  return null;
}

export function detectThatAfterComma(text: string): string | null {
  const m = norm(text).match(THAT_AFTER_COMMA_RE);
  return m ? m[0].trim() : null;
}

export function detectWhoForPossession(text: string): string | null {
  const m = norm(text).match(WHO_FOR_POSSESSION_RE);
  return m ? m[0].trim() : null;
}

export function detectWhereWithVerbOrPrep(text: string): string | null {
  const s = norm(text);
  for (const re of WHERE_WITH_VERB_OR_PREP_PATTERNS) {
    const m = s.match(re);
    if (m) return m[0].trim();
  }
  return null;
}

export function detectReducedActivePassiveSwap(text: string): string | null {
  const s = norm(text);
  for (const re of REDUCED_SWAP_PATTERNS) {
    const m = s.match(re);
    if (m) return m[0].trim();
  }
  return null;
}

export function detectValidRelativeClauseSentence(text: string, axis: RelativeRetrievalAxis): boolean {
  const s = norm(text);
  if (
    detectResumptivePronoun(s) || detectPrepWithWhoOrThat(s) || detectThatAfterComma(s)
    || detectWhoForPossession(s) || detectWhereWithVerbOrPrep(s) || detectReducedActivePassiveSwap(s)
  ) {
    return false;
  }
  if (axis === "core-possession") return CORE_RELATIVE_RE.test(s);
  if (axis === "prep-comma-what") {
    return PREP_WHOM_WHICH_RE.test(s) || NON_DEFINING_COMMA_RE.test(s)
      || WHAT_NO_ANTECEDENT_RE.test(s) || SPECIAL_THAT_RE.test(s);
  }
  return WHERE_WHEN_RE.test(s) || WHICH_STRANDED_PREP_RE.test(s) || REDUCED_CLAUSE_RE.test(s);
}
