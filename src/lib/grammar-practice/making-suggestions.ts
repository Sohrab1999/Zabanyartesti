/**
 * منطق دامنهٔ مبحث `[g7-8-1]` — پیشنهاد دادن (`Making Suggestions`).
 * منطبق با صفحات ۱۰۰ تا ۱۰۲ جزوهٔ پایه هفتم (`src/data/grade-7/grammar.ts` خطوط ۸۰۶–۸۴۷).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G7_8_1_SUGGESTION_EXAMPLES = [
  "I'm hungry. / I'm thirsty.",
  "I feel hungry/thirsty.",
  "How about some cake and milk?",
  "Let's have something to drink.",
  "Let's take something to eat/drink.",
] as const;

export const TEXTBOOK_G7_8_1_PREFERENCE_EXAMPLES = [
  "Sounds good, but I'd like some tea with my cake.",
  "That's my favorite!",
] as const;

export const TEXTBOOK_G7_8_1_FAVORITE_EXAMPLES = [
  "What's your favorite food? — Rice and kebab.",
  "What's your favorite drink? — Orange juice.",
  "What do you like to eat/drink? — Some cake and milk.",
] as const;

export const LESSON_8_DRINK_WORDS = [
  "tea",
  "milk",
  "water",
  "orange juice",
  "juice",
  "coffee",
  "something to drink",
] as const;

export const LESSON_8_FOOD_DRINK_WORDS = [
  ...LESSON_8_DRINK_WORDS,
  "cake",
  "bread",
  "cheese",
  "rice",
  "kebab",
  "pizza",
  "chicken",
  "ice cream",
  "dates",
  "banana",
  "something to eat",
] as const;

const RE_LETS_TO_OR_ING =
  /\b(?:let's|lets|let\s+us)\s+(?:to\s+[a-z]+|[a-z]+ing|has|had|eats|drinks|takes|goes)\b/i;

const RE_ID_LIKE_EXPANSION_ERR =
  /\bi\s+(?:had|did)\s+like\b|\bi['’]?d\s+(?:likes|liked|liking)\b|\bi['’]?d\s+(?:some|a|an|the|tea|milk|cake|water|orange|juice|coffee)\b/i;

const RE_HOW_ABOUT_BASE_VERB =
  /\bhow\s+about\s+(?:eat|drink|have|take|buy|get|make|go|eat\s+some|drink\s+some)\b/i;

const RE_LETS_WITHOUT_VERB =
  /\b(?:let's|lets|let\s+us)\s+(?:some|a|an|tea|milk|cake|water|orange|juice|coffee|pizza)\b/i;

export function detectToOrIngAfterLetsError(text: string): boolean {
  const normalized = text.trim().replace(/[’`]/g, "'");
  if (!normalized) return false;
  return RE_LETS_TO_OR_ING.test(normalized);
}

export function detectIdLikeExpansionError(text: string): boolean {
  const normalized = text.trim().replace(/[’`]/g, "'");
  if (!normalized) return false;
  return RE_ID_LIKE_EXPANSION_ERR.test(normalized);
}

export function detectHowAboutVsLetsStructureError(text: string): boolean {
  const normalized = text.trim().replace(/[’`]/g, "'");
  if (!normalized) return false;
  return RE_HOW_ABOUT_BASE_VERB.test(normalized) || RE_LETS_WITHOUT_VERB.test(normalized);
}

export interface DrinkSuggestionAnalysis {
  hasValidStarter: boolean;
  hasValidPatternStructure: boolean;
  matchesThirstyDrinkContext: boolean;
}

export function analyzeDrinkSuggestionSentence(text: string): DrinkSuggestionAnalysis {
  const cleaned = text.trim().replace(/[’`]/g, "'");
  if (!cleaned) {
    return { hasValidStarter: false, hasValidPatternStructure: false, matchesThirstyDrinkContext: false };
  }
  const lower = cleaned.toLowerCase();
  const isHowAbout = /^(?:how\s+about)\b/.test(lower);
  const isLets = /^(?:let's|lets|let\s+us)\b/.test(lower);
  const hasValidStarter = isHowAbout || isLets;

  const badLets = detectToOrIngAfterLetsError(cleaned);
  const badMix = detectHowAboutVsLetsStructureError(cleaned);
  const validHowAbout = isHowAbout && /^how\s+about\s+some\s+[a-z]{2,}/i.test(lower);
  const validLets =
    isLets && /^(?:let's|lets|let\s+us)\s+(?:have|drink|take|get|make|try)\s+[a-z]{2,}/i.test(lower);

  const hasValidPatternStructure = !badLets && !badMix && (validHowAbout || validLets);
  const matchesThirstyDrinkContext =
    LESSON_8_DRINK_WORDS.some((w) => lower.includes(w)) || /\bdrink\b/.test(lower);

  return { hasValidStarter, hasValidPatternStructure, matchesThirstyDrinkContext };
}

export interface IdLikePreferenceAnalysis {
  hasAccurateIdLike: boolean;
  hasSomeBeforeNoun: boolean;
  hasFoodOrDrinkNoun: boolean;
}

export function analyzeIdLikePreferenceReply(text: string): IdLikePreferenceAnalysis {
  const cleaned = text.trim().replace(/[’`]/g, "'");
  if (!cleaned) {
    return { hasAccurateIdLike: false, hasSomeBeforeNoun: false, hasFoodOrDrinkNoun: false };
  }
  const lower = cleaned.toLowerCase();
  const badExpansion = detectIdLikeExpansionError(cleaned);
  const hasIdLikePhrase = /\bi(?:'d|d|\s+would)\s+like\b/.test(lower);
  const hasAccurateIdLike = hasIdLikePhrase && !badExpansion;
  const hasSomeBeforeNoun = /\bsome\s+[a-z]{2,}/.test(lower);
  const hasFoodOrDrinkNoun = LESSON_8_FOOD_DRINK_WORDS.some((w) => lower.includes(w));

  return { hasAccurateIdLike, hasSomeBeforeNoun, hasFoodOrDrinkNoun };
}
