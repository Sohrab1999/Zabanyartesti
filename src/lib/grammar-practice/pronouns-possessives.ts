/**
 * تحلیلگر خالص ضمایر فاعلی، صفات ملکی و پرسش شغلی با What برای مبحث `[g7-0-3]` (پایه هفتم، درس ۰).
 * ۱۰۰٪ آفلاین و خالص TypeScript — بدون وابستگی به React/DOM و بدون ورود به تمایز پیشرفتهٔ its/it's پایه نهم.
 */

export interface SubjectPronounEntry {
  readonly pronoun: string;
  readonly meaningFa: string;
  readonly numberType: "مفرد" | "جمع";
}

export interface PossessiveAdjectiveEntry {
  readonly possessive: string;
  readonly meaningFa: string;
  readonly pairedPronoun: string;
}

/** جدول ۸ ضمیر فاعلی مفرد و جمع دقیقاً مطابق صفحه ۴۲ جزوه (src/data/grade-7/grammar.ts خطوط 108-115) */
export const SUBJECT_PRONOUNS_G7: readonly SubjectPronounEntry[] = [
  { pronoun: "I", meaningFa: "من", numberType: "مفرد" },
  { pronoun: "You", meaningFa: "تو", numberType: "مفرد" },
  { pronoun: "He", meaningFa: "او (مذکر)", numberType: "مفرد" },
  { pronoun: "She", meaningFa: "او (مؤنث)", numberType: "مفرد" },
  { pronoun: "It", meaningFa: "آن", numberType: "مفرد" },
  { pronoun: "We", meaningFa: "ما", numberType: "جمع" },
  { pronoun: "You", meaningFa: "شما", numberType: "جمع" },
  { pronoun: "They", meaningFa: "آنها", numberType: "جمع" },
];

/** جدول ۸ صفت ملکی دقیقاً مطابق صفحه ۴۲ جزوه (src/data/grade-7/grammar.ts خطوط 123-130) */
export const POSSESSIVE_ADJECTIVES_G7: readonly PossessiveAdjectiveEntry[] = [
  { possessive: "My", meaningFa: "مال من", pairedPronoun: "I" },
  { possessive: "Your", meaningFa: "مال تو", pairedPronoun: "You" },
  { possessive: "His", meaningFa: "مال او (مذکر)", pairedPronoun: "He" },
  { possessive: "Her", meaningFa: "مال او (مؤنث)", pairedPronoun: "She" },
  { possessive: "Its", meaningFa: "مال آن", pairedPronoun: "It" },
  { possessive: "Our", meaningFa: "مال ما", pairedPronoun: "We" },
  { possessive: "Your", meaningFa: "مال شما", pairedPronoun: "You" },
  { possessive: "Their", meaningFa: "مال آنها", pairedPronoun: "They" },
];

/** نگاشت مستقیم ضمیر فاعلی (حروف کوچک) به صفت ملکی متناظر */
export const PRONOUN_TO_POSSESSIVE: Readonly<Record<string, string>> = {
  i: "my",
  you: "your",
  he: "his",
  she: "her",
  it: "its",
  we: "our",
  they: "their",
};

/** ۲ مثال عینی صفحه ۴۲ جزوه */
export const TEXTBOOK_WHAT_EXAMPLES = {
  questionEn: "What is she?",
  answerEn: "She is a nurse.",
} as const;

const COMMON_NOUNS = "(?:book|books|bag|bags|name|names|teacher|teachers|house|sister|brother|brothers|student|students|pen|desk|tail|car|friend|friends|school|class|job|mother|father|cat)";
const JOB_NOUNS = "(?:nurse|teacher|student|doctor|driver|dentist|farmer|pilot|engineer|worker|mechanic|cook)";

/** تشخیص خطای آوردن ضمیر فاعلی قبل از اسم به‌جای صفت ملکی (`g7-0-3-subject-instead-of-possessive`) */
export function detectSubjectInsteadOfPossessive(text: string): boolean {
  const re = new RegExp(`\\b(?:i|he|she|we|they|you)\\s+${COMMON_NOUNS}\\b`, "i");
  return re.test(text);
}

/** تشخیص خطای باقی گذاشتن عنوان شغل داخل سؤال با What (`g7-0-3-what-keeps-answer`) */
export function detectWhatKeepsAnswer(text: string): boolean {
  const qPart = text.includes("?") ? text.slice(0, text.indexOf("?") + 1) : text;
  const re = new RegExp(`\\bwhat\\s+(?:is|are)\\s+(?:he|she|they|you|we|i|it)\\s+(?:a\\s+|an\\s+)?${JOB_NOUNS}\\b`, "i");
  return re.test(qPart);
}

/** تشخیص ناسازگاری جنسیت یا شیء (`g7-0-3-gender-mismatch-he-she`) */
export function detectGenderOrThingMismatch(
  input: string,
  expected: "male" | "female" | "thing" | "plural-you",
): boolean {
  const clean = input.trim().toLowerCase();
  if (expected === "male") return /^(?:she|her|it|its|they|their)$/.test(clean);
  if (expected === "female") return /^(?:he|his|it|its|they|their)$/.test(clean);
  if (expected === "thing") return /^(?:he|his|she|her)$/.test(clean);
  return /^(?:they|their|we|our|he|she)$/.test(clean);
}

export interface PronounPossessiveRetrievalReport {
  readonly hasSubjectBeforeVerb: boolean;
  readonly hasPossessiveBeforeNoun: boolean;
  readonly hasSubjectBeforeNounError: boolean;
  readonly hasMatchedPair: boolean;
  readonly wordCount: number;
}

/** تحلیل جملهٔ بازیابی ترکیبی ضمیر فاعلی + صفت ملکی (مانند They are students. Their teacher is kind.) */
export function analyzePronounPossessiveRetrieval(text: string): PronounPossessiveRetrievalReport {
  const subjMatch = text.match(/\b(i|you|he|she|it|we|they)\s+(?:am|is|are|'m|'s|'re)\b/i);
  const possRe = new RegExp(`\\b(my|your|his|her|its|our|their)\\s+${COMMON_NOUNS}\\b`, "i");
  const possMatch = text.match(possRe);
  const hasSubjectBeforeVerb = Boolean(subjMatch);
  const hasPossessiveBeforeNoun = Boolean(possMatch);
  const hasSubjectBeforeNounError = detectSubjectInsteadOfPossessive(text);
  const hasMatchedPair = Boolean(
    subjMatch && possMatch && PRONOUN_TO_POSSESSIVE[subjMatch[1].toLowerCase()] === possMatch[1].toLowerCase(),
  );
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  return { hasSubjectBeforeVerb, hasPossessiveBeforeNoun, hasSubjectBeforeNounError, hasMatchedPair, wordCount };
}

export interface WhatJobQaRetrievalReport {
  readonly hasValidWhatQuestion: boolean;
  readonly keepsJobInQuestion: boolean;
  readonly hasPronounJobAnswer: boolean;
  readonly wordCount: number;
}

/** تحلیل بازیابی سؤال و پاسخ شغلی با What (مانند What is he? He is a teacher.) */
export function analyzeWhatJobQaRetrieval(text: string): WhatJobQaRetrievalReport {
  const keepsJobInQuestion = detectWhatKeepsAnswer(text);
  const hasValidWhatQuestion = !keepsJobInQuestion && /\bwhat\s+(?:is|are)\s+(?:he|she|they|you|we)\b/i.test(text);
  const ansRe = new RegExp(`\\b(?:he|she|they|i|we|you)\\s+(?:is|are|am|'s|'re|'m)\\s+(?:a\\s+|an\\s+)?${JOB_NOUNS}s?\\b`, "i");
  const hasPronounJobAnswer = ansRe.test(text);
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  return { hasValidWhatQuestion, keepsJobInQuestion, hasPronounJobAnswer, wordCount };
}
