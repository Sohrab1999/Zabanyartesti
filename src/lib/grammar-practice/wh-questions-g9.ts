/**
 * منطق دامنهٔ مبحث [g9-4-1] — سؤال پرسیدن با کلمات پرسشی (Wh Questions).
 * منطبق با درس ۴ کتاب پایه نهم (src/data/grade-9/grammar.ts خطوط ۵۰۶ تا ۵۵۸).
 * نکته: در مرحله ۴ متن منبع به اشتباه «دسته دوم» نوشته شده؛ در اینجا قاعدهٔ صحیح (دسته اول اسم‌گیر) پیاده شده است.
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM و بدون بک‌تیک خام در رشته‌ها.
 */

export const TEXTBOOK_G9_4_1_GROUP1_ROWS: ReadonlyArray<readonly [string, string, string, string]> = [
  ["How many", "چند تا", "صفت مقدار", "two - many - some"],
  ["How much", "چه مقدار", "صفت مقدار", "much - a little"],
  ["Whose", "مال چه کسی", "صفت ملکی 's", "my - his - Ali's"],
  ["Which", "کدام", "صفت", "little - thin - clever"],
] as const;

export const TEXTBOOK_G9_4_1_GROUP2_ROWS: ReadonlyArray<readonly [string, string, string, string]> = [
  ["what", "چه چیز، چه کار", "شغل، شیء", "a book - a doctor"],
  ["What color", "چه رنگی", "رنگ", "green - blue - white"],
  ["What time", "چه ساعت", "ساعت", "at 5 o'clock - at 10"],
  ["What day", "چه روزی", "روز هفته", "Monday - Saturday"],
  ["How", "چگونه، چطور", "قید حالت", "slowly - hard - rapidly"],
  ["When", "کی، چه وقت", "قید زمان", "every day - yesterday"],
  ["Where", "کجا", "قید مکان", "at home - in the park"],
  ["Who", "چه کسی", "شخص", "Ali - Mr. Irani"],
  ["How old", "چند ساله", "سن", "six years old"],
] as const;

export const TEXTBOOK_G9_4_1_EXAMPLES = [
  "There is a book on the table. → What is there on the table?",
  "They saw him yesterday. → When did they see him?",
  "My father is at home. → Where is he?",
  "He is Mr Irani. → Who is he?",
] as const;

const AUX_RE = "(?:do|does|did|is|are|was|were|can|will|have|has)";
const SPLIT_GROUP1_RE = new RegExp("\\b(?:how\\s+many|how\\s+much|whose|which)\\s+" + AUX_RE + "\\b", "i");
const KEEP_ANSWER_RE =
  /\b(?:when\b[^?]*\b(?:yesterday|tomorrow|every\s+day|on\s+fridays|monday|saturday|at\s+\d)|where\b[^?]*\b(?:at\s+home|in\s+the\s+park|on\s+the\s+table)|what\s+time\b[^?]*\bat\s+\d|how\s+old\b[^?]*\byears\s+old\b|who\b[^?]*\bmr\.?\s*irani\b)/i;
const PAST_AFTER_DID_RE =
  /\bdid\s+(?:he|she|it|i|you|we|they|ali|mina|reza|sara)\s+(?:saw|went|bought|ate|wrote|spoke|came|took|drank|won|did|had|played|watched|visited|cleaned|studied)\b/i;
const WRONG_WH_RE =
  /\b(?:how\s+many\s+(?:milk|water|bread|sugar|tea|coffee|money|time|rice)|how\s+much\s+(?:books|sisters|apples|pens|cars|boys|girls|friends|cats|dogs)|where\s+(?:do|does|did|is|are|was|were)\b[^?]*\byesterday\b)/i;

const GROUP1_PATTERN_RE = new RegExp(
  "\\b(?:how\\s+many|how\\s+much|whose|which)\\s+(?!do\\b|does\\b|did\\b|is\\b|are\\b|was\\b|were\\b)[a-z]+\\s+" +
    AUX_RE +
    "\\b",
  "i",
);
const GROUP1_START_RE = /^\s*(?:how\s+many|how\s+much|whose|which)\b/i;
const GROUP2_PATTERN_RE = new RegExp(
  "\\b(?:what\\s+color|what\\s+time|what\\s+day|how\\s+old|what|when|where|who|how)\\s+" + AUX_RE + "\\b",
  "i",
);

function cleanEn(text: string): string {
  return text.trim().replace(/[\u2019\u0060]/g, "'");
}

export function detectSplittingNounFromGroup1WhError(text: string): boolean {
  const s = cleanEn(text);
  return s ? SPLIT_GROUP1_RE.test(s) : false;
}

export function detectKeepingAnswerWordInQuestionError(text: string): boolean {
  const s = cleanEn(text);
  return s ? KEEP_ANSWER_RE.test(s) : false;
}

export function detectKeepingPastVerbAfterDidError(text: string): boolean {
  const s = cleanEn(text);
  return s ? PAST_AFTER_DID_RE.test(s) : false;
}

export function detectWrongWhChoiceError(text: string): boolean {
  const s = cleanEn(text);
  return s ? WRONG_WH_RE.test(s) : false;
}

function hasAnyG941Error(s: string): boolean {
  return (
    detectSplittingNounFromGroup1WhError(s) ||
    detectKeepingAnswerWordInQuestionError(s) ||
    detectKeepingPastVerbAfterDidError(s) ||
    detectWrongWhChoiceError(s)
  );
}

export interface G941Group1Analysis {
  hasGroup1WhWithNoun: boolean;
  hasAuxiliaryInversion: boolean;
  hasNoErrors: boolean;
}

export function analyzeG941Group1Question(text: string): G941Group1Analysis {
  const s = cleanEn(text);
  if (!s) return { hasGroup1WhWithNoun: false, hasAuxiliaryInversion: false, hasNoErrors: false };
  const hasGroup1WhWithNoun = /\b(?:how\s+many|how\s+much|whose|which)\s+(?!do\b|does\b|did\b|is\b|are\b|was\b|were\b)[a-z]+\b/i.test(s);
  return {
    hasGroup1WhWithNoun,
    hasAuxiliaryInversion: GROUP1_PATTERN_RE.test(s),
    hasNoErrors: !hasAnyG941Error(s),
  };
}

export interface G941Group2Analysis {
  hasGroup2Wh: boolean;
  hasAuxiliaryInversion: boolean;
  hasNoErrors: boolean;
}

export function analyzeG941Group2Question(text: string): G941Group2Analysis {
  const s = cleanEn(text);
  if (!s) return { hasGroup2Wh: false, hasAuxiliaryInversion: false, hasNoErrors: false };
  const notGroup1 = !GROUP1_START_RE.test(s);
  const hasGroup2Wh =
    notGroup1 && /\b(?:what\s+color|what\s+time|what\s+day|how\s+old|what|when|where|who|how)\b/i.test(s);
  return {
    hasGroup2Wh,
    hasAuxiliaryInversion: notGroup1 && GROUP2_PATTERN_RE.test(s),
    hasNoErrors: !hasAnyG941Error(s),
  };
}
