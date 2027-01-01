/**
 * منطق دامنهٔ مبحث [g9-1-2] — فعل to be (مصدر بودن) در زمان حال و گذشته (The Verb To Be).
 * منطبق با درس ۱ کتاب پایه نهم (src/data/grade-9/grammar.ts خطوط ۶۳ تا ۱۱۵).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G9_1_2_PRESENT_ROWS = [
  ["I am", "Am I?", "I am not / I'm not"],
  ["You are", "Are you?", "You are not / aren't"],
  ["He/She/It is", "Is he/she/it?", "He/She/It is not / isn't"],
  ["We are", "Are we?", "We are not / aren't"],
  ["They are", "Are they?", "They are not / aren't"],
] as const;

export const TEXTBOOK_G9_1_2_PAST_ROWS = [
  ["I / He / She / It was", "I was not", "Was I?"],
  ["You / We / They were", "you were not", "Were you?"],
] as const;

export const TEXTBOOK_G9_1_2_CONTRACTIONS = [
  "I'm", "You're", "He's", "She's", "It's", "We're", "They're",
] as const;

function cleanEn(text: string): string {
  return text.trim().replace(/[’`]/g, "'");
}

export function detectIWereInPastError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\bi\s+were(?:n't)?\b|\bwere\s+i\b/i.test(s);
}

export function detectUsingDidOrDoWithToBeError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\b(?:do|does|did|don't|doesn't|didn't)\s+(?:[a-z]+\s+)?(?:am|is|are|was|were)\b/i.test(s) ||
    /\b(?:do|does|did)\s+not\s+(?:am|is|are|was|were)\b/i.test(s)
  );
}

export function detectMixingPresentAndPastBeError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  const pastCue = /\b(?:yesterday|last\s+(?:night|week|month|year)|ago)\b/i;
  const presentCue = /\b(?:right\s+now|now|every\s+day)\b/i;
  const hasPresentClauseWithPastCue =
    /\b(?:i\s+(?:am|'m)|(?:he|she|it)\s+(?:is|'s|isn't)|(?:you|we|they)\s+(?:are|'re|aren't))\b[^,;.]*\b(?:yesterday|last\s+(?:night|week|month|year)|ago)\b/i.test(s);
  const hasPastClauseWithNow =
    /\b(?:was|were|wasn't|weren't)\b[^,;.]*\b(?:right\s+now|now|every\s+day)\b/i.test(s);
  return hasPresentClauseWithPastCue || hasPastClauseWithNow || (pastCue.test(s) && presentCue.test(s) && !/\band\b|\bbut\b/i.test(s));
}

export function detectPluralSingularBeMismatchError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\b(?:you|we|they|my\s+friends|friends|students)\s+(?:is|isn't|was|wasn't|am)\b/i.test(s) ||
    /\b(?:he|she|it)\s+(?:are|aren't|were|weren't|am)\b/i.test(s) ||
    /\bi\s+(?:is|isn't|are|aren't)\b/i.test(s)
  );
}

export interface G912SelfAmWasAnalysis {
  hasSelfPresentAm: boolean;
  hasSelfPastWas: boolean;
  hasNoToBeErrors: boolean;
}

export function analyzeG912SelfAmWas(text: string): G912SelfAmWasAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasSelfPresentAm: false, hasSelfPastWas: false, hasNoToBeErrors: false };
  }
  const hasSelfPresentAm = /\b(?:i\s+am|i'm|am\s+i)\b/i.test(s);
  const hasSelfPastWas = /\bi\s+(?:was|wasn't|was\s+not)\b|\bwas\s+i\b/i.test(s);
  const bad =
    detectIWereInPastError(s) ||
    detectUsingDidOrDoWithToBeError(s) ||
    detectMixingPresentAndPastBeError(s) ||
    detectPluralSingularBeMismatchError(s);
  return {
    hasSelfPresentAm,
    hasSelfPastWas,
    hasNoToBeErrors: !bad,
  };
}

export interface G912FriendsAreWereAnalysis {
  hasPluralPresentAre: boolean;
  hasPluralPastWere: boolean;
  hasNoToBeErrors: boolean;
}

export function analyzeG912FriendsAreWere(text: string): G912FriendsAreWereAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasPluralPresentAre: false, hasPluralPastWere: false, hasNoToBeErrors: false };
  }
  const hasPluralPresentAre = /\b(?:(?:my\s+)?friends|they|we|you)\s+(?:are|aren't)|(?:they're|we're|you're)\b|\bare\s+(?:they|we|you|(?:my\s+)?friends)\b/i.test(s);
  const hasPluralPastWere = /\b(?:(?:my\s+)?friends|they|we|you)\s+(?:were|weren't|were\s+not)\b|\bwere\s+(?:they|we|you|(?:my\s+)?friends)\b/i.test(s);
  const bad =
    detectIWereInPastError(s) ||
    detectUsingDidOrDoWithToBeError(s) ||
    detectMixingPresentAndPastBeError(s) ||
    detectPluralSingularBeMismatchError(s);
  return {
    hasPluralPresentAre,
    hasPluralPastWere,
    hasNoToBeErrors: !bad,
  };
}
