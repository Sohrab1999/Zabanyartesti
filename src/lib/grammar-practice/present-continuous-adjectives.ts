/**
 * منطق دامنهٔ مبحث `[g7-5-3]` — زمان حال استمراری و صفت (`Present Continuous & Adjectives`).
 * منطبق با صفحات ۸۱ تا ۸۳ جزوهٔ پایه هفتم (`src/data/grade-7/grammar.ts` خطوط ۶۱۸–۶۷۲).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G7_5_3_COLORS = [
  "yellow", "green", "pink", "blue", "red", "grey", "brown",
] as const;

export const ACCEPTED_G7_5_3_COLORS = [
  ...TEXTBOOK_G7_5_3_COLORS, "gray", "black", "white", "orange", "purple",
] as const;

export const TEXTBOOK_G7_5_3_APPEARANCE_ADJECTIVES = [
  "old", "young", "short", "tall",
] as const;

export const TEXTBOOK_G7_5_3_REGULAR_ING_VERBS = [
  "wear", "read", "play", "work", "watch",
] as const;

export const TEXTBOOK_G7_5_3_BE_TABLE = {
  is: "برای اسم مفرد و ضمایر سوم شخص",
  am: "برای اول شخص مفرد",
  are: "برای اسم‌های جمع و سایر ضمایر",
} as const;

const COLORS_SRC = ACCEPTED_G7_5_3_COLORS.join("|");
const APPEARANCE_SRC = TEXTBOOK_G7_5_3_APPEARANCE_ADJECTIVES.join("|");
const ALL_ADJ_SRC = `${COLORS_SRC}|${APPEARANCE_SRC}`;
const ING_VERBS_SRC = "wearing|reading|playing|working|watching";
const BASE_VERBS_SRC = "wears?|reads?|plays?|works?|watch(?:es)?";
const CLOTHING_SRC =
  "scarf|scarves|shirt|shirts|coat|coats|jacket|jackets|hat|hats|cap|caps|dress|dresses|skirt|skirts|sweater|sweaters|shoes|sandals|socks|gloves|glasses|pants|trousers|boots|jeans|chador|manteau";
const NOUN_SRC = `${CLOTHING_SRC}|car|cars|book|books|bag|bags|pen|pens|boy|boys|girl|girls|man|men|woman|women|teacher|teachers|student|students|friend|friends|brother|sister|father|mother`;

const RE_VALID_BE_AGREEMENT =
  /\b(?:i\s+am|i'm|(?:he|she|it|ali|reza|sara|mina|amir|zahra|my\s+(?:friend|brother|sister|father|mother|teacher)|the\s+(?:boy|girl|man|woman|teacher|student))\s+is|(?:he|she|it)'s|(?:we|you|they|my\s+friends|the\s+(?:boys|girls|students))\s+are|(?:we|you|they)'re)\b/i;
const RE_BAD_BE_AGREEMENT =
  /\b(?:i\s+(?:is|are)|(?:he|she|it|ali|reza|sara|mina|amir|zahra)\s+(?:am|are)|(?:we|you|they)\s+(?:am|is))\b/i;
const RE_ING_VERB = new RegExp(`\\b(?:${ING_VERBS_SRC})\\b`, "i");
const RE_SUBJ_DIRECT_ING = new RegExp(
  `\\b(?:i|he|she|it|we|you|they|ali|reza|sara|mina|amir|zahra|my\\s+(?:friend|brother|sister|father|mother|teacher)|the\\s+(?:boy|girl|man|woman|boys|girls|students))\\s+(?:${ING_VERBS_SRC})\\b`,
  "i",
);
const RE_BARE_ING_ONLY = new RegExp(`^\\s*(?:${ING_VERBS_SRC})\\s*$`, "i");
const RE_BE_PLUS_BASE_VERB = new RegExp(`(?:\\b(?:am|is|are)|'(?:m|s|re))\\s+(?:${BASE_VERBS_SRC})\\b`, "i");
const RE_NOUN_THEN_ADJ = new RegExp(`\\b(?:${NOUN_SRC})\\s+(?:${ALL_ADJ_SRC})\\b`, "i");
const RE_PLURAL_ADJ = new RegExp(
  `\\b(?:${ACCEPTED_G7_5_3_COLORS.map((c) => `${c}s`).join("|")}|${TEXTBOOK_G7_5_3_APPEARANCE_ADJECTIVES.map((a) => `${a}s`).join("|")})\\b`,
  "i",
);
const RE_COLOR_BEFORE_CLOTHING = new RegExp(`\\b(?:${COLORS_SRC})\\s+(?:${CLOTHING_SRC})\\b`, "i");
const RE_APPEARANCE_ADJ = new RegExp(`\\b(?:${APPEARANCE_SRC})\\b`, "i");
const RE_ARTICLE_BARE_ADJ = new RegExp(`\\b(?:a|an)\\s+(?:${APPEARANCE_SRC})\\s*(?:[.!?]|$)`, "i");
const RE_ARTICLE_ADJ_NOUN = new RegExp(
  `\\b(?:a|an)\\s+(?:${APPEARANCE_SRC})\\s+(?:boy|girl|man|woman|teacher|student|friend|person|brother|sister|father|mother)\\b`,
  "i",
);
const RE_BE_ALONE_ADJ = new RegExp(`(?:\\b(?:am|is|are)|'(?:m|s|re))\\s+(?:very\\s+)?(?:${APPEARANCE_SRC})\\b`, "i");

function cleanText(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

export function detectMissingToBeBeforeIngError(text: string): boolean {
  const c = cleanText(text);
  if (!c) return false;
  return RE_BARE_ING_ONLY.test(c) || RE_SUBJ_DIRECT_ING.test(c) || (RE_BAD_BE_AGREEMENT.test(c) && RE_ING_VERB.test(c));
}

export function detectMissingIngAfterToBeError(text: string): boolean {
  const c = cleanText(text);
  return Boolean(c) && RE_BE_PLUS_BASE_VERB.test(c);
}

export function detectAdjectiveAfterNounError(text: string): boolean {
  const c = cleanText(text);
  return Boolean(c) && RE_NOUN_THEN_ADJ.test(c);
}

export function detectPluralizedAdjectiveError(text: string): boolean {
  const c = cleanText(text);
  return Boolean(c) && RE_PLURAL_ADJ.test(c);
}

export function detectBareArticleWithAppearanceAdjError(text: string): boolean {
  const c = cleanText(text);
  return Boolean(c) && RE_ARTICLE_BARE_ADJ.test(c);
}

export interface WearingNowAnalysis {
  hasValidSubjectAndBe: boolean;
  hasWearingIng: boolean;
  hasColorBeforeClothingNoPlural: boolean;
}

export function analyzeWearingNowSentence(text: string): WearingNowAnalysis {
  const c = cleanText(text);
  return {
    hasValidSubjectAndBe: RE_VALID_BE_AGREEMENT.test(c) && !RE_BAD_BE_AGREEMENT.test(c) && !detectMissingToBeBeforeIngError(c),
    hasWearingIng: /\bwearing\b/i.test(c) && !detectMissingIngAfterToBeError(c),
    hasColorBeforeClothingNoPlural:
      RE_COLOR_BEFORE_CLOTHING.test(c) && !detectAdjectiveAfterNounError(c) && !detectPluralizedAdjectiveError(c),
  };
}

export interface AppearanceToBeAnalysis {
  hasValidSubjectAndBe: boolean;
  hasAppearanceAdjNoPlural: boolean;
  hasValidArticlePattern: boolean;
}

export function analyzeAppearanceToBeSentence(text: string): AppearanceToBeAnalysis {
  const c = cleanText(text);
  const hasAppearanceAdjNoPlural = RE_APPEARANCE_ADJ.test(c) && !detectPluralizedAdjectiveError(c);
  return {
    hasValidSubjectAndBe: RE_VALID_BE_AGREEMENT.test(c) && !RE_BAD_BE_AGREEMENT.test(c),
    hasAppearanceAdjNoPlural,
    hasValidArticlePattern:
      hasAppearanceAdjNoPlural &&
      !detectBareArticleWithAppearanceAdjError(c) &&
      !detectAdjectiveAfterNounError(c) &&
      (RE_BE_ALONE_ADJ.test(c) || RE_ARTICLE_ADJ_NOUN.test(c)),
  };
}
