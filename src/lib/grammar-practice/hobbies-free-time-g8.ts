/**
 * منطق دامنهٔ مبحث [g8-7-1] — سرگرمی‌ها و وقت آزاد (Hobbies & Free Time).
 * منطبق با صفحات ۶۶ تا ۷۰ کتاب پایه هشتم (src/data/grade-8/grammar.ts خطوط ۷۷۸–۸۹۲).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G8_7_1_EXAMPLES = [
  "What do you do in your free time?",
  "What do you like to do in your free time?",
  "I watch movies as a hobby.",
  "I play football as a hobby.",
  "I take photos as a hobby.",
  "I love reading.",
  "I love riding a bicycle.",
  "I love running.",
  "Do you have any hobbies? — Yes, listening to stories on the radio.",
  "What do you do as a hobby? — I watch movies as a hobby.",
  "Do you like reading? — Yes, very much.",
  "What's your hobby? — I enjoy searching the web.",
] as const;

export const TEXTBOOK_G8_7_1_ACTIVITIES = [
  "watching movies", "reading a book", "reading a magazine", "reading sports news",
  "reading poems", "going to the gym", "reading", "walking in the park",
  "listening to the radio", "shopping", "playing tennis", "playing computer games",
  "horse riding", "fishing", "skiing", "going to the movies",
  "working in the garden", "browsing the internet",
] as const;

function cleanEn(text: string): string {
  return text.trim().replace(/[’`]/g, "'");
}

export function detectBaseOrToVerbAfterEnjoyError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\benjoy(?:s)?\s+(?:to\s+[a-z]+|(?:search|watch|play|take|read|ride|run|browse|listen|walk|work|fish|ski|go|shop)(?:\s|$|\.))/i.test(s) ||
    /^(?:to\s+(?:search|read|watch|play|browse|listen)|search|browse)$/i.test(s)
  );
}

export function detectIngDirectlyAfterSubjectInAsAHobbyError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\b(?:i|we|you|they|he|she)\s+(?!enjoy|love|like)[a-z]+ing\b.*\bas\s+a\s+hobby\b/i.test(s) ||
    /^(?:watching|playing|taking|going|reading)\s+[a-z\s]*as\s+a\s+hobby\b/i.test(s) ||
    /^(?:watching|playing|taking)$/i.test(s)
  );
}

export function detectMissingSpellingRuleInRidingRunningError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\b(?:rideing|runing|takeing|browseing|shoping|swiming)\b/i.test(s);
}

export function detectHobbyPluralSpellingError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\bhobbys\b|\bany\s+hobby\b/i.test(s);
}

export interface G871EnjoyHobbyAnalysis {
  hasEnjoyLead: boolean;
  hasValidGerundAfterEnjoy: boolean;
  hasNoHobbyErrors: boolean;
}

export function analyzeG871EnjoyHobbySentence(text: string): G871EnjoyHobbyAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasEnjoyLead: false, hasValidGerundAfterEnjoy: false, hasNoHobbyErrors: false };
  }
  const enjoyErr = detectBaseOrToVerbAfterEnjoyError(s);
  const asHobbyErr = detectIngDirectlyAfterSubjectInAsAHobbyError(s);
  const spellErr = detectMissingSpellingRuleInRidingRunningError(s);
  const hasEnjoyLead = /\bi\s+enjoy\b/i.test(s);
  const hasValidGerundAfterEnjoy = hasEnjoyLead && !enjoyErr && !spellErr && /\bi\s+enjoy\s+[a-z]+ing\b/i.test(s);
  return {
    hasEnjoyLead,
    hasValidGerundAfterEnjoy,
    hasNoHobbyErrors: !enjoyErr && !asHobbyErr && !spellErr,
  };
}

export interface G871HowAboutYouAnalysis {
  hasHowAboutYou: boolean;
  endsWithQuestionMark: boolean;
  hasNoReturnQuestionError: boolean;
}

export function analyzeG871HowAboutYouQuestion(text: string): G871HowAboutYouAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasHowAboutYou: false, endsWithQuestionMark: false, hasNoReturnQuestionError: false };
  }
  const hasHowAboutYou = /\b(?:how|what)\s+about\s+you(?:\s*,\s*[a-z]+)?\s*\??$/i.test(s);
  const endsWithQuestionMark = /\?\s*$/.test(s);
  const badPattern = /\b(?:how|what)\s+about\s+(?:i|me|your)\b/i.test(s) || /\byou\s+how\s+about\b/i.test(s);
  return {
    hasHowAboutYou,
    endsWithQuestionMark,
    hasNoReturnQuestionError: hasHowAboutYou && !badPattern,
  };
}
