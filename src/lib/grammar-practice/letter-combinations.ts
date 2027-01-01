/**
 * تحلیلگر خالص حروف ترکیبی، ۶ ترکیب h-دار، دو آوای حرف c و تقابل جایگاهی gh.
 * مبتنی بر جدول ۱۸ردیفه و نکات صفحات ۳۵ تا ۳۷ جزوهٔ پایه هفتم (`g7-0-2`)؛ ۱۰۰٪ آفلاین و بدون وابستگی UI.
 */

export interface DigraphEntry {
  readonly combo: string;
  readonly soundFa: string;
  readonly exampleEn: string;
}

export const H_DIGRAPH_EXAMPLES: readonly DigraphEntry[] = [
  { combo: "ch", soundFa: "چ", exampleEn: "cheap" },
  { combo: "kh", soundFa: "خ", exampleEn: "khazar" },
  { combo: "sh", soundFa: "ش", exampleEn: "shine" },
  { combo: "ph", soundFa: "ف", exampleEn: "photo" },
  { combo: "zh", soundFa: "ژ", exampleEn: "zhila" },
  { combo: "th", soundFa: "ث، ذ", exampleEn: "think" },
];

export const SPECIAL_DIGRAPH_EXAMPLES: readonly DigraphEntry[] = [
  { combo: "gh", soundFa: "گ (ابتدا)", exampleEn: "ghost" },
  { combo: "gh", soundFa: "ف (پس از صدادار)", exampleEn: "tough" },
  { combo: "tu", soundFa: "چ", exampleEn: "natural" },
  { combo: "ee", soundFa: "ای کشیده", exampleEn: "feel" },
  { combo: "ow", soundFa: "اَو", exampleEn: "now" },
  { combo: "oo", soundFa: "اُ کوتاه، اُ کشیده", exampleEn: "moon" },
  { combo: "ou", soundFa: "اُو", exampleEn: "out" },
  { combo: "ti", soundFa: "ش", exampleEn: "patient" },
  { combo: "tion", soundFa: "شِن", exampleEn: "station" },
  { combo: "sion", soundFa: "شِن، ژن", exampleEn: "television" },
  { combo: "tch", soundFa: "چ", exampleEn: "match" },
  { combo: "du", soundFa: "جو", exampleEn: "schedule" },
];

export const C_SOUND_LEXICON = {
  hardK: ["cup", "cab", "kid"] as readonly string[],
  softS: ["ceremony"] as readonly string[],
};

export const RETRIEVAL_FRESH_WORDS: ReadonlyArray<{ readonly word: string; readonly combo: "ch" | "sh" | "th" | "ph" }> = [
  { word: "teacher", combo: "ch" },
  { word: "fish", combo: "sh" },
  { word: "mouth", combo: "th" },
  { word: "telephone", combo: "ph" },
];

const SOURCE_COMBO_WORDS = [
  "cheap", "khazar", "shine", "photo", "zhila", "think", "ghost", "tough",
  "natural", "feel", "now", "moon", "out", "patient", "station", "television", "match", "schedule",
] as const;

const SOURCE_COMBO_TOKENS = ["ch", "kh", "sh", "ph", "zh", "th", "gh", "tu", "ee", "ow", "oo", "ou", "ti", "tion", "sion", "tch", "du"] as const;

/** تشخیص جابه‌جایی ch و sh (بدون حساسیت به بزرگ/کوچک) */
export function detectChShSwap(input: string, expected: "ch" | "sh"): boolean {
  const clean = input.trim().toLowerCase();
  return expected === "ch" ? clean === "sh" : clean === "ch";
}

/** تشخیص اشتباه املایی/آوایی ph (نوشتن f، p یا p h به‌جای ph) */
export function detectPhSpellingConfusion(input: string): boolean {
  const clean = input.trim().toLowerCase().replace(/\s+/g, " ");
  return clean === "f" || clean === "p" || clean === "p h" || clean === "p+h" || clean === "p-h";
}

export interface DigraphRetrievalAnalysis {
  readonly cleaned: string;
  readonly hasCh: boolean;
  readonly hasSh: boolean;
  readonly hasTh: boolean;
  readonly hasPh: boolean;
  readonly hasSwappedTeacherFish: boolean;
  readonly hasFForTelephone: boolean;
  readonly matchedCount: number;
}

/** تحلیل آفلاین پاسخ بازیابی شناسایی ترکیب‌های ۴ واژهٔ تازه (teacher, fish, mouth, telephone) */
export function analyzeDigraphRetrieval(raw: string): DigraphRetrievalAnalysis {
  const cleaned = raw.trim().replace(/\s+/g, " ");
  const lower = cleaned.toLowerCase();
  const hasToken = (combo: string): boolean => new RegExp(`(?:^|[^a-z])${combo}(?:[^a-z]|$)`).test(lower);
  const hasPair = (word: string, combo: string): boolean =>
    new RegExp(`\\b${word}\\b[^,;\\n]{0,18}(?:^|[^a-z])${combo}(?:[^a-z]|$)`).test(lower);

  const swappedTeacher = /\bteacher\b[^,;\n]{0,16}(?:^|[^a-z])sh(?:[^a-z]|$)/.test(lower);
  const swappedFish = /\bfish\b[^,;\n]{0,16}(?:^|[^a-z])ch(?:[^a-z]|$)/.test(lower);
  const hasSwappedTeacherFish = swappedTeacher || swappedFish;
  const hasFForTelephone = /\btelephone\b[^,;\n]{0,16}(?:^|[^a-z])(?:f|p|p\s+h|p[+-]h)(?:[^a-z]|$)/.test(lower);

  const hasCh = !swappedTeacher && (hasPair("teacher", "ch") || (!/\bteacher\b/.test(lower) && hasToken("ch")));
  const hasSh = !swappedFish && (hasPair("fish", "sh") || (!/\bfish\b/.test(lower) && hasToken("sh")));
  const hasTh = hasPair("mouth", "th") || (!/\bmouth\b/.test(lower) && hasToken("th"));
  const hasPh = !hasFForTelephone && (hasPair("telephone", "ph") || (!/\btelephone\b/.test(lower) && hasToken("ph")));
  const matchedCount = [hasCh, hasSh, hasTh, hasPh].filter(Boolean).length;

  return { cleaned, hasCh, hasSh, hasTh, hasPh, hasSwappedTeacherFish, hasFForTelephone, matchedCount };
}

export interface CGhContrastAnalysis {
  readonly cleaned: string;
  readonly wordCount: number;
  readonly hasCContrast: boolean;
  readonly hasGhContrast: boolean;
  readonly hasExtraSourceCombo: boolean;
  readonly hasSoundExplanation: boolean;
}

/** تحلیل آفلاین محور دوم بازیابی: تقابل دو صدای حرف c (cup/cab ↔ ceremony) یا دو جایگاه gh (ghost ↔ tough) */
export function analyzeCGhContrastRetrieval(raw: string): CGhContrastAnalysis {
  const cleaned = raw.trim().replace(/\s+/g, " ");
  const lower = cleaned.toLowerCase();
  const wordCount = cleaned ? cleaned.split(/\s+/).filter(Boolean).length : 0;

  const hasHardC = /\b(?:cup|cab)\b/.test(lower);
  const hasSoftC = /\bceremony\b/.test(lower);
  const hasCContrast = hasHardC && hasSoftC;
  const hasGhContrast = /\bghost\b/.test(lower) && /\btough\b/.test(lower);

  const hasExtraWord = SOURCE_COMBO_WORDS.some((w) => w !== "ghost" && w !== "tough" && new RegExp(`\\b${w}\\b`).test(lower));
  const hasExtraToken = SOURCE_COMBO_TOKENS.some((t) => new RegExp(`(?:^|[^a-z])${t}(?:[^a-z]|$)`).test(lower));
  const hasSoundExplanation =
    /(?:\/[ksfg]\/|\b[ksfg]\b|صدای|ک\b|س\b|ف\b|گ\b|ش\b|چ\b|تاف|گوست|کاپ|سرم)/.test(lower);

  return {
    cleaned,
    wordCount,
    hasCContrast,
    hasGhContrast,
    hasExtraSourceCombo: hasExtraWord || hasExtraToken,
    hasSoundExplanation,
  };
}
