/**
 * منطق دامنهٔ مبحث [g9-4-2] — قیدهای تکرار و جایگاه آن‌ها (Adverbs of Frequency).
 * منطبق با درس ۴ کتاب پایه نهم (src/data/grade-9/grammar.ts خطوط ۵۶۰ تا ۵۸۹).
 * نکته: مثال چهارم منبع دارای غلط چاپی as break layers است؛ در تمرین‌ها صورت صحیح at break times به کار می‌رود.
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM و بدون بک‌تیک خام در رشته‌ها.
 */

export const TEXTBOOK_G9_4_2_HEADERS = ["always", "usually", "often", "sometimes", "never"] as const;
export const TEXTBOOK_G9_4_2_MEANINGS = ["همیشه", "معمولاً", "اغلب", "گاهی اوقات", "هرگز"] as const;

export const TEXTBOOK_G9_4_2_CLEAN_EXAMPLES = [
  "I always watch TV in the morning.",
  "She never listens to music because she is a real Muslim.",
  "He is always ill.",
  "We were never tired at break times.",
  "He can never learn English.",
  "I have always been tired in my classes.",
  "Why do you always get up so early?",
] as const;

const FREQ = "(?:always|usually|often|sometimes|never)";
const TO_BE = "(?:am|is|are|was|were)";
const AUX_MODALS = "(?:can|could|will|would|should|must|might|have|has|had)";
const MAIN_VERBS =
  "(?:watch|watches|watched|listen|listens|listened|go|goes|went|play|plays|played|get|gets|got|study|studies|read|reads|eat|eats|remember|learn)";

const ADV_BEFORE_BE_RE = new RegExp("\\b" + FREQ + "\\s+" + TO_BE + "\\b", "i");
const ADV_AFTER_MAIN_RE = new RegExp("\\b" + MAIN_VERBS + "\\s+" + FREQ + "\\b", "i");
const ADV_BEFORE_AUX_RE = new RegExp("\\b" + FREQ + "\\s+" + AUX_MODALS + "\\b", "i");
const DOUBLE_NEG_NEVER_RE =
  /\b(?:don't|doesn't|didn't|isn't|aren't|wasn't|weren't|can't|couldn't|won't|wouldn't|shouldn't|mustn't|haven't|hasn't|do\s+not|does\s+not|did\s+not|is\s+not|are\s+not|was\s+not|were\s+not|cannot|can\s+not|will\s+not|not)\s+never\b/i;

const ADV_BEFORE_MAIN_OK_RE = new RegExp("\\b" + FREQ + "\\s+" + MAIN_VERBS + "\\b", "i");
const ADV_AFTER_BE_OK_RE = new RegExp("\\b" + TO_BE + "\\s+" + FREQ + "\\b", "i");
const ADV_MID_AUX_OK_RE = new RegExp("\\b" + AUX_MODALS + "\\s+" + FREQ + "\\s+[a-z]+\\b", "i");
const ADV_QUESTION_OK_RE = new RegExp(
  "\\b(?:do|does|did|is|are|was|were|can|will)\\s+(?:i|you|he|she|it|we|they|[a-z]+)\\s+" + FREQ + "\\s+[a-z]+",
  "i",
);

function cleanEn(text: string): string {
  return text.trim().replace(/[\u2019\u0060]/g, "'");
}

export function detectAdverbBeforeToBeError(text: string): boolean {
  const s = cleanEn(text);
  return s ? ADV_BEFORE_BE_RE.test(s) : false;
}

export function detectAdverbAfterMainVerbError(text: string): boolean {
  const s = cleanEn(text);
  return s ? ADV_AFTER_MAIN_RE.test(s) : false;
}

export function detectAdverbBeforeModalOrAuxError(text: string): boolean {
  const s = cleanEn(text);
  return s ? ADV_BEFORE_AUX_RE.test(s) : false;
}

export function detectDoubleNegativeWithNeverError(text: string): boolean {
  const s = cleanEn(text);
  return s ? DOUBLE_NEG_NEVER_RE.test(s) : false;
}

function hasAnyG942Error(s: string): boolean {
  return (
    detectAdverbBeforeToBeError(s) ||
    detectAdverbAfterMainVerbError(s) ||
    detectAdverbBeforeModalOrAuxError(s) ||
    detectDoubleNegativeWithNeverError(s)
  );
}

export interface G942SimpleBeAnalysis {
  hasBeforeMainVerb: boolean;
  hasAfterToBe: boolean;
  hasNoErrors: boolean;
}

export function analyzeG942SimpleAndToBe(text: string): G942SimpleBeAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasBeforeMainVerb: false, hasAfterToBe: false, hasNoErrors: false };
  return {
    hasBeforeMainVerb: ADV_BEFORE_MAIN_OK_RE.test(s),
    hasAfterToBe: ADV_AFTER_BE_OK_RE.test(s),
    hasNoErrors: !hasAnyG942Error(s),
  };
}

export interface G942AuxQuestionAnalysis {
  hasBetweenAuxAndMain: boolean;
  hasQuestionAfterSubject: boolean;
  hasNoErrors: boolean;
}

export function analyzeG942AuxAndQuestion(text: string): G942AuxQuestionAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasBetweenAuxAndMain: false, hasQuestionAfterSubject: false, hasNoErrors: false };
  return {
    hasBetweenAuxAndMain: ADV_MID_AUX_OK_RE.test(s),
    hasQuestionAfterSubject: ADV_QUESTION_OK_RE.test(s),
    hasNoErrors: !hasAnyG942Error(s),
  };
}
