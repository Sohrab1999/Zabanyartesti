/**
 * منطق دامنهٔ مبحث `[g7-5-2]` — زمان حال ساده (`Present Simple`).
 * منطبق با صفحهٔ ۸۲ جزوهٔ پایه هفتم (`src/data/grade-7/grammar.ts` خطوط ۵۸۱–۶۱۶).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G7_5_2_EXAMPLES = ["Mr. Lotfi teaches us English."] as const;

export const TEXTBOOK_G7_5_2_FORMULA_EN =
  "Subject + Verb (simple) + Object + Adverb of Manner + Place + Time";

const THIRD_PERSON_SUBJECT =
  "(?:he|she|it|ali|sara|reza|mina|maryam|mr\\.?\\s+lotfi|mrs\\.?\\s+[a-z]+|my\\s+(?:father|dad|mother|mom|brother|sister|uncle|aunt|friend|teacher)|the\\s+(?:boy|girl|man|woman|teacher|student|doctor))";

const INFLECTED_3RD_VERBS =
  "(?:teaches|watches|washes|catches|fixes|finishes|passes|misses|brushes|goes|does|studies|cries|tries|flies|carries|plays|reads|writes|works|cooks|likes|lives|cleans|drives|helps|makes|speaks|walks|runs|eats|drinks|buys|opens|closes|calls|starts|visits|listens|learns|sleeps|gets|wakes|has)";

const BASE_VERBS_AFTER_DOES =
  "(?:teach|watch|wash|catch|fix|finish|pass|miss|brush|go|do|study|cry|try|fly|carry|play|read|write|work|cook|like|live|clean|drive|help|make|speak|walk|run|eat|drink|buy|open|close|call|start|visit|listen|learn|sleep|get|wake|have)";

const RE_THIRD_PERSON_MISSING_S = new RegExp(
  `^${THIRD_PERSON_SUBJECT}\\s+${BASE_VERBS_AFTER_DOES}\\b|\\b${THIRD_PERSON_SUBJECT}\\s+(?:teach|watch|play|read|work|cook|live|like|study|go|speak|clean|write|eat|drink)\\b`,
  "i",
);

const RE_DOUBLE_S_AFTER_DOES = new RegExp(
  `\\bdoes(?:n['’]?t|\\s+not)?\\s+(?:${THIRD_PERSON_SUBJECT}\\s+)?${INFLECTED_3RD_VERBS}\\b|\\bdoesn['’]?t\\s+${INFLECTED_3RD_VERBS}\\b|\\bdoes\\s+${THIRD_PERSON_SUBJECT}\\s+[a-z]+(?:s|es)\\b`,
  "i",
);

const RE_DO_INSTEAD_OF_DOES = new RegExp(
  `\\b(?:do|don['’]?t|do\\s+not)\\s+${THIRD_PERSON_SUBJECT}\\b|\\b${THIRD_PERSON_SUBJECT}\\s+(?:don['’]?t|do\\s+not)\\b`,
  "i",
);

const RE_TO_BE_WITH_BASE_VERB = new RegExp(
  `\\b(?:am|is|are|isn['’]?t|aren['’]?t)\\s+(?:not\\s+)?(?:${BASE_VERBS_AFTER_DOES}|${INFLECTED_3RD_VERBS})\\b`,
  "i",
);

function cleanEn(text: string): string {
  return text.trim().replace(/[’`]/g, "'");
}

export function detectMissingThirdPersonSError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  if (/\b(?:does|doesn't|does\s+not|do|don't|do\s+not|is|am|are|can)\b/i.test(s)) return false;
  return RE_THIRD_PERSON_MISSING_S.test(s);
}

export function detectDoubleSAfterDoesError(text: string): boolean {
  const s = cleanEn(text);
  return s ? RE_DOUBLE_S_AFTER_DOES.test(s) : false;
}

export function detectDoInsteadOfDoesError(text: string): boolean {
  const s = cleanEn(text);
  return s ? RE_DO_INSTEAD_OF_DOES.test(s) : false;
}

export function detectToBeWithBaseVerbError(text: string): boolean {
  const s = cleanEn(text);
  return s ? RE_TO_BE_WITH_BASE_VERB.test(s) : false;
}

export interface G752AffirmativeAnalysis {
  hasThirdPersonSubject: boolean;
  hasThirdPersonInflectedVerb: boolean;
  avoidsAuxiliaryAndToBeErrors: boolean;
}

export function analyzeG752AffirmativeSentence(text: string): G752AffirmativeAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasThirdPersonSubject: false, hasThirdPersonInflectedVerb: false, avoidsAuxiliaryAndToBeErrors: false };
  }
  const hasThirdPersonSubject = new RegExp(`^${THIRD_PERSON_SUBJECT}\\b`, "i").test(s);
  const hasThirdPersonInflectedVerb = new RegExp(`^${THIRD_PERSON_SUBJECT}\\s+${INFLECTED_3RD_VERBS}\\b`, "i").test(s);
  const hasForbiddenAux = /\b(?:do|does|don't|doesn't|am|is|are|can)\b/i.test(s) || detectToBeWithBaseVerbError(s);
  const avoidsAuxiliaryAndToBeErrors = !hasForbiddenAux && !detectMissingThirdPersonSError(s) && s.split(/\s+/).length >= 3;
  return { hasThirdPersonSubject, hasThirdPersonInflectedVerb, avoidsAuxiliaryAndToBeErrors };
}

export interface G752NegativeAnalysis {
  hasThirdPersonSubjectWithDoesnt: boolean;
  hasBaseVerbWithoutS: boolean;
  avoidsToBeAndDoErrors: boolean;
}

export function analyzeG752NegativeSentence(text: string): G752NegativeAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasThirdPersonSubjectWithDoesnt: false, hasBaseVerbWithoutS: false, avoidsToBeAndDoErrors: false };
  }
  const hasThirdPersonSubjectWithDoesnt = new RegExp(
    `^${THIRD_PERSON_SUBJECT}\\s+(?:doesn't|does\\s+not)\\b`,
    "i",
  ).test(s);
  const hasBaseVerbWithoutS = new RegExp(
    `(?:doesn't|does\\s+not)\\s+${BASE_VERBS_AFTER_DOES}\\b`,
    "i",
  ).test(s);
  const avoidsToBeAndDoErrors =
    !detectDoubleSAfterDoesError(s) && !detectDoInsteadOfDoesError(s) && !detectToBeWithBaseVerbError(s);
  return { hasThirdPersonSubjectWithDoesnt, hasBaseVerbWithoutS, avoidsToBeAndDoErrors };
}

export interface G752QuestionAnalysis {
  startsWithDoesAndThirdPersonSubject: boolean;
  hasBaseVerbWithoutS: boolean;
  avoidsDoAndToBeAndEndsWithQuestionMark: boolean;
}

export function analyzeG752QuestionSentence(text: string): G752QuestionAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return {
      startsWithDoesAndThirdPersonSubject: false,
      hasBaseVerbWithoutS: false,
      avoidsDoAndToBeAndEndsWithQuestionMark: false,
    };
  }
  const startsWithDoesAndThirdPersonSubject = new RegExp(`^does\\s+${THIRD_PERSON_SUBJECT}\\b`, "i").test(s);
  const hasBaseVerbWithoutS = new RegExp(
    `^does\\s+${THIRD_PERSON_SUBJECT}\\s+${BASE_VERBS_AFTER_DOES}\\b`,
    "i",
  ).test(s);
  const avoidsDoAndToBeAndEndsWithQuestionMark =
    !detectDoubleSAfterDoesError(s) &&
    !detectDoInsteadOfDoesError(s) &&
    !detectToBeWithBaseVerbError(s) &&
    /\?\s*$/.test(s);
  return {
    startsWithDoesAndThirdPersonSubject,
    hasBaseVerbWithoutS,
    avoidsDoAndToBeAndEndsWithQuestionMark,
  };
}
