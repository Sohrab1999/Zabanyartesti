/**
 * تحلیلگر خالص ساختار پاراگراف انگلیسی برای مبحث [g12-2-3] (`grade-12:g12-2-3` — پاراگراف‌نویسی، درس ۲ و ۳).
 * پوشش کامل ۳ جزء پاراگراف، ۳ ویژگی پاراگراف خوب، ۵ ابزار ارتباط معنایی (`Coherence`)،
 * ۴ کد خطای سند بالادستی و اعتبارسنجی آفلاینِ ۳ محور بازیابی بدون وابستگی به React/DOM/LLM.
 */

export const PARAGRAPH_PARTS_3 = [
  "Topic Sentence",
  "Supporting Sentences",
  "Concluding Sentence",
] as const;

export const PARAGRAPH_QUALITIES_3 = [
  "Completeness",
  "Unity",
  "Coherence",
] as const;

export const COHERENCE_TOOLS_5 = [
  "Keyword repetition",
  "Pronouns, synonyms, and definite article 'the'",
  "Parallelism",
  "Logical order",
  "Linking words and transitions",
] as const;

export const CONCLUDING_SIGNALS = [
  "all in all",
  "in conclusion",
  "indeed",
  "to sum up",
  "in summary",
  "in short",
] as const;

export const SUPPORT_TRANSITIONS = [
  "first of all",
  "first",
  "the most important",
  "in addition",
  "the second",
  "another",
  "the third",
  "for example",
  "for instance",
  "therefore",
  "moreover",
  "furthermore",
  "this allows",
  "that way",
] as const;

const norm = (text: string): string => text.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
const wordCount = (text: string): number => norm(text).split(/\s+/).filter(Boolean).length;

const CONCLUDING_START_RE = /^(?:all\s+in\s+all|in\s+conclusion|indeed|to\s+sum\s+up|in\s+summary|in\s+short)\b[,:]?\s+/i;
const SUPPORT_CUE_RE = /\b(?:first\s+of\s+all|first,|in\s+addition|for\s+example|for\s+instance|another\s+(?:important\s+)?(?:reason|quality|feature|characteristic|point)|the\s+(?:most\s+important|second|third)\b|therefore|moreover|furthermore|as\s+a\s+result|this\s+allows|that\s+way|such\s+as)\b/i;
const DETAIL_START_RE = /^(?:for\s+example|for\s+instance|first\s+of\s+all|in\s+addition|another\s+|the\s+(?:second|third)\b|in\s+conclusion|all\s+in\s+all|to\s+sum\s+up|indeed)\b/i;
const NEW_INFO_IN_CONCLUSION_RE = /(?:all\s+in\s+all|in\s+conclusion|indeed|to\s+sum\s+up|in\s+summary|in\s+short)[^.?!]*(?:\balso\s+has\b|\banother\s+new\b|\bnew\s+(?:reason|fact|point|idea|topic)\b|\bmuseums?\b|\brestaurants?\b|\bdiamonds?\b|\bfor\s+example\b|\bfor\s+instance\b)/i;
const UNITY_OFFTOPIC_RE = /\b(?:silver\s+is\s+also\s+used|spoons\s+and\s+forks|old\s+museums\s+and\s+delicious|traditional\s+restaurants|football\s+is\s+played|many\s+tourists\s+enjoy\s+skiing)\b/i;
const ORDER_REVERSAL_RE = /(?:\b(?:all\s+in\s+all|in\s+conclusion)\b[^.?!]*[.?!]\s*(?:first\s+of\s+all|the\s+second|the\s+third)|\bthe\s+third\b[^.?!]*[.?!]\s*(?:first\s+of\s+all|the\s+most\s+important|the\s+second)|\bnot\s+only\s+for\s+its\s+beauty\s+but\s+also\s+because\s+it\s+is\s+useful\b)/i;
const TOPIC_CONTROL_RE = /\b(?:important|main|major|key|several|two|three|four|many|reasons?|qualit(?:y|ies)|features?|characteristics?|benefits?|advantages?|disadvantages?|problems?|ways?|factors?|necessary|prized|essential|useful|harmful|prefer|because\s+of|makes?\s+[a-z]+\s+(?:great|good|bad|useful|important|special))\b/i;
const HAS_VERB_RE = /\b(?:is|are|was|were|has|have|had|can|should|will|would|do|does|did|like|love|prefer|causes?|creates?|allows?|remains?|prized|treasured|necessary|wastes?|acts?|wear|needs?|[a-z]{3,}s|[a-z]{3,}ed)\b/i;

/** ۱) تشخیص آوردن اطلاعات یا دلیل جدید در جملهٔ نتیجه‌گیری (`g12-2-3-new-info-in-conclusion`) */
export function detectNewInfoInConclusion(text: string): string | null {
  const m = norm(text).match(NEW_INFO_IN_CONCLUSION_RE);
  return m ? m[0].trim() : null;
}

/** ۲) تشخیص مثال جزئی، جملهٔ انتقالی یا عبارت بیش‌ازحد کلی به‌جای جملهٔ موضوعی (`g12-2-3-too-broad-or-detail-as-topic`) */
export function detectDetailOrBroadAsTopic(text: string): string | null {
  const t = norm(text);
  const startMatch = t.match(DETAIL_START_RE);
  if (startMatch) return startMatch[0].trim();
  if (/^[a-z\s]+is\s+a\s+(?:city|metal|person|sport|country)\.?$/i.test(t)) return t;
  if (wordCount(t) < 5) return t || "too-short";
  return null;
}

/** ۳) تشخیص جملهٔ نامربوط ناقض پیوستگی (`g12-2-3-unity-violation-missed`) */
export function detectUnityViolation(text: string): string | null {
  const m = norm(text).match(UNITY_OFFTOPIC_RE);
  return m ? m[0].trim() : null;
}

/** ۴) تشخیص ناهماهنگی ترتیب منطقی یا شکست موازنه (`g12-2-3-coherence-order-error`) */
export function detectCoherenceOrderError(text: string): string | null {
  const m = norm(text).match(ORDER_REVERSAL_RE);
  return m ? m[0].trim() : null;
}

export type ParagraphAxis = "topic-sentence" | "supporting-coherence" | "concluding-sentence";

/** اعتبارسنجی آفلاین جملهٔ تولیدی دانش‌آموز در یکی از ۳ محور بازیابی پاراگراف‌نویسی */
export function detectValidParagraphSentence(text: string, axis: ParagraphAxis): boolean {
  const t = norm(text);
  if (wordCount(t) < 6 || !HAS_VERB_RE.test(t)) return false;

  if (axis === "topic-sentence") {
    if (detectDetailOrBroadAsTopic(t) || detectUnityViolation(t)) return false;
    return TOPIC_CONTROL_RE.test(t);
  }
  if (axis === "supporting-coherence") {
    if (CONCLUDING_START_RE.test(t) || detectUnityViolation(t) || detectCoherenceOrderError(t)) return false;
    return SUPPORT_CUE_RE.test(t);
  }
  if (detectNewInfoInConclusion(t) || detectUnityViolation(t) || detectCoherenceOrderError(t)) return false;
  return CONCLUDING_START_RE.test(t);
}
