/**
 * تحلیلگر خالص مبحث `[g7-4-2]` — سؤالی کردن `to be`، پاسخ کوتاه و مالکیت `'s` (پایه هفتم، درس ۴، صفحه ۷۳).
 * شامل ثابت‌های عینی منبع، تشخیص ۴ کد خطای اختصاصی و تحلیلگر تمرین بازیابی ۲بخشی.
 */

export interface TextbookToBeQuestionExample {
  readonly en: string;
  readonly fa: string;
}

export const TEXTBOOK_G7_4_2_EXAMPLES: readonly TextbookToBeQuestionExample[] = [
  {
    en: "That is your father. → Is that your father?",
    fa: "آن پدر توست. (جمله خبری) → آیا آن پدر توست؟ (جمله سوالی)",
  },
  {
    en: "Is that your mother? — Yes, she is.",
    fa: "آیا آن مادر توست؟ — بله، او هست.",
  },
];

export const TEXTBOOK_G7_4_2_POSSESSIVE_ROWS: readonly (readonly [string, string, string])[] = [
  ["انسان", "Ali's brother", "برادر علی"],
  ["حیوان", "Ali's dog", "سگ علی"],
  ["شیءِ متعلق", "Ali's book", "کتابِ علی"],
];

const SMART_APOSTROPHE_RE = /[’‘`´ʼ]/g;

const NO_INVERSION_RE =
  /^(?:this|that|he|she|it|i|you|we|they|ali|reza|sara|mina|your\s+(?:father|mother|brother|sister)|ali's\s+(?:brother|dog|book))\s+(?:am|is|are)\b.+\?$/i;

const CONTRACTED_POSITIVE_RE =
  /^(?:yes\s*,?\s*)?(?:i'm|he's|she's|it's|we're|you're|they're)\s*[.!]?$/i;

const NOUN_IN_SHORT_ANSWER_RE =
  /^(?:yes|no)\s*,?\s+(?!i\b|he\b|she\b|it\b|we\b|you\b|they\b)[a-z]+(?:'s)?(?:\s+[a-z]+)?\s+(?:am|is|are|isn't|aren't)\s*[.!]?$/i;

const POSSESSIVE_REVERSED_RE =
  /\b(?:book|dog|brother|sister|father|mother|bag|pen|car|cat|name|bike)'s\s+(?:ali|sara|reza|mina|hani|saro|teacher|student|father|mother)\b/i;

const INVERTED_TO_BE_START_RE = /^(?:is|are|am)\s+/i;

const FULL_POSITIVE_SHORT_ANSWER_RE =
  /^yes\s*,?\s+(i\s+am|(?:he|she|it)\s+is|(?:we|you|they)\s+are)\s*[.!]?$/i;

const MISMATCHED_PRONOUN_BE_RE =
  /^yes\s*,?\s+(?:i\s+(?:is|are)|(?:he|she|it)\s+(?:am|are)|(?:we|you|they)\s+(?:am|is))\s*[.!]?$/i;

function cleanText(raw: string): string {
  return raw.replace(SMART_APOSTROPHE_RE, "'").replace(/\s+/g, " ").trim();
}

/** تشخیص جابه‌جا نکردن فاعل و فعل در جملهٔ پرسشی (`That is your father?`) */
export function detectNoInversionQuestionError(text: string): boolean {
  const cleaned = cleanText(text);
  if (!cleaned || INVERTED_TO_BE_START_RE.test(cleaned)) return false;
  return NO_INVERSION_RE.test(cleaned);
}

/** تشخیص مخفف کردن پاسخ کوتاه مثبت (`Yes, she's.`, `Yes, I'm.`, `he's`) */
export function detectContractedPositiveShortAnswerError(text: string): boolean {
  const cleaned = cleanText(text);
  if (!cleaned) return false;
  return CONTRACTED_POSITIVE_RE.test(cleaned);
}

/** تشخیص تکرار اسم به‌جای ضمیر فاعلی در پاسخ کوتاه (`Yes, my mother is.`, `Yes, Ali is.`) */
export function detectNounInShortAnswerError(text: string): boolean {
  const cleaned = cleanText(text);
  if (!cleaned) return false;
  return NOUN_IN_SHORT_ANSWER_RE.test(cleaned);
}

/** تشخیص ترتیب معکوس فارسی در مالکیت (`book's Ali`, `dog's Sara`) */
export function detectPossessiveReversedError(text: string): boolean {
  const cleaned = cleanText(text);
  if (!cleaned) return false;
  return POSSESSIVE_REVERSED_RE.test(cleaned);
}

export interface ToBeQuestionTransformAnalysis {
  readonly startsWithToBe: boolean;
  readonly hasNoInversionError: boolean;
  readonly hasPossessiveReversedError: boolean;
  readonly hasValidSubjectAndComplement: boolean;
  readonly hasQuestionMark: boolean;
  readonly wordCount: number;
}

/** تحلیل ساختاری تبدیل جملهٔ خبری به سؤال بله/خیر با `Is / Are / Am` */
export function analyzeToBeQuestionTransform(text: string): ToBeQuestionTransformAnalysis {
  const cleaned = cleanText(text);
  const words = cleaned.replace(/[?.!,]+$/g, "").split(" ").filter(Boolean);
  const startsWithToBe = INVERTED_TO_BE_START_RE.test(cleaned);
  const hasNoInversionError = detectNoInversionQuestionError(cleaned);
  const hasPossessiveReversedError = detectPossessiveReversedError(cleaned);
  const hasValidSubjectAndComplement =
    startsWithToBe &&
    /^is\s+(?:this|that|he|she|it|[a-z]+(?:'s)?)\s+[a-z]+|^are\s+(?:you|they|we|these|those|[a-z]+)\s+[a-z]+|^am\s+i\s+[a-z]+/i.test(
      cleaned,
    );
  return {
    startsWithToBe,
    hasNoInversionError,
    hasPossessiveReversedError,
    hasValidSubjectAndComplement,
    hasQuestionMark: /\?\s*$/.test(cleaned),
    wordCount: words.length,
  };
}

export interface PositiveShortAnswerAnalysis {
  readonly startsWithYes: boolean;
  readonly hasContractedPositiveError: boolean;
  readonly hasNounInsteadOfPronounError: boolean;
  readonly hasPronounBeAgreement: boolean;
  readonly hasPronounBeMismatch: boolean;
}

/** تحلیل ساختاری پاسخ کوتاه مثبت با ضمیر فاعلی و فعل کامل (`Yes, he is.`, `Yes, I am.`) */
export function analyzePositiveShortAnswer(text: string): PositiveShortAnswerAnalysis {
  const cleaned = cleanText(text);
  return {
    startsWithYes: /^yes\b/i.test(cleaned),
    hasContractedPositiveError: detectContractedPositiveShortAnswerError(cleaned),
    hasNounInsteadOfPronounError: detectNounInShortAnswerError(cleaned),
    hasPronounBeAgreement: FULL_POSITIVE_SHORT_ANSWER_RE.test(cleaned),
    hasPronounBeMismatch: MISMATCHED_PRONOUN_BE_RE.test(cleaned),
  };
}
