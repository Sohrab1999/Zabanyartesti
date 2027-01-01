/**
 * منطق دامنهٔ مبحث [g9-2-1] — زمان حال استمراری (Present Continuous Tense).
 * منطبق با درس ۲ کتاب پایه نهم (src/data/grade-9/grammar.ts خطوط ۲۸۱ تا ۳۵۹).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM و بدون بک‌تیک خام در رشته‌ها.
 */

export const TEXTBOOK_G9_2_1_AFFIRMATIVE_ROWS = [
  "I am eating dinner.",
  "He is eating dinner.",
  "We are eating dinner.",
  "They are eating dinner.",
] as const;

export const TEXTBOOK_G9_2_1_QUESTION_ROWS: ReadonlyArray<readonly [string, string]> = [
  ["I'm running.", "Am I running?"],
  ["You're writing.", "Are you writing?"],
  ["He's sleeping.", "Is he sleeping?"],
  ["It's snowing.", "Is it snowing?"],
  ["They're singing.", "Are they singing?"],
] as const;

export const TEXTBOOK_G9_2_1_NEGATIVE_ROWS: ReadonlyArray<readonly [string, string, string]> = [
  ["I am cooking.", "I am not cooking.", "—"],
  ["You are studying.", "You are not studying.", "You aren't studying."],
  ["He is coming.", "He is not coming.", "He isn't coming."],
  ["They are watching TV.", "They are not watching TV.", "They aren't watching TV."],
] as const;

export const TEXTBOOK_G9_2_1_SPELLING_ING_MAP: Readonly<Record<string, string>> = {
  type: "typing", write: "writing", drive: "driving", come: "coming",
  hit: "hitting", sit: "sitting", swim: "swimming", run: "running",
  snow: "snowing", play: "playing", study: "studying", eat: "eating",
};

export const TEXTBOOK_G9_2_1_TIME_SIGNALS = [
  "now / right now",
  "at this moment / at this time",
  "at present",
  "look / listen",
  "just / still",
] as const;

function cleanEn(text: string): string {
  return text.trim().replace(/[\u2019\u0060]/g, "'");
}

export function detectKeepingFinalEBeforeIngError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\b(?:writeing|driveing|typeing|comeing|makeing|takeing|haveing|liveing|danceing|giveing|useing|closeing)\b/i.test(s);
}

export function detectNotDoublingCvcConsonantError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\b(?:hiting|siting|swiming|runing|stoping|geting|puting|cuting|planing|shoping)\b/i.test(s);
}

export function detectMissingBeOrWrongAuxError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\bamn't\b/i.test(s) ||
    /\b(?:do|does|did|don't|doesn't|didn't)\s+(?:i|you|he|she|it|we|they|[a-z]+)\s+[a-z]{2,}ing\b/i.test(s) ||
    /(?:^|[.!?]\s+)(?:i|he|she|it|we|they|you)\s+(?:eating|sleeping|writing|typing|driving|coming|running|swimming|sitting|hitting|studying|cooking|watching|singing|snowing|playing|working|raining|laughing)\b/i.test(s)
  );
}

export function detectDoublingWxyOrEatingError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\b(?:snowwing|playying|studyying|eatting|cookking|readding|fixxing|drawweing|drawwing)\b/i.test(s);
}

function hasAnyG921Error(s: string): boolean {
  return (
    detectKeepingFinalEBeforeIngError(s) ||
    detectNotDoublingCvcConsonantError(s) ||
    detectMissingBeOrWrongAuxError(s) ||
    detectDoublingWxyOrEatingError(s)
  );
}

export interface G921SpellingAnalysis {
  hasDropEVersusCvcPair: boolean;
  hasPresentContinuousBe: boolean;
  hasNoErrors: boolean;
}

export function analyzeG921SpellingSentences(text: string): G921SpellingAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasDropEVersusCvcPair: false, hasPresentContinuousBe: false, hasNoErrors: false };
  const hasDropE = /\b(?:writing|typing|driving|coming|making|taking|living|dancing)\b/i.test(s);
  const hasCvc = /\b(?:hitting|sitting|swimming|running|stopping|getting|putting|cutting)\b/i.test(s);
  const hasBe = /\b(?:am|is|are|'m|'s|'re|isn't|aren't)\s+(?:not\s+|still\s+|just\s+|always\s+)?[a-z]{2,}ing\b/i.test(s);
  return {
    hasDropEVersusCvcPair: hasDropE && hasCvc,
    hasPresentContinuousBe: hasBe,
    hasNoErrors: !hasAnyG921Error(s),
  };
}

export interface G921QuestionNegativeAnalysis {
  hasValidQuestion: boolean;
  hasValidNegative: boolean;
  hasNoErrors: boolean;
}

export function analyzeG921QuestionNegative(text: string): G921QuestionNegativeAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasValidQuestion: false, hasValidNegative: false, hasNoErrors: false };
  const hasValidQuestion =
    /\b(?:am|is|are)\s+(?:i|you|he|she|it|we|they|[a-z]+(?:\s+[a-z]+)?)\s+(?:still\s+|just\s+)?[a-z]{2,}ing\b/i.test(s);
  const hasValidNegative =
    /\b(?:am\s+not|'m\s+not|is\s+not|isn't|are\s+not|aren't)\s+(?:still\s+)?[a-z]{2,}ing\b/i.test(s);
  return {
    hasValidQuestion,
    hasValidNegative,
    hasNoErrors: !hasAnyG921Error(s),
  };
}
