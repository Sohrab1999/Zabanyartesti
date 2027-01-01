/**
 * تحلیلگر خالص مبحث `[g7-2-2]` — کلمه پرسشی `Who` و فعل کمکی `Can` (پایه هفتم، درس ۲، صفحه ۵۴).
 * ۱۰۰٪ آفلاین و TypeScript خالص؛ بدون وابستگی به React یا DOM.
 */

export interface TextbookWhoCanExample {
  readonly en: string;
  readonly fa: string;
}

/** ۲ مثال عینی صفحه ۵۴ جزوه (`src/data/grade-7/grammar.ts` خطوط ۲۹۹–۳۰۰) */
export const TEXTBOOK_WHO_CAN_EXAMPLES: readonly TextbookWhoCanExample[] = [
  {
    en: "Hani is a doctor. → Who is a doctor?",
    fa: "هانی پزشک است. → چه کسی پزشک است؟",
  },
  {
    en: "Saro can play football.",
    fa: "سارو می‌تواند فوتبال بازی کند.",
  },
];

const PERSON_NOUN_PAT =
  "(?:doctor|teacher|english\\s+teacher|classmate|new\\s+classmate|boy|girl|friend|student|man|woman|brother|sister|father|mother)";

const WHO_VS_WHAT_PERSON_RE = new RegExp(
  `\\bwhat\\s+(?:(?:is|are)\\s+(?:a\\s+|an\\s+|my\\s+|your\\s+|our\\s+|his\\s+|her\\s+|that\\s+|this\\s+)?${PERSON_NOUN_PAT}|can\\s+(?:speak|play|swim|draw|ride|sing|cook|drive|read|write|run|help))\\b`,
  "i",
);

const SUBJECT_AFTER_WHO_RE =
  /\bwho\s+(?:(?:mr|mrs|miss|ms)\.?\s+[a-z]+|(?:i|you|he|she|it|we|they|hani|saro|reza|ali|mina|sara|erfan|karimi|lotfi|ahmadi)|(?:my|your|our|his|her)\s+(?:friend|teacher|brother|sister|father|mother|classmate))\s+(?:is|are|am|can)\b/i;

const KEPT_NAME_AFTER_WHO_IS_RE = new RegExp(
  `\\bwho\\s+is\\s+(?:(?:mr|mrs|miss|ms)\\.?\\s+[a-z]+|hani|saro|reza|ali|mina|sara|erfan)\\s+(?:a\\s+|an\\s+|my\\s+|our\\s+|your\\s+)?${PERSON_NOUN_PAT}\\b`,
  "i",
);

const INFLECTED_AFTER_CAN_RE =
  /\bcan\s+(?:to\s+[a-z]+|(?!sing\b|bring\b|ring\b)[a-z]{4,}ing\b|(?:plays|swims|speaks|rides|draws|writes|reads|runs|cooks|helps|sings|drives|walks|eats|drinks|sleeps|studies|watches|goes|does|has|makes|takes|comes|sees|knows|likes|wants|needs|opens|closes|uses|works|lives|loves|listens|looks|talks|teaches|learns)\b|(?:played|swam|spoke|rode|drew|wrote|ran|cooked|helped|sang|drove)\b|(?:is|are|am|does)\b)/i;

const BASE_VERB_AFTER_CAN_RE =
  /\bcan\s+(?:play|swim|speak|ride|draw|write|read|run|cook|help|sing|drive|walk|eat|drink|study|watch|go|make|take|come|see|use|work|listen|talk|teach|learn|dance|paint|jump|fly|climb|open|close|fix|clean|spell|count)\b/i;

const VALID_STATEMENT_SUBJECT_RE =
  /^(?:i|you|he|she|we|they|(?:mr|mrs|miss|ms)\.?\s+[a-z]+|my\s+[a-z]+|our\s+[a-z]+|your\s+[a-z]+|his\s+[a-z]+|her\s+[a-z]+|this\s+[a-z]+|that\s+[a-z]+|these\s+[a-z]+|those\s+[a-z]+|[a-z]{2,})\s+can\b/i;

function splitClauses(text: string): string[] {
  return text
    .replace(/\b(Mr|Mrs|Ms)\./gi, "$1")
    .split(/[.?!;\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function countEnglishWords(text: string): number {
  return (text.match(/[a-z]+(?:'[a-z]+)?/gi) ?? []).length;
}

/** تشخیص استفاده از What به‌جای Who هنگام پرسش دربارهٔ شخص (`g7-2-2-who-vs-what`) */
export function detectWhoVsWhatPersonError(text: string): boolean {
  return splitClauses(text).some((clause) => WHO_VS_WHAT_PERSON_RE.test(clause));
}

/** تشخیص حذف نکردن فاعل در سؤال با Who (`g7-2-2-who-keeps-subject`) */
export function detectWhoKeepsSubjectError(text: string): boolean {
  return splitClauses(text).some(
    (clause) => SUBJECT_AFTER_WHO_RE.test(clause) || KEPT_NAME_AFTER_WHO_IS_RE.test(clause),
  );
}

/** تشخیص صرف‌شدن فعل پس از can با -s / -ing / to / گذشته (`g7-2-2-verb-inflected-after-can`) */
export function detectInflectedVerbAfterCan(text: string): boolean {
  return splitClauses(text).some((clause) => INFLECTED_AFTER_CAN_RE.test(clause));
}

export interface WhoAbilityQuestionAnalysis {
  readonly startsWithWho: boolean;
  readonly hasCan: boolean;
  readonly hasBaseVerbAfterCan: boolean;
  readonly hasWhoVsWhatError: boolean;
  readonly hasWhoKeepsSubjectError: boolean;
  readonly hasInflectedAfterCan: boolean;
  readonly hasQuestionMark: boolean;
  readonly wordCount: number;
}

/** تحلیلگر بخش ۱ بازیابی: ساخت سؤال توانایی با Who در کلاس (مانند `Who can speak English?`) */
export function analyzeWhoAbilityQuestion(text: string): WhoAbilityQuestionAnalysis {
  const cleaned = text.trim();
  const hasInflectedAfterCan = detectInflectedVerbAfterCan(cleaned);
  return {
    startsWithWho: /^who\b/i.test(cleaned),
    hasCan: /\bcan\b/i.test(cleaned),
    hasBaseVerbAfterCan:
      !hasInflectedAfterCan && (BASE_VERB_AFTER_CAN_RE.test(cleaned) || /\bcan\s+[a-z]{2,}\b/i.test(cleaned)),
    hasWhoVsWhatError: detectWhoVsWhatPersonError(cleaned) || /^(?:what|where|how)\b/i.test(cleaned),
    hasWhoKeepsSubjectError: detectWhoKeepsSubjectError(cleaned),
    hasInflectedAfterCan,
    hasQuestionMark: /\?/.test(cleaned),
    wordCount: countEnglishWords(cleaned),
  };
}

export interface CanAbilityStatementAnalysis {
  readonly startsWithQuestionWord: boolean;
  readonly hasValidSubjectAndCan: boolean;
  readonly hasBaseVerbAfterCan: boolean;
  readonly hasInflectedAfterCan: boolean;
  readonly hasQuestionMark: boolean;
  readonly wordCount: number;
}

/** تحلیلگر بخش ۲ بازیابی: نوشتن جملهٔ خبری بیان توانایی با `Subject + can + V1` */
export function analyzeCanAbilityStatement(text: string): CanAbilityStatementAnalysis {
  const cleaned = text.trim();
  const startsWithQuestionWord = /^(?:who|what|where|when|why|how|can)\b/i.test(cleaned);
  const hasInflectedAfterCan = detectInflectedVerbAfterCan(cleaned);
  return {
    startsWithQuestionWord,
    hasValidSubjectAndCan: !startsWithQuestionWord && VALID_STATEMENT_SUBJECT_RE.test(cleaned),
    hasBaseVerbAfterCan:
      !hasInflectedAfterCan && (BASE_VERB_AFTER_CAN_RE.test(cleaned) || /\bcan\s+[a-z]{2,}\b/i.test(cleaned)),
    hasInflectedAfterCan,
    hasQuestionMark: /\?/.test(cleaned),
    wordCount: countEnglishWords(cleaned),
  };
}
