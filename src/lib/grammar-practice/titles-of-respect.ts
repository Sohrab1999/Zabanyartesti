/**
 * تحلیلگر خالص دامنه برای مبحث `[g7-1-3]` — القاب احترام (`Titles of Respect`، پایه هفتم، درس ۱، ص ۵۰).
 * ثابت‌های جدول ۴ردیفهٔ منبع + ۲ مثال هم‌درس (`g7-2-3`)، تشخیص ۳ کد خطای اختصاصی و تحلیلگر بازیابی ۲بخشی.
 */

export interface TextbookTitleRow {
  readonly title: string;
  readonly usageFa: string;
}

/** جدول عینی ۴ردیفهٔ القاب احترام از صفحه ۵۰ جزوه (`src/data/grade-7/grammar.ts` خطوط ۲۴۱–۲۴۴) */
export const TEXTBOOK_TITLE_ROWS: readonly TextbookTitleRow[] = [
  { title: "Mr.", usageFa: "قبل از اسم آقایان" },
  { title: "Mrs.", usageFa: "قبل از اسم خانم‌هایی که می‌دانیم ازدواج کرده‌اند" },
  { title: "Miss.", usageFa: "قبل از اسم خانم‌هایی که ازدواج نکرده‌اند" },
  { title: "Ms.", usageFa: "قبل از اسم خانم‌هایی که از مجرد یا متأهل بودنشان اطلاعی نداریم" },
];

/** ۲ مثال جمله‌ای هم‌درس از `g7-2-3` (`src/data/grade-7/grammar.ts` خطوط ۳۲۳ و ۳۲۷) */
export const CROSS_LESSON_TITLE_EXAMPLES: readonly string[] = [
  "He is my teacher Mr. Kamali.",
  "She is my teacher Mrs. / Ms Kamali.",
];

const TITLE_DOT_RE = /\b(Mr|Mrs|Miss|Ms)\./gi;
const TITLE_TOKEN_PLACEHOLDER = "<TDOT>";

const INTRO_OR_COMMON_WORDS = new Set([
  "this", "that", "these", "those", "he", "she", "it", "we", "they", "you", "i",
  "am", "is", "are", "was", "were", "be", "the", "a", "an", "my", "your", "his", "her", "our", "their",
  "dear", "hello", "hi", "hey", "meet", "call", "ask", "tell", "thank", "thanks", "welcome", "please",
  "yes", "no", "and", "or", "but", "with", "from", "for", "to", "of", "at", "by", "about",
  "teacher", "doctor", "principal", "friend", "student", "dentist", "nurse", "engineer", "pilot",
  "new", "old", "good", "kind", "nice", "married", "single", "here", "there", "not", "only",
]);

function splitClausesPreservingTitles(text: string): string[] {
  const shielded = text.replace(TITLE_DOT_RE, `$1${TITLE_TOKEN_PLACEHOLDER}`);
  return shielded
    .split(/[.!?;:\n]+/)
    .map((part) => part.replaceAll(TITLE_TOKEN_PLACEHOLDER, ".").trim())
    .filter(Boolean);
}

/** تشخیص کد خطای `g7-1-3-mr-mrs-confusion`: ناهمخوانی جنسیت ضمیر/نقش با Mr. یا Mrs./Miss/Ms. */
export function detectMrMrsGenderMismatch(text: string): boolean {
  for (const clause of splitClausesPreservingTitles(text)) {
    const hasMaleCue = /\b(?:he(?:'s|\s+is)|father|dad|man|boy|brother|uncle|husband)\b/i.test(clause);
    const hasFemaleCue = /\b(?:she(?:'s|\s+is)|mother|mom|woman|girl|sister|aunt|wife)\b/i.test(clause);
    const hasMr = /\bmr\.?(?=\s|$|[.,!?;:])/i.test(clause);
    const hasFemaleTitle = /\b(?:mrs|miss|ms)\.?(?=\s|$|[.,!?;:])/i.test(clause);

    if (hasMaleCue && !hasFemaleCue && hasFemaleTitle && !hasMr) return true;
    if (hasFemaleCue && !hasMaleCue && hasMr && !hasFemaleTitle) return true;
    if (/\bhe(?:'s|\s+is)\s+(?:my\s+\w+\s+)?(?:mrs|miss|ms)\.?(?=\s|$|[.,!?;:])/i.test(clause)) return true;
    if (/\bshe(?:'s|\s+is)\s+(?:my\s+\w+\s+)?mr\.?(?=\s|$|[.,!?;:])/i.test(clause)) return true;
  }
  return false;
}

/** تشخیص کد خطای `g7-1-3-miss-mrs-ms-confusion`: ناهمخوانی وضعیت تأهل خانم با Mrs. / Miss / Ms. */
export function detectWomenTitleMismatch(text: string): boolean {
  for (const clause of splitClausesPreservingTitles(text)) {
    const hasUnknownCue = /\b(?:do\s+not\s+know|don't\s+know|unknown|not\s+sure)\b/i.test(clause);
    const hasSingleCue = /\b(?:single|unmarried|not\s+married)\b/i.test(clause);
    const hasMarriedCue = /\bmarried\b/i.test(clause) && !hasSingleCue && !hasUnknownCue;

    const hasMrs = /\bmrs\.?(?=\s|$|[.,!?;:])/i.test(clause);
    const hasMiss = /\bmiss\.?(?=\s|$|[.,!?;:])/i.test(clause);
    const hasMs = /\bms\.?(?=\s|$|[.,!?;:])/i.test(clause);

    if (hasMarriedCue && (hasMiss || hasMs) && !hasMrs) return true;
    if (hasSingleCue && hasMrs && !hasMiss) return true;
    if (hasUnknownCue && (hasMrs || hasMiss) && !hasMs) return true;
  }
  return false;
}

/** تشخیص کد خطای `g7-1-3-title-after-name`: قرار گرفتن لقب پس از نام خانوادگی (مانند `Karimi Mr.`) */
export function detectTitleAfterName(text: string): boolean {
  const re = /\b([A-Za-z]{2,})\s+(Mr|Mrs|Miss|Ms)(\.?)(?=\s*(?:$|[.,!?;:]|\b(?:is|was|are|has|works|teaches|lives|and|or)\b))/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const before = match[1]!;
    const titleRaw = match[2]!;
    const dot = match[3]!;
    const afterStart = match.index + match[0].length;
    const rest = text.slice(afterStart);
    if (/^\s+[A-Z][a-z]+/.test(rest)) continue;
    if (INTRO_OR_COMMON_WORDS.has(before.toLowerCase())) continue;
    if (titleRaw === "miss" && dot === "" && /^[a-z]/.test(before)) continue;
    return true;
  }
  return false;
}

export interface ThreeIntroCardsAnalysis {
  readonly hasMrCard: boolean;
  readonly hasMrsCard: boolean;
  readonly hasMsCard: boolean;
  readonly hasLowercaseTitle: boolean;
  readonly hasTitleAfterName: boolean;
  readonly hasGenderMismatch: boolean;
  readonly hasWomenMismatch: boolean;
}

/** تحلیلگر بخش اول بازیابی `g7-1-3`: ۳ کارت معرفی تازه با `Mr.`، `Mrs.` و `Ms.` پیش از نام خانوادگی */
export function analyzeThreeIntroCards(text: string): ThreeIntroCardsAnalysis {
  const cleaned = text.trim();
  return {
    hasMrCard: /\bMr\.?\s+[A-Z][a-z]{1,}\b/.test(cleaned),
    hasMrsCard: /\bMrs\.?\s+[A-Z][a-z]{1,}\b/.test(cleaned),
    hasMsCard: /\bMs\.?\s+[A-Z][a-z]{1,}\b/.test(cleaned),
    hasLowercaseTitle: /\b(?:mr|mrs|miss|ms)\.?\s+[A-Za-z]{2,}\b/.test(cleaned),
    hasTitleAfterName: detectTitleAfterName(cleaned),
    hasGenderMismatch: detectMrMrsGenderMismatch(cleaned),
    hasWomenMismatch: detectWomenTitleMismatch(cleaned),
  };
}

export interface TitlePositionSentenceAnalysis {
  readonly hasCapitalizedTitleBeforeSurname: boolean;
  readonly hasLowercaseTitle: boolean;
  readonly hasTitleAfterName: boolean;
  readonly hasGenderMismatch: boolean;
  readonly hasWomenMismatch: boolean;
  readonly hasBeVerb: boolean;
  readonly wordCount: number;
}

/** تحلیلگر بخش دوم بازیابی `g7-1-3`: جملهٔ معرفی سالم با لقب پیش از نام خانوادگی و فعل `to be` */
export function analyzeTitlePositionSentence(text: string): TitlePositionSentenceAnalysis {
  const cleaned = text.trim();
  return {
    hasCapitalizedTitleBeforeSurname: /\b(?:Mr|Mrs|Miss|Ms)\.?\s+[A-Z][a-z]{1,}\b/.test(cleaned),
    hasLowercaseTitle: /\b(?:mr|mrs|miss|ms)\.?\s+[A-Za-z]{2,}\b/.test(cleaned),
    hasTitleAfterName: detectTitleAfterName(cleaned),
    hasGenderMismatch: detectMrMrsGenderMismatch(cleaned),
    hasWomenMismatch: detectWomenTitleMismatch(cleaned),
    hasBeVerb: /\b(?:am|is|are)\b|(?:I'm|He's|She's|That's|It's|We're|They're|You're)/i.test(cleaned),
    wordCount: cleaned.split(/\s+/).filter(Boolean).length,
  };
}
