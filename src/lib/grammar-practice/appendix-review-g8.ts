/**
 * منطق دامنهٔ مبحث `[g8-0-1]` — ضمائم: اعداد، رنگ‌ها، روزها و ماه‌ها.
 * منطبق با صفحات ۹۵ تا ۹۷ جزوهٔ پایه هشتم (`src/data/grade-8/grammar.ts` خطوط ۲۲–۱۵۷).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G8_0_1_NUMBERS_CHECK = ["twenty", "thirty", "forty", "fifty", "ninety", "one hundred"] as const;
export const TEXTBOOK_G8_0_1_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const TEXTBOOK_G8_0_1_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;
export const TEXTBOOK_G8_0_1_COLORS = [
  "pink", "purple", "red", "green", "yellow", "blue", "orange", "brown",
  "black", "white", "grey", "silver", "cream", "beige", "gold",
] as const;
export const TEXTBOOK_G8_0_1_DIGRAPH_EXAMPLES = [
  "Teacher – chair", "Mechanic – technology", "When – who", "Tooth – weather", "Photo – elephant",
] as const;

const WEEKDAYS_LOWER = ["monday", "tuesday", "wednesday", "thursday", "friday"] as const;
const CAPITAL_WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;
const CAPITAL_WEEKEND_DAYS = ["Saturday", "Sunday"] as const;
const ALL_DAYS_RE = "(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday)";
const CAPITAL_DAYS_RE = "(?:Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)";
const LOWER_DAYS_OR_MONTHS_RE =
  /\b(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday|january|february|march|april|june|july|august|september|october|november|december)\b|\bin\s+may\b/;

export function detectWrongPrepositionForDaysError(text: string): boolean {
  const s = text.trim();
  if (!s) return false;
  return new RegExp(`\\b(?:in|at)\\s+${ALL_DAYS_RE}s?\\b|\\b(?:in|at)\\s+(?:the\\s+)?weekends?\\b`, "i").test(s);
}

export function detectLowercaseDayOrMonthError(text: string): boolean {
  const s = text.trim();
  if (!s) return false;
  return LOWER_DAYS_OR_MONTHS_RE.test(s);
}

export function detectWeekdayWeekendConfusionError(text: string): boolean {
  const s = text.trim();
  if (!s) return false;
  return (
    /\b(?:thursday|friday)\b.*\bweekends?\b|\bweekends?\b.*\b(?:thursday|friday)\b/i.test(s) ||
    /\b(?:saturday|sunday)\b.*\bweekdays?\b|\bweekdays?\b.*\b(?:saturday|sunday)\b/i.test(s) ||
    /^thursday\s+and\s+friday$/i.test(s)
  );
}

export function detectFortySpellingError(text: string): boolean {
  const s = text.trim();
  return s ? /\bfourty\b/i.test(s) : false;
}

export interface G801WeekdaySentenceAnalysis {
  hasOnPrepositionWithCapitalWeekday: boolean;
  avoidsPrepAndCaseErrors: boolean;
  hasCompleteWeeklyActivity: boolean;
}

export function analyzeG801WeekdaySentence(text: string): G801WeekdaySentenceAnalysis {
  const s = text.trim().replace(/[’`]/g, "'");
  if (!s) {
    return { hasOnPrepositionWithCapitalWeekday: false, avoidsPrepAndCaseErrors: false, hasCompleteWeeklyActivity: false };
  }
  const hasCapWeekday = CAPITAL_WEEKDAYS.some((d) => new RegExp(`\\b${d}s?\\b`).test(s));
  const hasOnWithCapWeekday = new RegExp(`\\bon\\s+${CAPITAL_DAYS_RE.replace("Sunday|", "").replace("|Saturday", "")}s?\\b`).test(s);
  const mentionsWeekendDay = CAPITAL_WEEKEND_DAYS.some((d) => new RegExp(`\\b${d}\\b`, "i").test(s));
  const hasOnPrepositionWithCapitalWeekday = hasOnWithCapWeekday && hasCapWeekday && !mentionsWeekendDay;
  const avoidsPrepAndCaseErrors =
    !detectWrongPrepositionForDaysError(s) &&
    !detectLowercaseDayOrMonthError(s) &&
    !detectFortySpellingError(s) &&
    !WEEKDAYS_LOWER.some((d) => new RegExp(`\\b${d}s?\\b`).test(s));
  const hasCompleteWeeklyActivity = s.split(/\s+/).length >= 4 && !detectWeekdayWeekendConfusionError(s);
  return { hasOnPrepositionWithCapitalWeekday, avoidsPrepAndCaseErrors, hasCompleteWeeklyActivity };
}

export interface G801WeekendSentenceAnalysis {
  hasCapitalSatSunOrWeekendsWithOn: boolean;
  avoidsIranianWeekendAndCaseErrors: boolean;
  hasCompleteWeekendPlan: boolean;
}

export function analyzeG801WeekendSentence(text: string): G801WeekendSentenceAnalysis {
  const s = text.trim().replace(/[’`]/g, "'");
  if (!s) {
    return { hasCapitalSatSunOrWeekendsWithOn: false, avoidsIranianWeekendAndCaseErrors: false, hasCompleteWeekendPlan: false };
  }
  const hasOnSatSun = /\bon\s+(?:Saturday|Sunday)s?\b/.test(s);
  const hasOnWeekend = /\bon\s+(?:the\s+)?weekends?\b/i.test(s);
  const mentionsThuFri = /\b(?:thursday|friday)\b/i.test(s);
  const hasCapitalSatSunOrWeekendsWithOn = (hasOnSatSun || hasOnWeekend) && !mentionsThuFri;
  const avoidsIranianWeekendAndCaseErrors =
    !detectWrongPrepositionForDaysError(s) &&
    !detectLowercaseDayOrMonthError(s) &&
    !detectWeekdayWeekendConfusionError(s) &&
    !mentionsThuFri;
  const hasCompleteWeekendPlan = s.split(/\s+/).length >= 4;
  return { hasCapitalSatSunOrWeekendsWithOn, avoidsIranianWeekendAndCaseErrors, hasCompleteWeekendPlan };
}
