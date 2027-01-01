/**
 * منطق دامنهٔ مبحث [g8-3-2] — بیان توانایی‌ها (Expressing Abilities).
 * منطبق با صفحهٔ ۳۴ کتاب پایه هشتم (src/data/grade-8/grammar.ts خطوط ۵۱۰–۵۵۰).
 * خالص TypeScript و ۱۰۰٪ آفلاین؛ بدون React/DOM.
 */

export const TEXTBOOK_G8_3_2_EXAMPLES = [
  "I am good at drawing.",
  "He is good at taking photos.",
  "I can draw.",
  "He can take photos.",
  "They can play basketball.",
] as const;

const ABILITY_VERBS =
  "(?:draw|take|play|swim|speak|cook|type|sing|read|write|ride|run|dance|paint|drive)";

function cleanEn(text: string): string {
  return text.trim().replace(/[’`]/g, "'");
}

export function detectBaseVerbAfterGoodAtError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    new RegExp(`\\bgood\\s+at\\s+(?:to\\s+)?${ABILITY_VERBS}(?:s|es)?\\b`, "i").test(s) ||
    /\bgood\s+at\s+(?:takeing|swiming|runing|writeing)\b/i.test(s)
  );
}

export function detectIngOrToOrSAfterCanError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\bcans\b/i.test(s) ||
    /\bcan\s+to\s+[a-z]{2,}\b/i.test(s) ||
    /\bcan\s+[a-z]{2,}ing\b/i.test(s) ||
    new RegExp(
      `\\bcan\\s+(?:draws|takes|plays|swims|speaks|cooks|types|sings|reads|writes|rides|runs)\\b`,
      "i",
    ).test(s)
  );
}

export function detectMissingBeBeforeGoodAtError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return (
    /\b(?:i|you|he|she|it|we|they|ali|sara|reza|maryam|my\s+(?:friend|brother|sister))\s+good\s+(?:at|in|on)\b/i.test(
      s,
    ) || /^good\s+at\s+[a-z]+ing\b/i.test(s)
  );
}

export function detectWrongPrepositionAfterGoodError(text: string): boolean {
  const s = cleanEn(text);
  if (!s) return false;
  return /\bgood\s+(?:in|on|for|with|to)\s+[a-z]{2,}/i.test(s);
}

export interface G832CanAnalysis {
  hasSubjectAndCan: boolean;
  hasBaseVerbAfterCan: boolean;
  hasNoCanErrors: boolean;
}

export function analyzeG832CanAbility(text: string): G832CanAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasSubjectAndCan: false, hasBaseVerbAfterCan: false, hasNoCanErrors: false };
  }
  const hasSubjectAndCan = /^(?:i|he|she|we|they|you|[a-z]+)\s+can\b/i.test(s) && !/\bcans\b/i.test(s);
  const canErr = detectIngOrToOrSAfterCanError(s);
  const hasBaseVerbAfterCan =
    hasSubjectAndCan &&
    !canErr &&
    /\bcan\s+(?!to\b)[a-z]{2,}(?:\s+[a-z]{2,})*[.!?]?$/i.test(s);
  const hasNoCanErrors =
    !canErr &&
    !detectWrongPrepositionAfterGoodError(s) &&
    !detectBaseVerbAfterGoodAtError(s);
  return { hasSubjectAndCan, hasBaseVerbAfterCan, hasNoCanErrors };
}

export interface G832GoodAtAnalysis {
  hasBeBeforeGoodAt: boolean;
  hasGoodAtPreposition: boolean;
  hasGerundVerbIng: boolean;
}

export function analyzeG832GoodAtAbility(text: string): G832GoodAtAnalysis {
  const s = cleanEn(text);
  if (!s) {
    return { hasBeBeforeGoodAt: false, hasGoodAtPreposition: false, hasGerundVerbIng: false };
  }
  const missingBe = detectMissingBeBeforeGoodAtError(s);
  const wrongPrep = detectWrongPrepositionAfterGoodError(s);
  const baseErr = detectBaseVerbAfterGoodAtError(s);
  const hasBeBeforeGoodAt =
    !missingBe && /\b(?:i\s+am|i'm|(?:he|she|it|[a-z]+)\s+is|(?:you|we|they)\s+are)\s+good\b/i.test(s);
  const hasGoodAtPreposition = !wrongPrep && /\bgood\s+at\b/i.test(s);
  const hasGerundVerbIng =
    !baseErr && /\bgood\s+at\s+[a-z]{2,}ing\b/i.test(s);
  return { hasBeBeforeGoodAt, hasGoodAtPreposition, hasGerundVerbIng };
}
