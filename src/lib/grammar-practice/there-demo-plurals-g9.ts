/**
 * منطق دامنهٔ مبحث [g9-1-4] — There is/are، صفات اشاره و جمع بستن اسامی (پایه نهم).
 * منطبق با درس ۱ کتاب پایه نهم (src/data/grade-9/grammar.ts خطوط ۲۱۱ تا ۲۷۷).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM و بدون بک‌تیک خام در رشته‌ها.
 */

export const TEXTBOOK_G9_1_4_THERE_EXAMPLES = [
  "Are there fifty books in your library?",
  "Is there any water in the jug?",
] as const;

export const TEXTBOOK_G9_1_4_DEMONSTRATIVE_EXAMPLES = [
  "This is a toy car.",
  "That money is in my pocket.",
  "These boys are my brothers.",
  "Those men play ping pong very well.",
] as const;

export const TEXTBOOK_G9_1_4_PLURAL_TABLE_ROWS: ReadonlyArray<readonly [string, string, string]> = [
  ["A book / A cat / A map", "books / cats / maps", "/s/"],
  ["A pen / A boy / A teacher", "pens / boys / teachers", "/z/"],
  ["A bus / A watch / A box", "buses / watches / boxes", "/iz/"],
  ["An apple / A dish", "apples / dishes", "—"],
] as const;

export type PluralSound = "/s/" | "/z/" | "/iz/";

export const PLURAL_PRONUNCIATION_MAP: Readonly<Record<string, PluralSound>> = {
  books: "/s/", cats: "/s/", maps: "/s/", desks: "/s/", cups: "/s/", hats: "/s/",
  pens: "/z/", boys: "/z/", teachers: "/z/", apples: "/z/", cars: "/z/", dogs: "/z/", bags: "/z/", radios: "/z/",
  buses: "/iz/", watches: "/iz/", boxes: "/iz/", dishes: "/iz/", classes: "/iz/", glasses: "/iz/",
};

const UNCOUNTABLE_RE =
  "(?:water|money|milk|rice|tea|coffee|bread|sugar|juice|honey|salt|soup|food|cheese|butter|meat|oil|air|snow|rain|sand|time|work|homework|news|information)";

const THERE_ARE_UNCOUNTABLE = new RegExp(
  "\\b(?:there\\s+(?:are|aren't|are\\s+not)|are\\s+there)\\s+(?:any\\s+|some\\s+|much\\s+|no\\s+|a\\s+lot\\s+of\\s+|lots\\s+of\\s+)?" + UNCOUNTABLE_RE + "\\b",
  "i",
);
const THESE_THOSE_UNCOUNTABLE = new RegExp("\\b(?:these|those)\\s+" + UNCOUNTABLE_RE + "\\b", "i");
const THERE_IS_UNCOUNTABLE = new RegExp(
  "\\b(?:there\\s+(?:is|isn't|is\\s+not|'s)|is\\s+there)\\s+(?:any\\s+|some\\s+|much\\s+|no\\s+|a\\s+lot\\s+of\\s+|lots\\s+of\\s+)?" + UNCOUNTABLE_RE + "\\b",
  "i",
);

function cleanEn(text: string): string {
  return text.trim().replace(/[\u2019\u0060]/g, "'");
}

export function detectThereAreWithUncountableError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return THERE_ARE_UNCOUNTABLE.test(s) || THESE_THOSE_UNCOUNTABLE.test(s);
}

export function detectWrongEsOrRadioesError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\b(?:radioes|boxs|watchs|bushs|dishs|buss|classs|glasss|quizs|matchs|benchs|branchs|brushs|potatos|tomatos)\b/i.test(s);
}

export function detectPluralAdjectiveError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\b(?:kinds|polites|talls|shorts|bigs|smalls|goods|bads|olds|news|happies|smarts|nices|heavies|colds|hots|youngs|fats|thins|cleans|dirties)\s+(?:boys?|girls?|men|women|students?|teachers?|books?|cars?|boxes?|pens?|apples?|cats?|dogs?|houses?|people|kids?|friends?|brothers?|sisters?|rooms?|bags?|tables?)\b/i.test(s);
}

export function detectWrongDemonstrativeNumberError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\b(?:this|that)\s+(?:boys|girls|men|women|children|books|pens|cars|boxes|buses|watches|dishes|apples|cats|maps|teachers|students|brothers|sisters|radios|tables|chairs)\b/i.test(s) ||
    /\b(?:these|those)\s+(?:boy|girl|man|woman|child|book|pen|car|box|bus|watch|dish|apple|cat|map|teacher|student|brother|sister|radio|table|chair|eraser|computer|water|money|milk|rice)\b(?!\s*(?:'s))/i.test(s)
  );
}

function hasAnyG914Error(s: string): boolean {
  return (
    detectThereAreWithUncountableError(s) ||
    detectWrongEsOrRadioesError(s) ||
    detectPluralAdjectiveError(s) ||
    detectWrongDemonstrativeNumberError(s)
  );
}

export interface G914TherePairAnalysis {
  hasUncountableThereIs: boolean;
  hasPluralThereAre: boolean;
  hasNoErrors: boolean;
}

export function analyzeG914TherePair(text: string): G914TherePairAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasUncountableThereIs: false, hasPluralThereAre: false, hasNoErrors: false };
  const hasUncountableThereIs = THERE_IS_UNCOUNTABLE.test(s);
  const hasPluralThereAre =
    /\b(?:there\s+(?:are|aren't|are\s+not)|are\s+there)\s+(?:[a-z0-9'-]+\s+){0,2}(?:[a-z]+s|men|women|children|people)\b/i.test(s);
  return { hasUncountableThereIs, hasPluralThereAre, hasNoErrors: !hasAnyG914Error(s) };
}

export interface G914PluralSoundsAnalysis {
  hasValidPlurals: boolean;
  hasPronunciationLabels: boolean;
  hasNoErrors: boolean;
}

export function analyzeG914PluralPronunciation(text: string): G914PluralSoundsAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasValidPlurals: false, hasPronunciationLabels: false, hasNoErrors: false };
  const words = s.toLowerCase().match(/[a-z]+/g) ?? [];
  const uniqueKnown = new Set(words.filter((w) => w in PLURAL_PRONUNCIATION_MAP));
  const labelMatches = new Set(
    (s.toLowerCase().match(/\/(?:s|z|iz|ɪz)\//g) ?? []).map((m) => (m === "/ɪz/" ? "/iz/" : m)),
  );
  return {
    hasValidPlurals: uniqueKnown.size >= 2,
    hasPronunciationLabels: labelMatches.size >= 2,
    hasNoErrors: !hasAnyG914Error(s),
  };
}
