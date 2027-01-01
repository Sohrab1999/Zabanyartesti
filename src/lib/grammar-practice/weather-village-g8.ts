/**
 * منطق دامنهٔ مبحث [g8-6-1] — آب‌وهوا و توصیف روستا (Weather & Describing a Village).
 * منطبق با صفحات ۵۷ تا ۵۹ کتاب پایه هشتم (src/data/grade-8/grammar.ts خطوط ۶۹۴–۷۷۴).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G8_6_1_WEATHER_ADJS = [
  "cloudy", "sunny", "foggy", "snowy", "windy", "rainy",
] as const;

export const TEXTBOOK_G8_6_1_SEASONS = [
  "winter", "spring", "autumn", "summer",
] as const;

export const TEXTBOOK_G8_6_1_EXAMPLES = [
  "What's the weather like in Rasht? — It's rainy and wet in spring and summer.",
  "Is it snowy in winter? — Yes, it is. / No, it isn't.",
  "What's Amir Abad like? — It's a mountain village with many farms and a river.",
  "What's the people's job? — They work on farms and raise animals.",
  "What's the weather like in spring? — How about winter?",
] as const;

export const TEXTBOOK_G8_6_1_TH_VOICED_WORDS = [
  "mother", "father", "brother", "with", "this", "they", "there", "that", "the", "weather",
] as const;

const WEATHER_ADJS_RE = "(?:cloudy|sunny|foggy|snowy|windy|rainy|wet|warm|hot|cold|cool|nice|mild|dry)";

function cleanEn(text: string): string {
  return text.trim().replace(/[’`]/g, "'");
}

export function detectMissingItOrUsingThereForWeatherError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    new RegExp(`\\bthere(?:'s|\\s+is|\\s+are|\\s+isn't)\\s+${WEATHER_ADJS_RE}\\b`, "i").test(s) ||
    new RegExp(`\\bis\\s+there\\s+${WEATHER_ADJS_RE}\\b`, "i").test(s) ||
    new RegExp(`^(?:is|are)\\s+${WEATHER_ADJS_RE}\\b`, "i").test(s) ||
    /^(?:there\s+is|there\s+isn't|it\s+doesn't)$/i.test(s)
  );
}

export function detectNounInsteadOfWeatherAdjError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\b(?:it(?:'s|\s+is)|is\s+it)\s+(?:rain|snow|sun|wind|cloud|fog|suny|fogy)\b/i.test(s) ||
    /^(?:rain|snow|sun|wind|cloud|fog|suny|fogy)$/i.test(s)
  );
}

export function detectWrongPrepositionBeforeSeasonError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\b(?:on|at|for|of|to|from|by|about)\s+(?:spring|summer|autumn|fall|winter)\b/i.test(s) ||
    /^(?:on|at|for|of|to|from|by)$/i.test(s)
  );
}

export function detectThVoicedVoicelessMixupError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /^(?:north|south|three|thanks|thank|bathroom|toothache|thursday|math)$/i.test(s);
}

export interface G861WeatherSeasonAnalysis {
  hasItSubject: boolean;
  hasWeatherAdj: boolean;
  hasInSeason: boolean;
  usesFallAlias: boolean;
}

export function analyzeG861WeatherSeasonSentence(text: string): G861WeatherSeasonAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasItSubject: false, hasWeatherAdj: false, hasInSeason: false, usesFallAlias: false };
  }
  const missingItErr = detectMissingItOrUsingThereForWeatherError(s);
  const nounErr = detectNounInsteadOfWeatherAdjError(s);
  const prepErr = detectWrongPrepositionBeforeSeasonError(s);
  const hasItSubject = !missingItErr && /\b(?:it(?:'s|\s+is))\b/i.test(s);
  const hasWeatherAdj = !nounErr && new RegExp(`\\b${WEATHER_ADJS_RE}\\b`, "i").test(s);
  const hasInSeason = !prepErr && /\bin\s+(?:spring|summer|autumn|fall|winter)\b/i.test(s);
  const usesFallAlias = /\bin\s+fall\b/i.test(s);
  return { hasItSubject, hasWeatherAdj, hasInSeason, usesFallAlias };
}
