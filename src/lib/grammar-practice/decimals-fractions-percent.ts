/**
 * تحلیلگر خالص اعشار، کسر و درصد مبحث `[g7-3-2]` (پایه هفتم، درس ۳، صفحات ۶۱ و ۶۲).
 * بدون وابستگی به React/DOM؛ پوشش ثابت‌های منبع، تشخیص ۳ کد خطا و تحلیلگر بازیابی ۳محوری.
 */

export interface TextbookDecimalExample { readonly en: string; readonly fa: string; }

export const TEXTBOOK_DECIMAL_EXAMPLE: TextbookDecimalExample = {
  en: "0.05 = naught point zero five / point oh five",
  fa: "صفر ممیز صفر پنج — صفر قبل از اعشار با naught و صفر بعد از اعشار با zero یا oh خوانده می‌شود.",
};

export const TEXTBOOK_FRACTION_ROWS: readonly (readonly [string, string])[] = [
  ["1/3", "one third"], ["3/4", "three fourth"], ["5/6", "five sixth"], ["1/2", "one half"],
];

export const TEXTBOOK_PERCENT_ROWS: readonly (readonly [string, string])[] = [
  ["5%", "five percent"], ["25%", "twenty-five percent"],
  ["36.25%", "thirty-six point two five percent"],
  ["100%", "one hundred percent"], ["400%", "four hundred percent"],
];

const SINGLE_DIGIT = "zero|oh|naught|one|two|three|four|five|six|seven|eight|nine";
const MULTI_DIGIT_WORD =
  "ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred";
const TENS = "twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety";
const UNITS = "one|two|three|four|five|six|seven|eight|nine";
const NUMBER_WORD = `(?:(?:${TENS})-(?:${UNITS})|one\\s+hundred|two\\s+hundred|three\\s+hundred|four\\s+hundred|five\\s+hundred|${MULTI_DIGIT_WORD}|${SINGLE_DIGIT})`;
const DENOMINATOR_ORDINAL =
  "half|halves|third|thirds|fourth|fourths|quarter|quarters|fifth|fifths|sixth|sixths|seventh|sevenths|eighth|eighths|ninth|ninths|tenth|tenths";

/** خطای ۱ (`g7-3-2-decimal-as-whole-number`): خواندن رقم‌های بعد از point به‌صورت عدد چندرقمی یا کاربرد comma/dot */
export function detectDecimalWholeNumberError(text: string): boolean {
  const afterPointMulti = new RegExp(`\\bpoint\\s+(?:(?:${SINGLE_DIGIT})\\s+)*(?:${MULTI_DIGIT_WORD})(?:-(?:${UNITS}))?\\b`, "i");
  const wrongSeparator = new RegExp(`\\b(?:${NUMBER_WORD})\\s+(?:comma|dot)\\s+(?:${SINGLE_DIGIT}|${MULTI_DIGIT_WORD})\\b`, "i");
  return afterPointMulti.test(text) || wrongSeparator.test(text);
}

/** خطای ۲ (`g7-3-2-fraction-both-cardinal`): خواندن صورت و مخرج هر دو به‌صورت اصلی یا گفتن one second برای 1/2 */
export function detectFractionBothCardinalError(text: string): boolean {
  const bothCardinal = new RegExp(`\\b(?:${UNITS})\\s+(?:two|three|four|five|six|seven|eight|nine|ten)\\b(?!\\s+(?:point|percent|hundred|${DENOMINATOR_ORDINAL}))`, "i");
  const oneSecondOrReg = /\b(?:one\s+second|one\s+twoth|one\s+threeth|three\s+fourth-th|five\s+six-th)\b/i;
  return bothCardinal.test(text) || oneSecondOrReg.test(text);
}

/** خطای ۳ (`g7-3-2-percent-before-number`): آوردن percent پیش از عدد یا جمع بستن percents */
export function detectPercentBeforeNumberError(text: string): boolean {
  const beforeNum = new RegExp(`\\bpercents?\\s+(?:${NUMBER_WORD}|\\d+)\\b`, "i");
  return beforeNum.test(text) || /\bpercents\b/i.test(text);
}

export interface DecimalReadingAnalysis {
  readonly hasPointKeyword: boolean;
  readonly hasIntegerOrLeadingPoint: boolean;
  readonly hasDigitByDigitAfterPoint: boolean;
  readonly hasWholeNumberError: boolean;
}

/** تحلیلگر محور ۱ بازیابی: خوانش عدد اعشاری (مانند one point zero eight) */
export function analyzeDecimalReading(sentence: string): DecimalReadingAnalysis {
  const s = sentence.trim();
  const hasPointKeyword = /\bpoint\b/i.test(s);
  const hasWholeNumberError = detectDecimalWholeNumberError(s);
  const intBeforePointRe = new RegExp(`\\b(?:${NUMBER_WORD})\\s+point\\b`, "i");
  const leadingPointRe = new RegExp(`(?:^|\\b(?:is|equals)\\s+)point\\s+(?:${SINGLE_DIGIT})\\b`, "i");
  const digitAfterPointRe = new RegExp(`\\bpoint\\s+(?:${SINGLE_DIGIT})(?:\\s+(?:${SINGLE_DIGIT}))*(?=\\s*(?:$|\\.|,|percent|of|is|and))`, "i");
  return {
    hasPointKeyword,
    hasIntegerOrLeadingPoint: intBeforePointRe.test(s) || leadingPointRe.test(s),
    hasDigitByDigitAfterPoint: hasPointKeyword && digitAfterPointRe.test(s) && !hasWholeNumberError,
    hasWholeNumberError,
  };
}

export interface FractionReadingAnalysis {
  readonly hasValidNumeratorAndDenominator: boolean;
  readonly hasBothCardinalError: boolean;
  readonly hasOneSecondError: boolean;
  readonly isHalfExceptionUsed: boolean;
}

/** تحلیلگر محور ۲ بازیابی: خوانش کسر با پذیرش دوگانه (three fourth / three fourths / three quarters و one half) */
export function analyzeFractionReading(sentence: string): FractionReadingAnalysis {
  const s = sentence.trim();
  const hasOneSecondError = /\bone\s+second\b/i.test(s);
  const hasBothCardinalError = detectFractionBothCardinalError(s);
  const validFractionRe = new RegExp(`\\b(?:${UNITS})\\s+(?:${DENOMINATOR_ORDINAL})\\b`, "i");
  return {
    hasValidNumeratorAndDenominator: validFractionRe.test(s) && !hasOneSecondError && !hasBothCardinalError,
    hasBothCardinalError,
    hasOneSecondError,
    isHalfExceptionUsed: /\bone\s+half\b/i.test(s),
  };
}

export interface PercentReadingAnalysis {
  readonly hasPercentKeyword: boolean;
  readonly hasNumberBeforePercent: boolean;
  readonly hasPercentBeforeNumberError: boolean;
  readonly hasWholeNumberDecimalError: boolean;
}

/** تحلیلگر محور ۳ بازیابی: خوانش درصد (عدد صحیح یا اعشاری + percent در پایان) */
export function analyzePercentReading(sentence: string): PercentReadingAnalysis {
  const s = sentence.trim();
  const hasPercentKeyword = /\bpercent\b/i.test(s);
  const hasPercentBeforeNumberError = detectPercentBeforeNumberError(s);
  const hasWholeNumberDecimalError = detectDecimalWholeNumberError(s);
  const numBeforePercentRe = new RegExp(
    `\\b(?:${NUMBER_WORD})(?:\\s+point\\s+(?:${SINGLE_DIGIT})(?:\\s+(?:${SINGLE_DIGIT}))*)?\\s+percent\\b`,
    "i",
  );
  return {
    hasPercentKeyword,
    hasNumberBeforePercent: numBeforePercentRe.test(s) && !hasPercentBeforeNumberError && !hasWholeNumberDecimalError,
    hasPercentBeforeNumberError,
    hasWholeNumberDecimalError,
  };
}
