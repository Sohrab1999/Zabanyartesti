/**
 * منطق دامنهٔ مبحث [g8-2-1] — زمان حال ساده (Simple Present Tense).
 * منطبق با صفحهٔ ۲۴ کتاب پایه هشتم (src/data/grade-8/grammar.ts خطوط ۳۰۹–۳۳۸).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G8_2_1_EXAMPLES = [
  "Ali takes a shower every day.",
  "I usually read the newspaper in the morning.",
  "Babies cry.",
  "Birds fly.",
] as const;

const SINGULAR_SUBJECT =
  "(?:he|she|it|ali|sara|reza|sam|my\\s+(?:friend|brother|sister|father|mother|teacher|cousin)|a\\s+bird|the\\s+(?:sun|baby|boy|girl|teacher|student|cat))";

const PLURAL_OR_I_SUBJECT =
  "(?:i|you|we|they|babies|birds|cats|dogs|students|workers|people|my\\s+friends)";

const BASE_VERBS =
  "(?:take|read|cry|fly|drink|study|play|go|work|walk|run|eat|sleep|wake|get|help|write|clean|watch|wash|rise|shine|like|love|speak|live|stay|start)";

const INFLECTED_VERBS =
  "(?:takes|reads|cries|flies|drinks|studies|plays|goes|works|walks|runs|eats|sleeps|wakes|gets|helps|writes|cleans|watches|washes|rises|shines|likes|loves|speaks|lives|stays|starts)";

const HABIT_CUES_RE = /\b(?:every\s+(?:day|morning|afternoon|evening|week|night)|usually|always|often|sometimes|in\s+the\s+(?:morning|afternoon|evening)|on\s+(?:mondays|tuesdays|wednesdays|thursdays|fridays|saturdays|sundays|weekends))\b/i;

function cleanEn(text: string): string {
  return text.trim().replace(/[’`]/g, "'");
}

export function detectMissingSForSingularNameError(text: string): boolean {
  const s = cleanEn(text);
  if (!s || /\b(?:does|doesn't|does\s+not|do|don't|is|am|are|can)\b/i.test(s)) return false;
  return new RegExp(`\\b${SINGULAR_SUBJECT}(?:\\s+usually|\\s+always)?\\s+${BASE_VERBS}\\b`, "i").test(s);
}

export function detectAddingSToPluralVerbError(text: string): boolean {
  const s = cleanEn(text);
  if (!s || /\b(?:is|am|are|can|does)\b/i.test(s)) return false;
  return new RegExp(`\\b${PLURAL_OR_I_SUBJECT}(?:\\s+usually|\\s+always)?\\s+${INFLECTED_VERBS}\\b`, "i").test(s);
}

export function detectPresentContinuousForHabitError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\b(?:am|is|are|'m|'s|'re)\s+(?:usually\s+|always\s+)?[a-z]+ing\b/i.test(s);
}

export function detectUsuallyAfterVerbOrYSpellingError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  const misAdverb = new RegExp(`\\b(?:${BASE_VERBS}|${INFLECTED_VERBS})\\s+(?:usually|always|often)\\b`, "i").test(s);
  const badY = /\b(?:studys|flys|crys|trys|carrys)\b/i.test(s);
  return misAdverb || badY;
}

export interface G821SelfHabitAnalysis {
  startsWithIUsuallyAndBaseVerb: boolean;
  avoidsContinuousAndThirdPersonS: boolean;
  hasCompleteRoutineSentence: boolean;
}

export function analyzeG821SelfHabitSentence(text: string): G821SelfHabitAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { startsWithIUsuallyAndBaseVerb: false, avoidsContinuousAndThirdPersonS: false, hasCompleteRoutineSentence: false };
  }
  const startsWithIUsuallyAndBaseVerb = new RegExp(`^I\\s+usually\\s+${BASE_VERBS}\\b`, "i").test(s);
  const avoidsContinuousAndThirdPersonS =
    !detectAddingSToPluralVerbError(s) &&
    !detectPresentContinuousForHabitError(s) &&
    !detectUsuallyAfterVerbOrYSpellingError(s);
  const hasCompleteRoutineSentence = s.split(/\s+/).length >= 4;
  return { startsWithIUsuallyAndBaseVerb, avoidsContinuousAndThirdPersonS, hasCompleteRoutineSentence };
}

export interface G821ThirdPersonHabitAnalysis {
  hasThirdPersonSubjectAndInflectedVerb: boolean;
  hasHabitTimeCueAndSimplePresent: boolean;
  hasCompleteHabitSentence: boolean;
}

export function analyzeG821ThirdPersonHabitSentence(text: string): G821ThirdPersonHabitAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasThirdPersonSubjectAndInflectedVerb: false, hasHabitTimeCueAndSimplePresent: false, hasCompleteHabitSentence: false };
  }
  const hasThirdPersonSubjectAndInflectedVerb = new RegExp(
    `^${SINGULAR_SUBJECT}(?:\\s+usually|\\s+always)?\\s+${INFLECTED_VERBS}\\b`,
    "i",
  ).test(s);
  const hasHabitTimeCueAndSimplePresent =
    HABIT_CUES_RE.test(s) &&
    !detectMissingSForSingularNameError(s) &&
    !detectPresentContinuousForHabitError(s) &&
    !detectUsuallyAfterVerbOrYSpellingError(s);
  const hasCompleteHabitSentence = s.split(/\s+/).length >= 4;
  return { hasThirdPersonSubjectAndInflectedVerb, hasHabitTimeCueAndSimplePresent, hasCompleteHabitSentence };
}
