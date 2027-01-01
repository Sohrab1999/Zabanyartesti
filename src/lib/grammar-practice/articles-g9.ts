/**
 * منطق دامنهٔ مبحث [g9-1-3] — حروف تعریف: a/an، some/any و the (Articles & Determiners).
 * منطبق با درس ۱ کتاب پایه نهم (src/data/grade-9/grammar.ts خطوط ۱۱۷ تا ۲۰۹).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM و بدون بک‌تیک خام در رشته‌ها.
 */

export const TEXTBOOK_G9_1_3_A_AN_EXAMPLES = [
  "We have a big classroom.",
  "She wants to buy an umbrella.",
  "Ramin is watching an American movie.",
  "My mother is a doctor.",
] as const;

export const TEXTBOOK_G9_1_3_SOME_ANY_EXAMPLES = [
  "My brother wants to read some books.",
  "He doesn't have any money.",
  "Do you want any water?",
  "I think you are hungry. Do you want some food?",
] as const;

export const TEXTBOOK_G9_1_3_THE_REQUIRED_CASES = [
  "Mike was driving a car yesterday. The car was very modern.",
  "Where is the bathroom of this house?",
  "The writer of this book is famous.",
  "The sun rose at 6:17 this morning.",
  "Saeid is the happiest person I've ever seen.",
  "She has given a lot of money to the poor.",
  "He was born in the seventies.",
  "You are the only person he will listen to.",
  "The Nile is the longest river in the world.",
  "I have never been to the Netherlands.",
  "They work in the United States.",
  "She works for the New York Times.",
  "Julia graduated from the University of California.",
  "We went to the Louvre and saw the Mona Lisa.",
] as const;

export const TEXTBOOK_G9_1_3_NO_THE_CASES = [
  "Iran is a beautiful country.",
  "English is taught in many countries.",
  "What do you have for lunch?",
  "John is my best friend.",
  "President Kennedy was assassinated in Dallas.",
  "He'll probably study medicine.",
  "2018 was a wonderful year for Luka Modric.",
  "Rice is an important food in Iran.",
  "Mount Damavand is the highest mountain of Iran.",
  "Victoria Station is in the center of London.",
] as const;

function cleanEn(text: string): string {
  return text.trim().replace(/[\u2019\u0060]/g, "'");
}

export function detectSomeInNegativeSentenceError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\b(?:doesn't|don't|didn't|isn't|aren't|wasn't|weren't|can't|won't|haven't|hasn't|never|no|not)\s+(?:[a-z]+\s+){0,2}some(?:\s+(?:money|water|books?|pens?|food|tea|milk|time|friends?|brothers?|sisters?|apples?))?\b/i.test(s);
}

export function detectTheBeforeForbiddenNounError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\bthe\s+(?:iran|japan|canada|france|germany|spain|italy|brazil|china|india)\b/i.test(s) ||
    /\bthe\s+(?:english|persian|farsi|french|spanish|arabic|german)\b(?!\s+(?:teacher|book|class|movie|language|alphabet|grammar|test|exam|student|word|course|lesson))/i.test(s) ||
    /\b(?:for|before|after|at|eat|have|had)\s+the\s+(?:breakfast|lunch|dinner)\b/i.test(s) ||
    /\bthe\s+mount\s+[a-z]+\b/i.test(s) ||
    /^the\s+(?:rice|water|milk|tea|money)\s+is\b/i.test(s)
  );
}

export function detectMissingTheForRequiredCaseError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /(?<!\bthe\s)\b(?:united\s+states|united\s+kingdom|netherlands|nile|louvre|mona\s+lisa)\b/i.test(s) ||
    /\ba\s+(?:sun|nile|united\s+states|netherlands|happiest|longest|only\s+person)\b/i.test(s) ||
    /\b(?:in|to|from)\s+(?:united\s+states|united\s+kingdom|netherlands)\b/i.test(s)
  );
}

export function detectOmittingABeforeJobError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\b(?:is|am|are|was|were)\s+(?:doctor|teacher|nurse|student|driver|pilot|engineer|dentist|farmer|worker|mechanic|architect|lawyer)\b/i.test(s);
}

export interface G913SomeAnyAnalysis {
  hasNegativeAny: boolean;
  hasOfferSome: boolean;
  hasNoArticleErrors: boolean;
}

export function analyzeG913SomeAnyPair(text: string): G913SomeAnyAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasNegativeAny: false, hasOfferSome: false, hasNoArticleErrors: false };
  }
  const hasNegativeAny = /\b(?:doesn't|don't|didn't|isn't|aren't|hasn't|haven't|not|no)\s+(?:[a-z]+\s+){0,2}any\b/i.test(s);
  const hasOfferSome = /\b(?:would\s+you\s+like|do\s+you\s+want|can\s+i\s+have|could\s+i\s+have|shall\s+we\s+have)\s+some\b/i.test(s);
  const bad =
    detectSomeInNegativeSentenceError(s) ||
    detectTheBeforeForbiddenNounError(s) ||
    detectMissingTheForRequiredCaseError(s) ||
    detectOmittingABeforeJobError(s);
  return {
    hasNegativeAny,
    hasOfferSome,
    hasNoArticleErrors: !bad,
  };
}

export interface G913TheZeroAnalysis {
  hasValidTheCase: boolean;
  hasValidZeroArticleCase: boolean;
  hasNoArticleErrors: boolean;
}

export function analyzeG913TheZeroContrast(text: string): G913TheZeroAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasValidTheCase: false, hasValidZeroArticleCase: false, hasNoArticleErrors: false };
  }
  const hasValidTheCase =
    /\bthe\s+(?:united\s+states|united\s+kingdom|netherlands|nile|sun|happiest|longest|only\s+person|louvre|mona\s+lisa|university\s+of|new\s+york\s+times|poor|seventies|bathroom|car|boy|book|writer)\b/i.test(s);
  const hasValidZeroArticleCase =
    /(?<!\bthe\s)\b(?:iran|english|persian|lunch|breakfast|dinner|rice|mount\s+damavand|mount\s+everest|victoria\s+station|medicine|john|2018)\b/i.test(s);
  const bad =
    detectSomeInNegativeSentenceError(s) ||
    detectTheBeforeForbiddenNounError(s) ||
    detectMissingTheForRequiredCaseError(s) ||
    detectOmittingABeforeJobError(s);
  return {
    hasValidTheCase,
    hasValidZeroArticleCase,
    hasNoArticleErrors: !bad,
  };
}
