/**
 * منطق دامنهٔ مبحث [g9-2-2] — بیان مالکیت انسان و اشیاء (Possession: 's and of).
 * منطبق با درس ۲ کتاب پایه نهم (src/data/grade-9/grammar.ts خطوط ۳۶۱ تا ۳۹۸).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM و بدون بک‌تیک خام در رشته‌ها.
 */

export const TEXTBOOK_G9_2_2_GENITIVE_ROWS: ReadonlyArray<readonly [string, string]> = [
  ["Dog's collar (dog+'s)", "قلاده سگ"],
  ["Sister's backpack (sister+'s)", "کوله‌پشتی خواهر"],
  ["Car's engine (car+'s)", "موتور ماشین"],
] as const;

export const TEXTBOOK_G9_2_2_OF_EXAMPLES = [
  "What is the name of that street?",
  "I'm on the roof of the house.",
  "The door of the class",
  "The legs of the table",
] as const;

export const TEXTBOOK_G9_2_2_PLURAL_EXAMPLES = [
  "Dogs' collars",
  "Sisters' backpacks",
  "Cars' engines",
] as const;

const HUMAN_ANIMAL_NOUNS =
  "(?:ali|mina|reza|sara|amir|john|mary|tom|sara|charles|sister|brother|mother|father|teacher|student|doctor|boy|girl|man|woman|child|friend|dog|cat|bird|horse)";
const PLURAL_REGULAR_NOUNS =
  "(?:dogs|cats|sisters|brothers|teachers|students|boys|girls|friends|parents|doctors|birds)";
const INANIMATE_OBJECTS =
  "(?:table|class|classroom|house|room|street|door|roof|windo[w]|wall|chair|desk|bed|box|book|page|leg|legs)";

const USING_S_FOR_OBJECT_RE = new RegExp(
  "\\b" + INANIMATE_OBJECTS + "'s\\s+(?:leg|legs|door|roof|windo[w]|windo[w]s|name|wall|walls|color|cover|top|side|back|key)\\b",
  "i",
);
const USING_OF_FOR_PERSON_RE = new RegExp(
  "\\bof\\s+(?:my\\s+|the\\s+|his\\s+|her\\s+|our\\s+|their\\s+|that\\s+|this\\s+)?" + HUMAN_ANIMAL_NOUNS + "(?:s)?\\b",
  "i",
);
const DOUBLE_S_PLURAL_RE = new RegExp("\\b" + PLURAL_REGULAR_NOUNS + "'s\\b", "i");
const REVERSED_ORDER_RE =
  /\b(?:collar's\s+dog|backpack's\s+sister|book's\s+ali|name's\s+street|the\s+table\s+of\s+the\s+legs|the\s+house\s+of\s+the\s+roof|the\s+class\s+of\s+the\s+door)\b/i;

function cleanEn(text: string): string {
  return text.trim().replace(/[\u2019\u0060]/g, "'");
}

export function detectUsingSForInanimateObjectError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return USING_S_FOR_OBJECT_RE.test(s);
}

export function detectUsingOfForPeopleError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return USING_OF_FOR_PERSON_RE.test(s);
}

export function detectDoubleSOnPluralNounError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return DOUBLE_S_PLURAL_RE.test(s);
}

export function detectReversedOrderInOfOrSError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return REVERSED_ORDER_RE.test(s);
}

function hasAnyG922Error(s: string): boolean {
  return (
    detectUsingSForInanimateObjectError(s) ||
    detectUsingOfForPeopleError(s) ||
    detectDoubleSOnPluralNounError(s) ||
    detectReversedOrderInOfOrSError(s)
  );
}

export interface G922GenitiveAnalysis {
  hasSingularGenitive: boolean;
  hasPluralApostrophe: boolean;
  hasNoErrors: boolean;
}

export function analyzeG922GenitivePair(text: string): G922GenitiveAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasSingularGenitive: false, hasPluralApostrophe: false, hasNoErrors: false };
  const hasSingularGenitive = /\b[a-z]+(?<!s)'s\s+[a-z]+\b/i.test(s) || /\bcharles'(?:s)?\s+[a-z]+\b/i.test(s);
  const hasPluralApostrophe = new RegExp("\\b" + PLURAL_REGULAR_NOUNS + "'\\s+[a-z]+\\b", "i").test(s);
  return {
    hasSingularGenitive,
    hasPluralApostrophe,
    hasNoErrors: !hasAnyG922Error(s),
  };
}

export interface G922OfPhraseAnalysis {
  hasValidOfPhrase: boolean;
  hasProperNounOrder: boolean;
  hasNoErrors: boolean;
}

export function analyzeG922OfPhrase(text: string): G922OfPhraseAnalysis {
  const s = cleanEn(text);
  if (!s) return { hasValidOfPhrase: false, hasProperNounOrder: false, hasNoErrors: false };
  const hasValidOfPhrase = new RegExp(
    "\\bthe\\s+[a-z]+\\s+of\\s+(?:the|that|this)\\s+" + INANIMATE_OBJECTS + "\\b",
    "i",
  ).test(s);
  const hasProperNounOrder = !detectReversedOrderInOfOrSError(s) && !detectUsingOfForPeopleError(s);
  return {
    hasValidOfPhrase,
    hasProperNounOrder,
    hasNoErrors: !hasAnyG922Error(s),
  };
}
