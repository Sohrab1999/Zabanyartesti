/**
 * تحلیلگر خالص روزهای هفته، ماه‌ها و تطابق عدد با اسم مبحث `[g7-3-3]` (پایه هفتم، درس ۳، صفحات ۶۰ تا ۶۴).
 * بدون وابستگی به React/DOM؛ پوشش ثابت‌های منبع، تشخیص ۳ کد خطا و تحلیلگر بازیابی ۲محوری.
 */

export interface TextbookWhenExample { readonly en: string; readonly fa: string; }

export const TEXTBOOK_WHEN_EXAMPLES: readonly TextbookWhenExample[] = [
  {
    en: "When is your birthday?",
    fa: "تولد تو چه وقت است؟ — When (چه وقت، چه موقع) برای پرسش در مورد وقت یا زمانی که کاری انجام می‌شود به کار می‌رود.",
  },
  { en: "It's in Bahman.", fa: "در بهمن است." },
];

export const ENGLISH_DAYS: readonly string[] = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

export const ENGLISH_AND_PERSIAN_MONTHS: readonly string[] = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
  "Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar",
  "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand",
];

const DAYS_PAT = ENGLISH_DAYS.join("|");
const MONTHS_PAT = ENGLISH_AND_PERSIAN_MONTHS.join("|");
const LOWER_DAYS_PAT = ENGLISH_DAYS.map((d) => d.toLowerCase()).join("|");
const LOWER_MONTHS_NO_MAY = ENGLISH_AND_PERSIAN_MONTHS.filter((m) => m !== "May")
  .map((m) => m.toLowerCase())
  .join("|");

const PLURAL_NUMBERS =
  "two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|[2-9]|1\\d|20";
const SINGULAR_COUNTABLE =
  "boy|girl|book|student|teacher|day|month|week|pen|desk|chair|class|friend|apple|car|bag|pencil|notebook";
const PLURAL_COUNTABLE =
  "boys|girls|books|students|teachers|days|months|weeks|pens|desks|chairs|classes|friends|apples|cars|bags";

/** خطای ۱ (`g7-3-3-in-on-swap`): کاربرد in/at/of پیش از روز هفته یا on/at/of پیش از نام ماه */
export function detectInOnDayMonthSwapError(text: string): boolean {
  const wrongDayPrep = new RegExp(`\\b(?:in|at|of)\\s+(?:${DAYS_PAT})s?\\b`, "i");
  const wrongMonthPrep = new RegExp(`\\b(?:on|at)\\s+(?:${MONTHS_PAT})\\b`, "i");
  return wrongDayPrep.test(text) || wrongMonthPrep.test(text);
}

/** خطای ۲ (`g7-3-3-lowercase-day-month`): نوشتن نام روز هفته یا ماه (میلادی/شمسی) با حرف کوچک اول */
export function detectLowercaseDayOrMonthError(text: string): boolean {
  const lowerDay = new RegExp(`\\b(?:${LOWER_DAYS_PAT})s?\\b`);
  const lowerMonth = new RegExp(`\\b(?:${LOWER_MONTHS_NO_MAY})\\b`);
  const lowerMayAsMonth = /\b(?:in|on|of|is)\s+may\b/;
  return lowerDay.test(text) || lowerMonth.test(text) || lowerMayAsMonth.test(text);
}

/** خطای ۳ (`g7-3-3-singular-after-plural-number`): اسم مفرد پس از عدد ۲ به بالا یا اسم جمع پس از one */
export function detectSingularAfterPluralNumberError(text: string): boolean {
  const singularAfterPlural = new RegExp(`\\b(?:${PLURAL_NUMBERS})\\s+(?:${SINGULAR_COUNTABLE})\\b`, "i");
  const pluralAfterOne = new RegExp(`\\bone\\s+(?:${PLURAL_COUNTABLE})\\b`, "i");
  return singularAfterPlural.test(text) || pluralAfterOne.test(text);
}

export interface EnglishClassDayAnalysis {
  readonly hasOnBeforeDay: boolean;
  readonly hasCapitalizedDay: boolean;
  readonly hasInOnSwapError: boolean;
  readonly hasLowercaseDayError: boolean;
  readonly hasCompleteClause: boolean;
}

/** تحلیلگر محور ۱ بازیابی: پاسخ دربارهٔ روز کلاس انگلیسی با on + Day و بزرگ‌نویسی */
export function analyzeEnglishClassDaySentence(sentence: string): EnglishClassDayAnalysis {
  const s = sentence.trim();
  const hasInOnSwapError = detectInOnDayMonthSwapError(s);
  const lowerDayRe = new RegExp(`\\b(?:${LOWER_DAYS_PAT})s?\\b`);
  const hasLowercaseDayError = lowerDayRe.test(s);
  const onDayRe = new RegExp(`\\bon\\s+(?:${DAYS_PAT})s?\\b`, "i");
  const capDayRe = new RegExp(`\\b(?:${DAYS_PAT})s?\\b`);
  const words = s ? s.split(/\s+/).length : 0;
  const hasVerb = /\b(?:is|am|are|have|has|go|study|starts|begins|learn)\b|[a-z]+'(?:s|re|ve|m)\b/i.test(s);
  return {
    hasOnBeforeDay: onDayRe.test(s) && !hasInOnSwapError,
    hasCapitalizedDay: capDayRe.test(s) && !hasLowercaseDayError,
    hasInOnSwapError,
    hasLowercaseDayError,
    hasCompleteClause: words >= 3 && hasVerb,
  };
}

export interface BirthdayMonthAnalysis {
  readonly hasInBeforeMonth: boolean;
  readonly hasCapitalizedMonth: boolean;
  readonly hasInOnSwapError: boolean;
  readonly hasLowercaseMonthError: boolean;
  readonly hasCompleteClause: boolean;
}

/** تحلیلگر محور ۲ بازیابی: پاسخ دربارهٔ ماه تولد با in + Month (میلادی یا شمسی) و بزرگ‌نویسی */
export function analyzeBirthdayMonthSentence(sentence: string): BirthdayMonthAnalysis {
  const s = sentence.trim();
  const hasInOnSwapError = detectInOnDayMonthSwapError(s);
  const lowerMonthRe = new RegExp(`\\b(?:${LOWER_MONTHS_NO_MAY})\\b`);
  const hasLowercaseMonthError = lowerMonthRe.test(s) || /\b(?:in|on|of|is)\s+may\b/.test(s);
  const inMonthRe = new RegExp(`\\bin\\s+(?:${MONTHS_PAT})\\b`, "i");
  const capMonthRe = new RegExp(`\\b(?:${MONTHS_PAT})\\b`);
  const words = s ? s.split(/\s+/).length : 0;
  const hasVerb = /\b(?:is|am|are|was|have|has)\b|[a-z]+'(?:s|re|m)\b/i.test(s);
  return {
    hasInBeforeMonth: inMonthRe.test(s) && !hasInOnSwapError,
    hasCapitalizedMonth: capMonthRe.test(s) && !hasLowercaseMonthError,
    hasInOnSwapError,
    hasLowercaseMonthError,
    hasCompleteClause: words >= 3 && hasVerb,
  };
}
