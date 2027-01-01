/**
 * تحلیلگر خالص اعداد اصلی و ترتیبی مبحث `[g7-3-1]` (پایه هفتم، درس ۳، صفحات ۶۰ و ۶۱).
 * بدون وابستگی به React/DOM؛ پوشش ثابت‌های منبع و تشخیص دقیق ۴ کد خطا + تحلیلگر بازیابی ۲بخشی.
 */

export interface TextbookNumberExample {
  readonly en: string;
  readonly fa: string;
}

/** ۳ مثال عینی اعداد دورقمی صفحه ۶۱ جزوه (`src/data/grade-7/grammar.ts` خطوط ۳۶۳–۳۶۵) */
export const TEXTBOOK_TWO_DIGIT_EXAMPLES: readonly TextbookNumberExample[] = [
  { en: "21 = twenty-one", fa: "بیست و یک" },
  { en: "22 = twenty-two", fa: "بیست و دو" },
  { en: "23 = twenty-three", fa: "بیست و سه" },
];

const CARDINAL_WORDS =
  "one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety";
const TENS_WORDS = "twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety";
const UNIT_CARDINAL = "one|two|three|four|five|six|seven|eight|nine";
const UNIT_ORDINAL = "first|second|third|fourth|fifth|sixth|seventh|eighth|ninth";
const BASIC_ORDINAL =
  "first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth";

const ORDINAL_CONTEXT_NOUN =
  "day|date|month|student|students|book|boy|girl|page|lesson|class|floor|room|grade|place|prize|person|man|woman|car|house|street|year|week|time|row|seat|may|june|july|april|march|january|february|august|september|october|november|december|azar|bahman|mehr|aban";

const DATE_CONTEXT_RE =
  /\b(?:day|date|month|of\s+(?:january|february|march|april|may|june|july|august|september|october|november|december|farvardin|ordibehesht|khordad|tir|mordad|shahrivar|mehr|aban|azar|dey|bahman|esfand))\b/i;

/** تشخیص خطای `g7-3-1-cardinal-vs-ordinal`: کاربرد عدد اصلی در بافت رتبه یا تاریخ با the */
export function detectCardinalInOrdinalContextError(text: string): boolean {
  const re = new RegExp(
    `\\bthe\\s+(?:(?:${TENS_WORDS})-(?:${UNIT_CARDINAL})|(?:${CARDINAL_WORDS}))\\s+(?:${ORDINAL_CONTEXT_NOUN}|of)\\b`,
    "i",
  );
  return re.test(text);
}

/** تشخیص خطای `g7-3-1-and-in-two-digit`: افزودن and میان دهگان و یکان یا حذف خط‌تیره */
export function detectAndOrMissingHyphenTwoDigitError(text: string): boolean {
  const withAnd = new RegExp(
    `\\b(?:${TENS_WORDS})\\s+and\\s+(?:${UNIT_CARDINAL}|${UNIT_ORDINAL})\\b`,
    "i",
  );
  const missingHyphen = new RegExp(
    `\\b(?:${TENS_WORDS})\\s+(?:${UNIT_CARDINAL}|${UNIT_ORDINAL})\\b`,
    "i",
  );
  return withAnd.test(text) || missingHyphen.test(text);
}

/** تشخیص خطای `g7-3-1-regularized-ordinal`: ساختن شکل‌های قیاسی غلط یا ترتیبی‌کردن دهگان */
export function detectRegularizedOrdinalError(text: string): boolean {
  const irregularWrong =
    /\b(?:oneth|twoth|threeth|fiveth|fifthth|twelveth|nineth|eightth|one-th|two-th|three-th|five-th|twelve-th)\b/i;
  const compoundWrongUnit = new RegExp(
    `\\b(?:${TENS_WORDS})[-\\s](?:oneth|twoth|threeth|fiveth|one-th|two-th|three-th|five-th)\\b`,
    "i",
  );
  const ordinalTens =
    /\b(?:twentieth|thirtieth|fortieth|fiftieth|sixtieth|seventieth|eightieth|ninetieth)[-\s](?:one|two|three|four|five|six|seven|eight|nine|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth)\b/i;
  return irregularWrong.test(text) || compoundWrongUnit.test(text) || ordinalTens.test(text);
}

/** تشخیص خطای `g7-3-1-teen-ty-confusion`: املای غلط fourty یا ترکیب‌های نادرست -teen/-ty */
export function detectTeenTyConfusionError(text: string): boolean {
  return /\b(?:fourty|fourty-\w+|twenteen|thirteenty|fifeteen|fiveteen|four-ty|nine-ty|threeteen|twoty)\b/i.test(
    text,
  );
}

export interface CompoundOrdinalDateAnalysis {
  readonly hasLeadingThe: boolean;
  readonly hasValidCompoundOrdinal: boolean;
  readonly hasDateOrDayNoun: boolean;
  readonly hasAndOrMissingHyphen: boolean;
  readonly hasRegularizedOrdinal: boolean;
  readonly hasCardinalInstead: boolean;
  readonly hasTeenTyError: boolean;
}

/** تحلیلگر محور ۱ بازیابی: تاریخ یا روز جدید با عدد ترتیبی مرکب به حروف (مانند the thirty-first day) */
export function analyzeCompoundOrdinalDatePhrase(sentence: string): CompoundOrdinalDateAnalysis {
  const s = sentence.trim();
  const validCompoundRe = new RegExp(
    `\\b(?:twenty|thirty)-(?:${UNIT_ORDINAL})\\b`,
    "i",
  );
  const hasAndOrMissingHyphen = detectAndOrMissingHyphenTwoDigitError(s);
  const hasRegularizedOrdinal = detectRegularizedOrdinalError(s);
  const hasCardinalInstead = detectCardinalInOrdinalContextError(s);
  const hasTeenTyError = detectTeenTyConfusionError(s);
  const hasValidCompoundOrdinal =
    validCompoundRe.test(s) && !hasAndOrMissingHyphen && !hasRegularizedOrdinal && !hasTeenTyError;
  const hasLeadingThe = /\bthe\b/i.test(s);
  const hasDateOrDayNoun = DATE_CONTEXT_RE.test(s);

  return {
    hasLeadingThe,
    hasValidCompoundOrdinal,
    hasDateOrDayNoun,
    hasAndOrMissingHyphen,
    hasRegularizedOrdinal,
    hasCardinalInstead,
    hasTeenTyError,
  };
}

export interface RankOrdinalPhraseAnalysis {
  readonly hasLeadingThe: boolean;
  readonly hasValidBasicOrdinal: boolean;
  readonly hasNounAfterOrdinal: boolean;
  readonly hasRegularizedOrdinal: boolean;
  readonly hasCardinalInstead: boolean;
  readonly hasTeenTyError: boolean;
}

/** تحلیلگر محور ۲ بازیابی: عبارت رتبه با عدد ترتیبی پایه به حروف (مانند the fifth student) */
export function analyzeRankOrdinalPhrase(sentence: string): RankOrdinalPhraseAnalysis {
  const s = sentence.trim();
  const hasRegularizedOrdinal = detectRegularizedOrdinalError(s);
  const hasCardinalInstead = detectCardinalInOrdinalContextError(s);
  const hasTeenTyError = detectTeenTyConfusionError(s);
  const basicOrdRe = new RegExp(`\\b(?:${BASIC_ORDINAL})\\b`, "i");
  const nounAfterRe = new RegExp(`\\b(?:${BASIC_ORDINAL})\\s+([a-z]{2,})\\b`, "i");
  const hasValidBasicOrdinal =
    basicOrdRe.test(s) && !hasRegularizedOrdinal && !hasCardinalInstead && !hasTeenTyError;
  const hasLeadingThe = /\bthe\b/i.test(s);
  const hasNounAfterOrdinal = nounAfterRe.test(s);

  return {
    hasLeadingThe,
    hasValidBasicOrdinal,
    hasNounAfterOrdinal,
    hasRegularizedOrdinal,
    hasCardinalInstead,
    hasTeenTyError,
  };
}
