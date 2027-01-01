/**
 * تحلیلگر خالص مبحث `[g7-1-1]` — معرفی خود (`Introducing Yourself`, پایه هفتم، درس ۱، صفحه ۴۹).
 * ۱۰۰٪ آفلاین و خالص TypeScript — پذیرش هم‌زمان What is / What's و I am / I'm و مترادف‌های نام خانوادگی.
 */

export const TEXTBOOK_INTRO_EXAMPLE = {
  fullSentenceEn: "I am Hassan Lotfi.",
  firstName: "Hassan",
  lastName: "Lotfi",
} as const;

export const LAST_NAME_SYNONYMS: readonly string[] = [
  "last name",
  "family name",
  "surname",
];

export const TEXTBOOK_NAME_QUESTIONS: readonly string[] = [
  "What is your name?",
  "What's your name?",
  "What is your first name?",
  "What is your last name?",
];

const KNOWN_LAST_NAMES = "(?:lotfi|ahmadi|karimi|alavi|rezaei|mohammadi)";
const KNOWN_FIRST_NAMES = "(?:hassan|ali|reza|sara|mina|maryam)";

/** نرمال‌سازی آپاستروف‌های تایپوگرافی برای بررسی دقیق مخفف‌ها */
function normApos(text: string): string {
  return text.replace(/[’‘`]/g, "'");
}

/** تشخیص حذف فعل is/'s در سؤال یا آپاستروف غلط (`g7-1-1-missing-verb-is`) */
export function detectMissingVerbIsInWhat(text: string): boolean {
  const s = normApos(text);
  return /\bwhat\s+your\b/i.test(s) || /\bwhats\b|\bwhats'|\bwhat'is\b|\bw'hat\b/i.test(s);
}

/** تشخیص تکرار Your در پاسخ معرفی خود به‌جای تبدیل به My (`g7-1-1-your-my-no-shift`) */
export function detectYourMyNoShift(text: string): boolean {
  const s = normApos(text);
  return /\byour\s+(?:(?:first|last|family)\s+)?(?:name|surname)\s+(?:is|'s)\b/i.test(s);
}

/** تشخیص جابه‌جایی مشهود نام کوچک و نام خانوادگی (`g7-1-1-first-last-swap`) */
export function detectFirstLastSwapHint(text: string): boolean {
  const s = normApos(text);
  const lastInFirst = new RegExp(`\\bfirst\\s+name\\s*(?:is|'s|:|=|-)\\s*${KNOWN_LAST_NAMES}\\b`, "i");
  const firstInLast = new RegExp(
    `\\b(?:last\\s+name|family\\s+name|surname)\\s*(?:is|'s|:|=|-)\\s*${KNOWN_FIRST_NAMES}\\b`,
    "i",
  );
  return lastInFirst.test(s) || firstInLast.test(s);
}

export interface ClassmateIntroCardReport {
  readonly hasFirstName: boolean;
  readonly hasLastName: boolean;
  readonly distinctNames: boolean;
  readonly hasYourNoShift: boolean;
  readonly hasSwapHint: boolean;
  readonly hasMissingVerb: boolean;
  readonly hasValidIntroStructure: boolean;
}

/** تحلیل کارت معرفی همکلاسی جدید با تفکیک دقیق First name و Last/Family name/Surname */
export function analyzeClassmateIntroCard(text: string): ClassmateIntroCardReport {
  const s = normApos(text);
  const firstMatch = s.match(/\bfirst\s+name\s*(?:is|'s|:|=|-)\s*([a-z]{2,})\b/i);
  const lastMatch = s.match(/\b(?:last\s+name|family\s+name|surname)\s*(?:is|'s|:|=|-)\s*([a-z]{2,})\b/i);

  const hasFirstName = Boolean(firstMatch);
  const hasLastName = Boolean(lastMatch);
  const distinctNames = Boolean(
    firstMatch && lastMatch && firstMatch[1].toLowerCase() !== lastMatch[1].toLowerCase(),
  );
  const hasYourNoShift = detectYourMyNoShift(s);
  const hasSwapHint = detectFirstLastSwapHint(s);
  const hasMissingVerb =
    /\b(?:my|his|her)\s+(?:(?:first|last|family)\s+)?(?:name|surname)\s+(?!is\b|'s\b|:)[a-z]{2,}\b/i.test(s);

  const hasValidIntroStructure =
    !hasYourNoShift &&
    !hasSwapHint &&
    !hasMissingVerb &&
    (/\b(?:my|his|her)\s+(?:(?:first|last|family)\s+)?(?:name|surname)\s+(?:is|'s)\b/i.test(s) ||
      /\b(?:i\s+am|i'm|he\s+is|he's|she\s+is|she's)\s+[a-z]{2,}\b/i.test(s) ||
      /\bfirst\s+name\s*[:=-]\s*[a-z]{2,}\b/i.test(s));

  return {
    hasFirstName,
    hasLastName,
    distinctNames,
    hasYourNoShift,
    hasSwapHint,
    hasMissingVerb,
    hasValidIntroStructure,
  };
}

export interface NameDialogueReport {
  readonly hasValidQuestion: boolean;
  readonly hasMissingVerb: boolean;
  readonly hasValidAnswer: boolean;
  readonly hasYourNoShift: boolean;
  readonly hasSwapHint: boolean;
  readonly wordCount: number;
}

/** تحلیل مکالمهٔ کوتاه پرسش و پاسخ نام یا فامیل (پذیرش What is / What's و I am / I'm / My ... is) */
export function analyzeNameDialogue(text: string): NameDialogueReport {
  const s = normApos(text);
  const hasMissingVerb = detectMissingVerbIsInWhat(s);
  const hasValidQuestion =
    !hasMissingVerb &&
    /\b(?:what\s+is|what's)\s+your\s+(?:(?:first|last|family)\s+)?(?:name|surname)\b/i.test(s);
  const hasYourNoShift = detectYourMyNoShift(s);
  const hasSwapHint = detectFirstLastSwapHint(s);
  const hasValidAnswer =
    !hasYourNoShift &&
    !hasSwapHint &&
    (/\bmy\s+(?:(?:first|last|family)\s+)?(?:name|surname)\s+(?:is|'s)\s+[a-z]{2,}\b/i.test(s) ||
      /\b(?:i\s+am|i'm|it\s+is|it's)\s+[a-z]{2,}\b/i.test(s));
  const wordCount = s.trim().split(/\s+/).filter(Boolean).length;

  return {
    hasValidQuestion,
    hasMissingVerb,
    hasValidAnswer,
    hasYourNoShift,
    hasSwapHint,
    wordCount,
  };
}
