/**
 * تحلیلگر خالص فعل `to be`، مخفف‌ها و قواعد پایهٔ جایگاه کلمات مبحث `[g7-1-2]` (پایه هفتم، درس ۱).
 * منطبق با جدول صرف صفحه ۴۹، تذکر نگارشی خط ۲۰۴ (`It's` در برابر `Its`) و ۴ مثال صفحه ۴۸ جزوه.
 */

export interface TextbookToBeRow {
  readonly fullEn: string;
  readonly contractionEn: string;
  readonly fa: string;
}

export const TEXTBOOK_TO_BE_ROWS: readonly TextbookToBeRow[] = [
  { fullEn: "I am", contractionEn: "I'm", fa: "من هستم" },
  { fullEn: "You are", contractionEn: "You're", fa: "تو هستی" },
  { fullEn: "He is", contractionEn: "He's", fa: "او (مذکر) هست" },
  { fullEn: "She is", contractionEn: "She's", fa: "او (مؤنث) هست" },
  { fullEn: "It is", contractionEn: "It's", fa: "آن هست" },
  { fullEn: "We are", contractionEn: "We're", fa: "ما هستیم" },
  { fullEn: "You are", contractionEn: "You're", fa: "شما هستند" },
  { fullEn: "They are", contractionEn: "They're", fa: "آنها هستند" },
];

export const TEXTBOOK_PAGE48_EXAMPLES: readonly string[] = [
  "Tell me your name.",
  "Let's talk to him.",
  "My name is Hassan.",
  "many friends",
];

const IRREGULAR_PLURALS = new Set([
  "people", "children", "men", "women", "feet", "teeth", "mice", "fish", "sheep",
]);

const MODIFIERS_BEFORE_PLURAL = new Set([
  "good", "new", "big", "small", "nice", "kind", "happy", "old", "young", "other",
  "different", "great", "interesting", "english", "persian", "blue", "red", "green", "more",
]);

function normalizeText(raw: string): string {
  return raw.replace(/[’‘`´ʼ]/g, "'").replace(/\s+/g, " ").trim();
}

/** تشخیص خطای `g7-1-2-be-agreement`: ناسازگاری فعل `am/is/are` با فاعل */
export function detectBeAgreementError(raw: string): boolean {
  const s = normalizeText(raw);
  return (
    /\bi\s+(?:is|are)\b/i.test(s) ||
    /\b(?:he|she|it|my\s+sister|my\s+brother|my\s+teacher|my\s+friend|my\s+name|ali|sara|reza|maryam|hassan)\s+(?:am|are)\b/i.test(s) ||
    /\b(?:you|we|they)\s+(?:is|am)\b/i.test(s)
  );
}

/** تشخیص خطای `g7-1-2-its-vs-it-is`: نوشتن `Its` بدون آپاستروف در نقش «آن هست» */
export function detectItsMissingApostrophe(raw: string): boolean {
  const s = normalizeText(raw);
  return /\bits\s+(?:a|an|my|your|his|her|our|their|the|not|very|so|really|good|nice|big|small|new|old|red|blue|here|there|mine)\b/i.test(s);
}

/** تشخیص خطای `g7-1-2-subject-pronoun-after-verb-prep`: ضمیر فاعلی پس از فعل یا حرف اضافه */
export function detectSubjectPronounAfterVerbOrPrep(raw: string): boolean {
  const s = normalizeText(raw);
  return (
    /\b(?:tell|call|help|see|meet|like|ask|give|visit|know)\s+(?:i|he|she|we|they)\b/i.test(s) ||
    /\b(?:talk|listen|speak|look|write|go|come|next)\s+to\s+(?:i|he|she|we|they)\b/i.test(s) ||
    /\b(?:with|for|about|from)\s+(?:i|he|she|we|they)\b/i.test(s)
  );
}

/** تشخیص خطای `g7-1-2-singular-after-many`: آوردن اسم مفرد بدون `-s/-es` پس از `many` */
export function detectSingularAfterMany(raw: string): boolean {
  const s = normalizeText(raw).toLowerCase();
  const re = /\bmany\s+([a-z]+)(?:\s+([a-z]+))?/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(s)) !== null) {
    const first = match[1]!;
    const second = match[2];
    const targetNoun = MODIFIERS_BEFORE_PLURAL.has(first) && second ? second : first;
    if (IRREGULAR_PLURALS.has(targetNoun)) continue;
    if (!targetNoun.endsWith("s")) return true;
  }
  return false;
}

export interface ThreeSentenceIntroAnalysis {
  readonly hasFirstPersonI: boolean;
  readonly hasLowercaseI: boolean;
  readonly hasMySister: boolean;
  readonly hasWePlural: boolean;
  readonly hasBeAgreementError: boolean;
  readonly hasItsError: boolean;
}

/** تحلیل بخش اول بازیابی `g7-1-2`: معرفی ۳جمله‌ای تازه با فاعل‌های `I`، `My sister` و `We` */
export function analyzeThreeSentenceIntro(raw: string): ThreeSentenceIntroAnalysis {
  const s = normalizeText(raw);
  return {
    hasFirstPersonI: /\bI(?:\s+am|'m)\b/.test(s),
    hasLowercaseI: /(?:^|[\s.!?,;:])i(?:\s+am|'m)\b/.test(s),
    hasMySister: /\bmy\s+sister(?:\s+is|'s)\b/i.test(s),
    hasWePlural: /\bwe(?:\s+are|'re)\b/i.test(s),
    hasBeAgreementError: detectBeAgreementError(s),
    hasItsError: detectItsMissingApostrophe(s),
  };
}

export interface ContractionAndPositionAnalysis {
  readonly hasValidContraction: boolean;
  readonly hasItsError: boolean;
  readonly hasValidPositionRule: boolean;
  readonly hasSubjectAfterVerbPrep: boolean;
  readonly hasSingularAfterMany: boolean;
  readonly hasBeAgreementError: boolean;
  readonly wordCount: number;
}

/** تحلیل بخش دوم بازیابی `g7-1-2`: مخفف دقیق `to be` + یکی از قواعد جایگاه صفحه ۴۸ */
export function analyzeContractionAndPosition(raw: string): ContractionAndPositionAnalysis {
  const s = normalizeText(raw);
  const hasSingularAfterMany = detectSingularAfterMany(s);
  const hasSubjectAfterVerbPrep = detectSubjectPronounAfterVerbOrPrep(s);
  const hasManyPlural =
    /\bmany\s+(?:[a-z]+\s+)?(?:people|children|men|women|[a-z]{2,}s)\b/i.test(s) && !hasSingularAfterMany;
  const hasObjectPronoun =
    /\b(?:tell|call|help|see|meet|like|ask|give|visit|know|to|with|for|about|from)\s+(?:me|him|her|us|them)\b/i.test(s) &&
    !hasSubjectAfterVerbPrep;

  return {
    hasValidContraction: /\b(?:I'm|You're|He's|She's|It's|We're|They're|Let's)\b/i.test(s),
    hasItsError: detectItsMissingApostrophe(s),
    hasValidPositionRule: hasManyPlural || hasObjectPronoun,
    hasSubjectAfterVerbPrep,
    hasSingularAfterMany,
    hasBeAgreementError: detectBeAgreementError(s),
    wordCount: s ? s.split(/\s+/).length : 0,
  };
}
