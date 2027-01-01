/**
 * تحلیلگر خالص دامنه برای مبحث `[g7-2-1]` — صفات اشاره (`Demonstratives`، پایه هفتم، درس ۲، ص ۵۵).
 * ثابت‌های جدول ۴ردیفهٔ منبع + مثال‌های هم‌کتاب، تشخیص ۳ کد خطای اختصاصی و تحلیلگر بازیابی ۲بخشی.
 */

export interface TextbookDemonstrativeRow {
  readonly en: string;
  readonly fa: string;
  readonly distanceFa: string;
}

/** جدول عینی ۴ردیفهٔ صفات اشاره از صفحه ۵۵ جزوه (`src/data/grade-7/grammar.ts` خطوط ۲۶۹–۲۷۲) */
export const TEXTBOOK_DEMONSTRATIVE_ROWS: readonly TextbookDemonstrativeRow[] = [
  { en: "This", fa: "این", distanceFa: "نزدیک (مفرد)" },
  { en: "That", fa: "آن", distanceFa: "دور (مفرد)" },
  { en: "These", fa: "اینها", distanceFa: "نزدیک (جمع)" },
  { en: "Those", fa: "آنها", distanceFa: "دور (جمع)" },
];

/** ۲ جملهٔ هم‌کتاب منبع (`g7-4-2` خط ۵۲۹ `grammar.ts` و تست امتحانی خط ۱۵ `questions-lesson-2.ts`) */
export const CROSS_LESSON_DEMONSTRATIVE_EXAMPLES: readonly string[] = [
  "That is your father.",
  "This is my sister.",
];

const COMMON_PLURAL_NOUNS =
  "(?:books|pens|bags|friends|boys|girls|teachers|students|classmates|trees|desks|chairs|rulers|pencils|notebooks|sisters|brothers|apples|boxes)";
const COMMON_SINGULAR_NOUNS =
  "(?:book|pen|bag|friend|boy|girl|teacher|student|classmate|tree|desk|chair|ruler|pencil|notebook|sister|brother|father|mother|apple|box)";

const SING_DEM_PLURAL_VERB_RE = /\b(?:this|that)\s+(?:are|were|am)\b/i;
const PLUR_DEM_SING_VERB_RE = /\b(?:these|those)(?:'s|\s+(?:is|was|am))\b/i;
const SING_DEM_PLURAL_NOUN_RE = new RegExp(`\\b(?:this|that)\\s+${COMMON_PLURAL_NOUNS}\\b`, "i");
const PLUR_DEM_SING_NOUN_RE = new RegExp(`\\b(?:these|those)\\s+(?:a|an|${COMMON_SINGULAR_NOUNS})\\b`, "i");

const NEAR_CUE_RE = /\b(?:here|next\s+to\s+me|in\s+my\s+hand|near\s+me|beside\s+me)\b/i;
const FAR_CUE_RE = /\b(?:over\s+there|in\s+that\s+yard|far\s+away|across\s+the\s+yard)\b/i;
const NEAR_DEM_RE = /\b(?:this|these)\b/i;
const FAR_DEM_RE = /\b(?:that|those)\b/i;

function splitClauses(text: string): string[] {
  return text
    .split(/[.!?;:\n]+|\b(?:and|but)\b/i)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** تشخیص کد خطای `g7-2-1-number-mismatch`: ناهمخوانی مفرد/جمع میان صفت اشاره و فعل یا اسم */
export function detectDemonstrativeNumberMismatch(text: string): boolean {
  for (const clause of splitClauses(text)) {
    if (
      SING_DEM_PLURAL_VERB_RE.test(clause) ||
      PLUR_DEM_SING_VERB_RE.test(clause) ||
      SING_DEM_PLURAL_NOUN_RE.test(clause) ||
      PLUR_DEM_SING_NOUN_RE.test(clause)
    ) {
      return true;
    }
  }
  return false;
}

/** تشخیص کد خطای `g7-2-1-distance-mismatch`: ناسازگاری نزدیک/دور میان صفت اشاره و قید فاصله */
export function detectDemonstrativeDistanceMismatch(text: string): boolean {
  for (const clause of splitClauses(text)) {
    const hasNearCue = NEAR_CUE_RE.test(clause);
    const hasFarCue = FAR_CUE_RE.test(clause);
    const cleanedForDem = clause.replace(/\bin\s+that\s+yard\b/gi, "");
    const hasNearDem = NEAR_DEM_RE.test(cleanedForDem);
    const hasFarDem = FAR_DEM_RE.test(cleanedForDem);

    if (hasNearCue && !hasFarCue && hasFarDem && !hasNearDem) return true;
    if (hasFarCue && !hasNearCue && hasNearDem && !hasFarDem) return true;
  }
  return false;
}

/** تشخیص کد خطای `g7-2-1-this-these-spelling`: خلط `this/these` یا `that/those` با ناهماهنگی تعداد */
export function detectThisTheseOrThatThoseConfusion(text: string): boolean {
  for (const clause of splitClauses(text)) {
    if (
      /\bthis\s+are\b|\bthese\s+is\b|\bthat\s+are\b|\bthose\s+is\b/i.test(clause) ||
      SING_DEM_PLURAL_NOUN_RE.test(clause) ||
      PLUR_DEM_SING_NOUN_RE.test(clause)
    ) {
      return true;
    }
  }
  return false;
}

export interface ClassroomFourObjectsAnalysis {
  readonly hasThisSingular: boolean;
  readonly hasThatSingular: boolean;
  readonly hasThesePlural: boolean;
  readonly hasThosePlural: boolean;
  readonly hasNumberMismatch: boolean;
  readonly hasDistanceMismatch: boolean;
}

/** تحلیلگر بخش اول بازیابی `g7-2-1`: توصیف ۴ شیء کلاسی تازه با هر ۴ صفت اشاره */
export function analyzeClassroomFourObjects(text: string): ClassroomFourObjectsAnalysis {
  const cleaned = text.trim();
  const singNounRe = new RegExp(`\\bthis(?:'s|\\s+is|\\s+${COMMON_SINGULAR_NOUNS})\\b`, "i");
  const thatNounRe = new RegExp(`\\bthat(?:'s|\\s+is|\\s+${COMMON_SINGULAR_NOUNS})\\b`, "i");
  return {
    hasThisSingular: singNounRe.test(cleaned),
    hasThatSingular: thatNounRe.test(cleaned),
    hasThesePlural: /\bthese(?:\s+are|\s+[a-z]{2,}s\b)/i.test(cleaned),
    hasThosePlural: /\bthose(?:\s+are|\s+[a-z]{2,}s\b)/i.test(cleaned),
    hasNumberMismatch: detectDemonstrativeNumberMismatch(cleaned),
    hasDistanceMismatch: detectDemonstrativeDistanceMismatch(cleaned),
  };
}

export interface PluralTransformSentenceAnalysis {
  readonly hasDemonstrative: boolean;
  readonly hasBeVerb: boolean;
  readonly hasContextCue: boolean;
  readonly hasNumberMismatch: boolean;
  readonly hasDistanceMismatch: boolean;
  readonly wordCount: number;
}

/** تحلیلگر بخش دوم بازیابی `g7-2-1`: جملهٔ معرفی فرد یا تبدیل مفرد/جمع با نشانهٔ فاصله و تطابق کامل */
export function analyzePluralTransformSentence(text: string): PluralTransformSentenceAnalysis {
  const cleaned = text.trim();
  return {
    hasDemonstrative: /\b(?:this|that|these|those)\b/i.test(cleaned),
    hasBeVerb: /\b(?:is|are)\b|\b(?:this|that)'s\b/i.test(cleaned),
    hasContextCue:
      /\b(?:here|over\s+there|in\s+that\s+yard|next\s+to\s+me|friends?|classmates?|teachers?|bags?|books?|pens?|sisters?|fathers?|brothers?|mothers?|students?|boys?|girls?|trees?|desks?)\b/i.test(
        cleaned,
      ),
    hasNumberMismatch: detectDemonstrativeNumberMismatch(cleaned),
    hasDistanceMismatch: detectDemonstrativeDistanceMismatch(cleaned),
    wordCount: cleaned.split(/\s+/).filter(Boolean).length,
  };
}
