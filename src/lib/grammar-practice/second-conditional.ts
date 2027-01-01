/**
 * منبع حقیقت واحد و تحلیلگر خالص آفلاین مبحث [g12-2-2] (`grade-12:g12-2-2` — جملات شرطی نوع دوم و مرور شرطی‌ها):
 * ۴ نوع شرطی (صفر/اول/دوم/سوم)، ۱۲ ادات شرط جایگزین، ۶ تابع تشخیص خطای سند بالادستی
 * و اعتبارسنجی ۳ محور بازیابی آفلاین بدون وابستگی به React/DOM.
 */

export const CONDITIONAL_TYPES_4 = ["zero", "first", "second", "third"] as const;

export const SECOND_CONDITIONAL_MODALS = ["would", "could", "might"] as const;

export const ALTERNATIVE_CONDITIONALS_12 = [
  "as long as", "so long as", "even if", "if only", "what if", "imagine",
  "supposing", "unless", "providing (that)", "provided (that)", "on condition (that)", "assuming (that)",
] as const;

export type ConditionalRetrievalAxis = "second-were" | "inversion-type3" | "unless-tag-alt";

const WOULD_OR_WILL_IN_IF_RE = /\bif\s+(?:i|you|he|she|it|we|they|(?:my|your|his|her|our|their|the|a|an)\s+[a-z]+|[A-Z][a-z]+)\s+(?:would|wouldn't|will|won't|(?:am|is|are)\s+going\s+to)\b/i;

const HAD_SINGLE_WITH_TYPE3_RE = /\bif\s+(?:i|you|he|she|it|we|they|[a-z]+)\s+had\s+(?:a|an|the|enough|more|some|no|my|his|her|your|their|money|time|cars?|apples?|friends?)\b[^.?!]{0,45}\b(?:would|could|might)(?:n't|\s+not)?\s+have\s+[a-z]+/i;

const UNLESS_DOUBLE_NEG_RE = /\bunless\s+[^,.;!?]{1,40}\b(?:don't|doesn't|didn't|won't|can't|couldn't|wouldn't|isn't|aren't|wasn't|weren't|haven't|hasn't|hadn't|do\s+not|does\s+not|did\s+not)\b/i;

const MIXED_T1_T2_PATTERNS: readonly RegExp[] = [
  /\bif\s+(?:i|you|he|she|it|we|they|[a-z]+)\s+(?:were|knew|studied|bought|didn't\s+[a-z]+|worked|lived|asked)\b[^,]{0,35},\s*(?:i|you|he|she|it|we|they|[a-z]+)\s+(?:will|won't|can|may)\b/i,
  /\bif\s+(?:i|you|he|she|it|we|they|[a-z]+)\s+(?:study|studies|know|knows|rains?|eat|eats|don't\s+[a-z]+|doesn't\s+[a-z]+|am|is|are)\b[^,]{0,35},\s*(?:i|you|he|she|it|we|they|[a-z]+)\s+(?:would|wouldn't)\b(?!\s+have\b)/i,
  /\b(?:i|you|he|she|it|we|they|[a-z]+)\s+(?:will|won't)\s+[a-z]+[^.?!]{0,40}\bif\s+(?:i|you|he|she|it|we|they|[a-z]+)\s+(?:were|knew|studied|bought|didn't\s+[a-z]+)\b/i,
];

const HADNT_INVERSION_RE = /(?:^|[.!?]\s*)(?:hadn't|had\s+not)\s+(?:i|you|he|she|it|we|they|[a-z]+)\s+[a-z]+/i;

const TAG_ON_IF_PATTERNS: readonly RegExp[] = [
  /\bif\b[^,]{3,55},\s*[^?]{3,55}\b(?:will|won't)\b[^?]{0,35},\s*(?:don't|doesn't|do|does|aren't|isn't)\s+(?:i|you|he|she|it|we|they)\s*\?/i,
  /\bif\b[^,]{3,55},\s*[^?]{3,55}\b(?:would|wouldn't|could|couldn't)\b[^?]{0,35},\s*(?:didn't|did|weren't|were|hadn't|had)\s+(?:i|you|he|she|it|we|they)\s*\?/i,
  /\bif\s+you\s+want\b[^,]{0,35},\s*come\b[^?]{0,35},\s*don't\s+you\s*\?/i,
];

const SECOND_IF_FIRST_RE = /\bif\s+[^,]{1,55}\b(?:were|had|knew|studied|bought|didn't\s+[a-z]+|[a-z]+ed)\b[^,]{0,30},\s*[^.?!]{1,55}\b(?:would|wouldn't|could|couldn't|might|'d)\b(?!\s+have\b)/i;
const SECOND_MAIN_FIRST_RE = /\b(?:would|wouldn't|could|couldn't|might|'d)\b(?!\s+have\b)[^.?!]{2,55}\bif\s+[^.?!]{1,55}\b(?:were|had|knew|studied|bought|didn't\s+[a-z]+|[a-z]+ed)\b/i;

const INVERSION_WERE_RE = /^were\s+[^,]{2,40},\s*[^.?!]{3,55}\b(?:would|wouldn't|could|couldn't|might|'d)\b[^?]*\.?$/i;
const INVERSION_HAD_RE = /^had\s+(?:i|you|he|she|it|we|they|[a-z]+)\s+(?:not\s+)?[a-z]+[^,]{0,45},\s*[^.?!]{3,65}\b(?:would|wouldn't|could|couldn't|might|'d)\b[^.?!]{0,20}\bhave\s+[a-z]+[^?]*\.?$/i;
const TYPE3_FULL_RE = /\bif\s+[^,]{2,55}\b(?:had|hadn't|had\s+not)\s+(?:had|taken|found|studied|known|seen|been|gone|done|made|left|missed|written|bought|sent|[a-z]+ed)\b[^,]{0,35},\s*[^.?!]{2,65}\b(?:would|wouldn't|could|couldn't|might|'d)\b[^.?!]{0,20}\bhave\s+[a-z]+/i;

const UNLESS_VALID_RE = /\bunless\s+[a-z']+\s+[a-z']+/i;
const COND_TAG_VALID_RE = /(?:\bif\b[^,]{3,55},\s*[^?]{3,55}\b(?:will|won't|would|wouldn't|could|couldn't|can|can't)\b[^?]{0,35},\s*(?:won't|will|wouldn't|would|couldn't|could|can't|can)\s+(?:i|you|he|she|it|we|they)\s*\?|\bif\b[^,]{3,40},\s*(?:come|tell|call|ask|go)\b[^?]{0,35},\s*(?:won't|will|would)\s+you\s*\?)/i;
const ALT_COND_VALID_RE = /\b(?:provided(?:\s+that)?|providing(?:\s+that)?|as\s+long\s+as|so\s+long\s+as|on\s+condition(?:\s+that)?|even\s+if|supposing|assuming(?:\s+that)?)\s+[a-z']+\s+[a-z']+/i;

const norm = (text: string): string => text.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim();

export function detectWouldOrWillInIfClause(text: string): string | null {
  const m = norm(text).match(WOULD_OR_WILL_IN_IF_RE);
  return m ? m[0].trim() : null;
}

export function detectHadSingleConfusedWithType3(text: string): string | null {
  const s = norm(text);
  if (/\bif\s+[a-z']+\s+had\s+(?:had|taken|found|studied|known|seen|been|gone|done|made|left|missed|written|bought|sent|[a-z]+ed)\b/i.test(s)) {
    return null;
  }
  const m = s.match(HAD_SINGLE_WITH_TYPE3_RE);
  return m ? m[0].trim() : null;
}

export function detectUnlessDoubleNegative(text: string): string | null {
  const m = norm(text).match(UNLESS_DOUBLE_NEG_RE);
  return m ? m[0].trim() : null;
}

export function detectMixedType1Type2Mismatch(text: string): string | null {
  const s = norm(text);
  for (const re of MIXED_T1_T2_PATTERNS) {
    const m = s.match(re);
    if (m) return m[0].trim();
  }
  return null;
}

export function detectHadntInversion(text: string): string | null {
  const m = norm(text).match(HADNT_INVERSION_RE);
  return m ? m[0].trim() : null;
}

export function detectTagOnIfClause(text: string): string | null {
  const s = norm(text);
  for (const re of TAG_ON_IF_PATTERNS) {
    const m = s.match(re);
    if (m) return m[0].trim();
  }
  return null;
}

export function detectValidConditionalSentence(text: string, axis: ConditionalRetrievalAxis): boolean {
  const s = norm(text);
  if (
    detectWouldOrWillInIfClause(s) || detectHadSingleConfusedWithType3(s) || detectUnlessDoubleNegative(s)
    || detectMixedType1Type2Mismatch(s) || detectHadntInversion(s) || detectTagOnIfClause(s)
  ) {
    return false;
  }
  if (axis === "second-were") return SECOND_IF_FIRST_RE.test(s) || SECOND_MAIN_FIRST_RE.test(s);
  if (axis === "inversion-type3") {
    return (INVERSION_WERE_RE.test(s) && !s.endsWith("?"))
      || (INVERSION_HAD_RE.test(s) && !s.endsWith("?"))
      || TYPE3_FULL_RE.test(s);
  }
  return UNLESS_VALID_RE.test(s) || COND_TAG_VALID_RE.test(s) || ALT_COND_VALID_RE.test(s);
}
