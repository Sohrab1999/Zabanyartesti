/**
 * منطق دامنهٔ مبحث `[g7-7-2]` — شماره تلفن و آدرس (`Phone Numbers & Addresses`).
 * منطبق با صفحه ۹۶ جزوهٔ پایه هفتم (`src/data/grade-7/grammar.ts` خطوط ۷۶۸–۸۰۲).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G7_7_2_PHONE_EXAMPLES = [
  { digits: "433-7851", reading: "four – three – three – seven – eight – five – one" },
  { digits: "6503-86074", reading: "six – five – O – three – eight – six – O – seven – four" },
] as const;

export const TEXTBOOK_G7_7_2_ADDRESS_EXAMPLE = "15 Shahid Hakim Street, Manzarieh." as const;

export const PHONE_SINGLE_DIGIT_WORDS = [
  "o",
  "oh",
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
] as const;

const SINGLE_DIGIT_SET = new Set<string>(PHONE_SINGLE_DIGIT_WORDS);

const RE_MULTI_DIGIT_PHONE =
  /\b(?:ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|double\s+zero)\b/i;

const RE_STREET_BEFORE_NAME =
  /\bstreet\s+(?!manzarieh\b)(?:[a-z]{2,})/i;

export function detectMultiDigitPhoneReadingError(text: string): boolean {
  const normalized = text.trim().toLowerCase().replace(/-/g, " ");
  if (!normalized) return false;
  return RE_MULTI_DIGIT_PHONE.test(normalized);
}

export function detectStreetBeforeNameError(text: string): boolean {
  const normalized = text.trim();
  if (!normalized) return false;
  // Detect "Street <Name>" when Street is NOT preceded by a street name (e.g., "15 Street Hakim" or "Street Shahid Hakim 15")
  const tokens = normalized.replace(/,/g, " , ").replace(/\s+/g, " ").trim().split(" ");
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].toLowerCase() === "street") {
      const prev = tokens[i - 1] ?? "";
      const next = tokens[i + 1] ?? "";
      if (next && next !== "," && !/^\d+$/.test(next)) {
        const prevIsEmptyOrNumberOrComma = !prev || /^\d+$/.test(prev) || prev === ",";
        if (prevIsEmptyOrNumberOrComma && RE_STREET_BEFORE_NAME.test(tokens.slice(i, i + 3).join(" "))) {
          return true;
        }
      }
    }
  }
  return false;
}

export function detectPersianAddressOrderError(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  const startsWithNumber = /^\d+\b/.test(trimmed);
  const endsWithNumber = /(?:,\s*|\s+)\d+\.?$/.test(trimmed);
  const cityThenNumber = /^[a-zA-Z\s]+,\s*\d+\s+[a-zA-Z\s]+street\b/i.test(trimmed);
  const commaBeforeNumber = /^[^,]+,\s*\d+\b/.test(trimmed);
  return endsWithNumber || cityThenNumber || commaBeforeNumber || (!startsWithNumber && /\bstreet\b/i.test(trimmed) && !detectStreetBeforeNameError(trimmed));
}

export interface EnglishAddressAnalysis {
  startsWithHouseNumber: boolean;
  hasStreetAfterName: boolean;
  hasDistrictOrCityAfterStreet: boolean;
}

export function analyzeEnglishAddressSentence(text: string): EnglishAddressAnalysis {
  const trimmed = text.trim();
  if (!trimmed) {
    return { startsWithHouseNumber: false, hasStreetAfterName: false, hasDistrictOrCityAfterStreet: false };
  }
  const persianOrder = detectPersianAddressOrderError(trimmed);
  const streetBefore = detectStreetBeforeNameError(trimmed);
  const startsWithHouseNumber = /^\d+\s+[a-zA-Z]/.test(trimmed) && !persianOrder;
  const streetMatch = trimmed.match(/^\d+\s+([a-zA-Z][a-zA-Z\s.'-]{1,40}?)\s+Street\b(.*)$/i);
  const hasStreetAfterName = Boolean(streetMatch) && !streetBefore;
  const tail = streetMatch?.[2]?.replace(/^[\s,]+/, "").replace(/[.!?]+$/, "").trim() ?? "";
  const hasDistrictOrCityAfterStreet =
    Boolean(streetMatch) &&
    !persianOrder &&
    /^[a-zA-Z][a-zA-Z\s'-]{1,40}$/.test(tail) &&
    !/^\d+$/.test(tail);

  return { startsWithHouseNumber, hasStreetAfterName, hasDistrictOrCityAfterStreet };
}

export interface SevenDigitPhoneAnalysis {
  onlySingleDigitWords: boolean;
  hasSevenDigits: boolean;
  hasZeroReadAsO: boolean;
  usedZeroWordInsteadOfO: boolean;
}

export function analyzeSevenDigitPhoneReading(text: string): SevenDigitPhoneAnalysis {
  const trimmed = text.trim();
  if (!trimmed) {
    return { onlySingleDigitWords: false, hasSevenDigits: false, hasZeroReadAsO: false, usedZeroWordInsteadOfO: false };
  }
  const hasMultiDigit = detectMultiDigitPhoneReadingError(trimmed);
  const tokens = trimmed
    .toLowerCase()
    .replace(/[–—\-,./]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const validSingleDigits = tokens.length > 0 && tokens.every((t) => SINGLE_DIGIT_SET.has(t));
  const onlySingleDigitWords = validSingleDigits && !hasMultiDigit;
  const hasSevenDigits = onlySingleDigitWords && tokens.length === 7;
  const hasO = tokens.some((t) => t === "o" || t === "oh");
  const hasZeroWord = tokens.some((t) => t === "zero");
  const hasZeroReadAsO = hasO || hasZeroWord;
  const usedZeroWordInsteadOfO = !hasO && hasZeroWord;

  return { onlySingleDigitWords, hasSevenDigits, hasZeroReadAsO, usedZeroWordInsteadOfO };
}
