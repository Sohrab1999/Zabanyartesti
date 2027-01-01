/**
 * منطق دامنهٔ مبحث [g8-2-2] — سؤالی و منفی کردن حال ساده با do و does.
 * منطبق با صفحهٔ ۲۴ کتاب پایه هشتم (src/data/grade-8/grammar.ts خطوط ۳۴۰–۳۷۵).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G8_2_2_EXAMPLES = [
  "Does she drink tea very often?",
  "Do I come from Iran?",
  "Do workers clean here every Monday?",
  "He doesn't work for I.R.I.B.",
  "Your dog doesn't bark loudly.",
] as const;

const SINGULAR_SUBJ =
  "(?:he|she|it|ali|sara|reza|sam|(?:your|my|his|her)\\s+(?:dog|cat|brother|sister|friend|father|mother|teacher|cousin)|the\\s+(?:boy|girl|dog|cat|student|teacher|worker))";

const PLURAL_OR_I_SUBJ =
  "(?:i|you|we|they|workers|students|friends|children|(?:my|your|the)\\s+(?:friends|students|parents|brothers|sisters|workers))";

const BASE_VERBS =
  "(?:drink|come|clean|work|bark|play|read|study|live|take|go|watch|wash|speak|write|eat|sleep|walk|run|like|love|help|visit|stay|start|teach|have)";

const INFLECTED_VERBS =
  "(?:drinks|comes|cleans|works|barks|plays|reads|studies|lives|takes|goes|watches|washes|speaks|writes|eats|sleeps|walks|runs|likes|loves|helps|visits|stays|starts|teaches|has)";

function cleanEn(text: string): string {
  return text.trim().replace(/[’`]/g, "'");
}

export function detectKeepingSWithDoesError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    new RegExp(`\\b(?:does|doesn't|does\\s+not)\\s+(?:${SINGULAR_SUBJ}\\s+)?${INFLECTED_VERBS}\\b`, "i").test(s) ||
    new RegExp(`\\b(?:doesn't|does\\s+not)\\s+${INFLECTED_VERBS}\\b`, "i").test(s)
  );
}

export function detectDoWithSingularNounError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    new RegExp(`\\bdo\\s+${SINGULAR_SUBJ}\\b`, "i").test(s) ||
    new RegExp(`\\b${SINGULAR_SUBJ}\\s+(?:don't|do\\s+not)\\b`, "i").test(s)
  );
}

export function detectToBeInsteadOfDoDoesError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    new RegExp(`^(?:is|are|am)\\s+(?:${SINGULAR_SUBJ}|${PLURAL_OR_I_SUBJ})\\s+(?:${BASE_VERBS}|${INFLECTED_VERBS})\\b`, "i").test(s) ||
    new RegExp(`\\b(?:isn't|aren't|is\\s+not|are\\s+not|am\\s+not)\\s+(?:${BASE_VERBS}|${INFLECTED_VERBS})\\b`, "i").test(s)
  );
}

export function detectNotWithoutAuxiliaryError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  if (/\b(?:do|does|don't|doesn't|is|are|am|isn't|aren't|can)\b/i.test(s)) return false;
  return new RegExp(`\\bnot\\s+(?:${BASE_VERBS}|${INFLECTED_VERBS})\\b`, "i").test(s);
}

export interface G822SentenceAnalysis {
  hasTargetSubjectAndCorrectAux: boolean;
  hasBaseVerbWithoutErrors: boolean;
  hasCompleteQuestionOrNegative: boolean;
}

export function analyzeG822SingularSisterSentence(text: string): G822SentenceAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasTargetSubjectAndCorrectAux: false, hasBaseVerbWithoutErrors: false, hasCompleteQuestionOrNegative: false };
  const isNeg = /\bmy\s+sister\s+(?:doesn't|does\s+not)\b/i.test(s);
  const isQues = /^does\s+my\s+sister\b/i.test(s) && /\?\s*$/.test(s);
  const hasTargetSubjectAndCorrectAux = isNeg || isQues;
  const hasBaseVerb =
    (isNeg && new RegExp(`(?:doesn't|does\\s+not)\\s+${BASE_VERBS}\\b`, "i").test(s)) ||
    (isQues && new RegExp(`^does\\s+my\\s+sister\\s+${BASE_VERBS}\\b`, "i").test(s));
  const noErrors =
    !detectKeepingSWithDoesError(s) &&
    !detectDoWithSingularNounError(s) &&
    !detectToBeInsteadOfDoDoesError(s) &&
    !detectNotWithoutAuxiliaryError(s);
  const hasBaseVerbWithoutErrors = hasBaseVerb && noErrors;
  const hasCompleteQuestionOrNegative = s.split(/\s+/).length >= 4 && hasTargetSubjectAndCorrectAux;
  return { hasTargetSubjectAndCorrectAux, hasBaseVerbWithoutErrors, hasCompleteQuestionOrNegative };
}

export function analyzeG822PluralStudentsSentence(text: string): G822SentenceAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasTargetSubjectAndCorrectAux: false, hasBaseVerbWithoutErrors: false, hasCompleteQuestionOrNegative: false };
  const isNeg = /\bthe\s+students\s+(?:don't|do\s+not)\b/i.test(s);
  const isQues = /^do\s+the\s+students\b/i.test(s) && /\?\s*$/.test(s);
  const hasTargetSubjectAndCorrectAux = isNeg || isQues;
  const hasBaseVerb =
    (isNeg && new RegExp(`(?:don't|do\\s+not)\\s+${BASE_VERBS}\\b`, "i").test(s)) ||
    (isQues && new RegExp(`^do\\s+the\\s+students\\s+${BASE_VERBS}\\b`, "i").test(s));
  const noInflectedAfterPlural = !new RegExp(`\\b${INFLECTED_VERBS}\\b`, "i").test(s);
  const noDoes = !/\b(?:does|doesn't)\b/i.test(s);
  const hasBaseVerbWithoutErrors =
    hasBaseVerb &&
    noInflectedAfterPlural &&
    noDoes &&
    !detectToBeInsteadOfDoDoesError(s) &&
    !detectNotWithoutAuxiliaryError(s);
  const hasCompleteQuestionOrNegative = s.split(/\s+/).length >= 4 && hasTargetSubjectAndCorrectAux;
  return { hasTargetSubjectAndCorrectAux, hasBaseVerbWithoutErrors, hasCompleteQuestionOrNegative };
}
