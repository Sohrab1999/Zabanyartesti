/**
 * تحلیلگر خالص مبحث `[g7-2-3]` — عبارت آشنایی، `Too`، `He/She` و مالکیت `'s / s'` (پایه هفتم، درس ۲، صفحه ۵۵).
 * شامل ثابت‌های عینی منبع، تشخیص ۴ کد خطای اختصاصی و تحلیلگر بازیابی ۲بخشی مالکیت مفرد/جمع.
 */

export interface TextbookHeSheExample { readonly en: string; readonly fa: string; }

export const TEXTBOOK_HE_SHE_EXAMPLES: readonly TextbookHeSheExample[] = [
  { en: "He is my teacher Mr. Kamali.", fa: "او (مذکر) معلم من آقای کمالی است. (چون مرد است از ضمیر مذکر استفاده می‌کنیم)" },
  { en: "She is my teacher Mrs. / Ms Kamali.", fa: "او (مؤنث) معلم من خانم کمالی است. (چون زن است از ضمیر مؤنث استفاده می‌کنیم)" },
];

export const TEXTBOOK_POSSESSIVE_PAIR = { singular: "Student's name", plural: "Students' names" } as const;

export const TEXTBOOK_MEETING_EXPRESSIONS: readonly string[] = [
  "Nice to meet you.", "Glad to meet you.", "Pleased to meet you.", "Nice to meet you, too.",
];

const SMART_APOSTROPHE_RE = /[’‘`´ʼ]/g;

const PERSIAN_ORDER_RE =
  /\b(?:name|names|book|books|bag|bags|pen|pens|room|class|school|car|desk|notebook|hat|coat)(?:'s|s')\s+(?:ali|sara|reza|mina|hani|saro|erfan|teacher|teachers|student|students|boy|boys|girl|girls|friend|friends|brother|sister|father|mother)\b/i;

const PLURAL_DOUBLE_S_RE =
  /\b(?:students|teachers|boys|girls|friends|brothers|sisters|parents|kids|players|doctors|nurses|drivers|workers|cats|dogs|mans|womans)'s\b/i;

const APOSTROPHE_ON_POSSESSED_RE =
  /\b(?:student|students|teacher|teachers|boy|boys|girl|girls)\s+(?:names'|name's|bags'|bag's|books'|book's)(?=\s|$|[.,!?])/i;

const TOO_MISPLACED_RE =
  /^(?:too\s+(?:nice|glad|pleased)\s+to\s+meet\s+you|(?:nice|glad|pleased)\s+too\s+meet\s+you|(?:nice|glad|pleased)\s+to\s+meet\s+you\s*,?\s*(?:two|to))\s*[.!]?$/i;

const HE_FEMALE_CLASH_RE =
  /\bhe(?:'s|\s+is)\b[^.?!]*\b(?:mrs\.?|ms\.?|miss\.?|sister|mother|mom|girl|woman|sara|mina|mobina|mahsa|ayda|hana|mona|maryam)\b/i;

const SHE_MALE_CLASH_RE =
  /\bshe(?:'s|\s+is)\b[^.?!]*\b(?:mr\.?|brother|father|dad|boy|man|ali|reza|erfan|hani|saro|hassan)\b/i;

const TO_BE_CONTRACTION_OWNER_RE = /^(?:he|she|it|that|this|there|here|what|who|where)'s$/i;

const KNOWN_PLURAL_OWNERS = new Set([
  "students", "teachers", "boys", "girls", "friends", "brothers", "sisters",
  "parents", "kids", "players", "doctors", "nurses", "drivers", "workers", "dogs", "cats",
]);

function cleanText(raw: string): string {
  return raw.replace(SMART_APOSTROPHE_RE, "'").replace(/\s+/g, " ").trim();
}

/** تشخیص ترتیب معکوس فارسی در مالکیت (`name's Ali`, `book's Ali`, `class's teachers`) */
export function detectPossessivePersianOrderError(text: string): boolean {
  const cleaned = cleanText(text);
  return Boolean(cleaned) && PERSIAN_ORDER_RE.test(cleaned);
}

/** تشخیص جایگاه نادرست آپاستروف یا s اضافه در مالکیت جمع (`students's`, `teachers's`, `student names'`) */
export function detectPluralApostrophePositionError(text: string): boolean {
  const cleaned = cleanText(text);
  return Boolean(cleaned) && (PLURAL_DOUBLE_S_RE.test(cleaned) || APOSTROPHE_ON_POSSESSED_RE.test(cleaned));
}

/** تشخیص جایگاه نادرست too یا جایگزینی two/to در عبارت آشنایی */
export function detectTooMisplacedError(text: string): boolean {
  const cleaned = cleanText(text);
  return Boolean(cleaned) && TOO_MISPLACED_RE.test(cleaned);
}

/** تشخیص ناهماهنگی جنسیت ضمیر He/She با لقب یا نام شخص */
export function detectHeSheTitleClashError(text: string): boolean {
  const cleaned = cleanText(text);
  return Boolean(cleaned) && (HE_FEMALE_CLASH_RE.test(cleaned) || SHE_MALE_CLASH_RE.test(cleaned));
}

export interface SingularPossessiveAnalysis {
  readonly hasSingularPossessiveOwner: boolean;
  readonly hasPossessedNounAfter: boolean;
  readonly isToBeContractionOnly: boolean;
  readonly hasPersianOrderError: boolean;
  readonly hasPluralApostropheError: boolean;
  readonly usesPluralOwnerInstead: boolean;
}

/** تحلیل ساختاری ترکیب مالکیت مفرد جاندار (`This is Sara's bag.`, `This is Ali's book.`) */
export function analyzeSingularPossessivePhrase(text: string): SingularPossessiveAnalysis {
  const cleaned = cleanText(text);
  const hasPersianOrderError = detectPossessivePersianOrderError(cleaned);
  const hasPluralApostropheError = detectPluralApostrophePositionError(cleaned);
  const matches = [...cleaned.matchAll(/\b([a-z]+)'s\b(?:\s+([a-z]+))?/gi)];
  let hasSingularPossessiveOwner = false;
  let hasPossessedNounAfter = false;
  let isToBeContractionOnly = false;
  for (const m of matches) {
    const owner = (m[1] ?? "").toLowerCase();
    const nextWord = (m[2] ?? "").toLowerCase();
    if (TO_BE_CONTRACTION_OWNER_RE.test(`${owner}'s`)) { isToBeContractionOnly = true; continue; }
    if (!KNOWN_PLURAL_OWNERS.has(owner)) {
      hasSingularPossessiveOwner = true;
      if (nextWord && !["is", "are", "am", "a", "an"].includes(nextWord)) hasPossessedNounAfter = true;
    }
  }
  const usesPluralOwnerInstead = /\b[a-z]{3,}s'\s+[a-z]+/i.test(cleaned);
  return {
    hasSingularPossessiveOwner, hasPossessedNounAfter,
    isToBeContractionOnly: isToBeContractionOnly && !hasSingularPossessiveOwner,
    hasPersianOrderError, hasPluralApostropheError, usesPluralOwnerInstead,
  };
}

export interface PluralPossessiveAnalysis {
  readonly hasPluralSOwnerWithTrailingApostrophe: boolean;
  readonly hasPossessedNounAfter: boolean;
  readonly hasDoubleSError: boolean;
  readonly hasPersianOrderError: boolean;
  readonly usesSingularInstead: boolean;
}

/** تحلیل ساختاری ترکیب مالکیت جمعِ s-دار (`This is a girls' school.`, `These are boys' bags.`) */
export function analyzePluralPossessivePhrase(text: string): PluralPossessiveAnalysis {
  const cleaned = cleanText(text);
  const hasDoubleSError = detectPluralApostrophePositionError(cleaned);
  const hasPersianOrderError = detectPossessivePersianOrderError(cleaned);
  const pluralMatch = cleaned.match(/\b([a-z]{3,}s)'(?:\s+([a-z]+))?/i);
  const hasPluralSOwnerWithTrailingApostrophe = Boolean(pluralMatch) && !hasDoubleSError;
  const nextWord = (pluralMatch?.[2] ?? "").toLowerCase();
  const hasPossessedNounAfter = Boolean(nextWord) && !["is", "are", "am"].includes(nextWord);
  const usesSingularInstead = !hasPluralSOwnerWithTrailingApostrophe && !hasDoubleSError && /\b[a-z]+'s\s+[a-z]+/i.test(cleaned);
  return {
    hasPluralSOwnerWithTrailingApostrophe, hasPossessedNounAfter,
    hasDoubleSError, hasPersianOrderError, usesSingularInstead,
  };
}
