/**
 * منطق دامنهٔ مبحث [g8-4-1] — احوالپرسی سلامتی و توصیه (Health & Giving Advice).
 * منطبق با صفحهٔ ۴۰ کتاب پایه هشتم (src/data/grade-8/grammar.ts خطوط ۵۵۴–۶۲۰).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G8_4_1_EXAMPLES = [
  "What's wrong?",
  "What's the matter?",
  "What's the problem?",
  "A: What's wrong? — B: I have a headache.",
  "A: What's the problem? — B: I have the flu.",
  "Are you OK?",
  "Is he all right?",
  "A: Is Ali OK? — B: No, he has a backache.",
  "A: I have a toothache. — B: Go to the dentist.",
  "A: I have a running nose. — B: Why don't you get some rest?",
] as const;

export const TEXTBOOK_G8_4_1_CH_K_WORDS = [
  "school", "backache", "mechanic", "zucchini", "stomachache",
] as const;

export const TEXTBOOK_G8_4_1_EA_E_WORDS = [
  "headache", "bread", "health", "sweater", "weather",
] as const;

const A_ILLNESSES =
  "(?:headache|toothache|backache|stomachache|earache|cough|fever|sore\\s+throat|running\\s+nose|runny\\s+nose)";

function cleanEn(text: string): string {
  return text.trim().replace(/[’`]/g, "'");
}

export function detectYesNoForWhatsWrongError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  const isWhats = /\bwhat(?:'s|\s+is)\s+(?:wrong|the\s+matter|the\s+problem)\b/i.test(s);
  const startsYesNo = /^(?:yes|no)[,\s.!]/i.test(s) || /—\s*(?:b:\s*)?(?:yes|no)[,\s.!]/i.test(s);
  return (isWhats && /\b(?:yes|no)[,\s.!]/i.test(s)) || (!/\b(?:are|is)\b/i.test(s) && startsYesNo);
}

export function detectMissingAOrTheBeforeIllnessError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    new RegExp(`\\b(?:have|has)\\s+(?:the\\s+)?${A_ILLNESSES}\\b`, "i").test(s) ||
    /\b(?:have|has)\s+(?:a\s+)?flu\b/i.test(s)
  );
}

export function detectToOrIngAfterShouldOrWhyDontYouError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\bshoulds\b/i.test(s) ||
    /\b(?:should|why\s+don't\s+you)\s+to\s+[a-z]{2,}\b/i.test(s) ||
    /\b(?:should|why\s+don't\s+you)\s+[a-z]{2,}ing\b/i.test(s) ||
    /\b(?:should|why\s+don't\s+you)\s+(?:sees|gets|goes|rests|takes|drinks)\b/i.test(s)
  );
}

export function detectWrongPronunciationGroupError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /^(?:teacher|chair|watch|tea|meat|eat)$/i.test(s) ||
    /\b(?:backache|stomachache|school|mechanic)\b.*\b(?:ch\s*=\s*\/?tʃ\/?|چ)\b/i.test(s)
  );
}

export interface G841Part1Analysis {
  hasHealthQuestion: boolean;
  hasCorrectStomachache: boolean;
  hasNoDialogueErrors: boolean;
}

export function analyzeG841StomachacheQA(text: string): G841Part1Analysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasHealthQuestion: false, hasCorrectStomachache: false, hasNoDialogueErrors: false };
  }
  const hasHealthQuestion =
    /\bwhat(?:'s|\s+is)\s+(?:wrong|the\s+matter|the\s+problem)\??/i.test(s) ||
    /\b(?:are|is)\s+[a-z]+\s+(?:ok|all\s+right)\??/i.test(s);
  const missingErr = detectMissingAOrTheBeforeIllnessError(s);
  const yesNoErr = detectYesNoForWhatsWrongError(s);
  const hasCorrectStomachache =
    !missingErr && /\b(?:i\s+have|he\s+has|she\s+has)\s+a\s+stomachache\b/i.test(s);
  const hasNoDialogueErrors = !missingErr && !yesNoErr;
  return { hasHealthQuestion, hasCorrectStomachache, hasNoDialogueErrors };
}

export interface G841Part2Analysis {
  hasYouShould: boolean;
  hasBaseVerbAfterShould: boolean;
  hasNoAdviceErrors: boolean;
}

export function analyzeG841ShouldAdvice(text: string): G841Part2Analysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasYouShould: false, hasBaseVerbAfterShould: false, hasNoAdviceErrors: false };
  }
  const adviceErr = detectToOrIngAfterShouldOrWhyDontYouError(s);
  const hasYouShould = /\byou\s+should\b/i.test(s) && !/\bshoulds\b/i.test(s);
  const hasBaseVerbAfterShould =
    hasYouShould &&
    !adviceErr &&
    /\byou\s+should\s+(?!to\b)[a-z]{2,}(?:\s+[a-z]+)*[.!?]?$/i.test(s);
  const hasNoAdviceErrors = !adviceErr && !detectMissingAOrTheBeforeIllnessError(s);
  return { hasYouShould, hasBaseVerbAfterShould, hasNoAdviceErrors };
}
