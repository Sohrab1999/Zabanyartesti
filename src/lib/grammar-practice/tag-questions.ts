/**
 * واژگان‌نامهٔ خالص و تحلیلگر آفلاین عبارات الحاق (Tag Questions — پایه دوازدهم، `g12-1-2`، صفحات ۳۹ تا ۴۲).
 * منبع حقیقت واحد برای ۱۲ قید منفی‌ساز، ۸ ضمیر نامشخص انسان، ۴ ضمیر غیرانسان، ۶ فعل ذهنی، ۴ تگ امری مثبت و ۶ خطای کلیدی.
 */

export const SEMI_NEGATIVE_ADVERBS_12: ReadonlySet<string> = new Set([
  "few", "little", "rarely", "barely", "seldom", "nor",
  "none", "no", "neither", "scarcely", "never", "hardly",
]);

export const HUMAN_INDEFINITE_PRONOUNS_8: ReadonlySet<string> = new Set([
  "somebody", "someone", "everybody", "everyone", "anybody", "anyone", "nobody", "no one",
]);

export const NEGATIVE_HUMAN_INDEFINITE_2: ReadonlySet<string> = new Set(["nobody", "no one"]);

export const NONHUMAN_INDEFINITE_PRONOUNS_4: ReadonlySet<string> = new Set([
  "something", "everything", "anything", "nothing",
]);

export const MENTAL_VERBS_6: ReadonlySet<string> = new Set([
  "hear", "think", "believe", "suppose", "feel", "know",
]);

export const POSITIVE_IMPERATIVE_TAGS_4: readonly string[] = [
  "won't you", "will you", "would you", "could you",
];

export interface TagQuestionParts {
  readonly main: string;
  readonly tag: string;
  readonly rawTag: string;
  readonly hasQuestionMark: boolean;
}

const SMART_APOS_RE = /[’‘`´ʼ]/g;
const UNCONTRACTED_NOT_RE = /\b(am|is|are|was|were|do|does|did|have|has|had|will|would|can|could|shall|should|may|might|must)\s+not\b/i;
const SEMI_NEG_MAIN_RE = /(?<!\ba\s)\b(few|little)\b|\b(rarely|barely|seldom|nor|none|no|neither|scarcely|never|hardly|nobody|no one|nothing)\b/i;
const HUMAN_INDEF_RE = /\b(somebody|someone|everybody|everyone|anybody|anyone|nobody|no one)\b/i;
const NONHUMAN_INDEF_RE = /\b(something|everything|anything|nothing)\b/i;
const NEG_TAG_RE = /\b(?:aren't|isn't|wasn't|weren't|don't|doesn't|didn't|haven't|hasn't|hadn't|won't|wouldn't|can't|couldn't|shan't|shouldn't|mustn't|mightn't|amn't|ain't)\b|\bnot\b/i;
const POS_AUX_RE = /^(am|is|are|was|were|do|does|did|have|has|had|will|would|can|could|shall|should|may|might|must)\s+(i|you|he|she|it|we|they|there)$/i;
const NEG_AUX_RE = /^(aren't|isn't|wasn't|weren't|don't|doesn't|didn't|haven't|hasn't|hadn't|won't|wouldn't|can't|couldn't|shan't|shouldn't|mustn't)\s+(i|you|he|she|it|we|they|there)$/i;
const HAVE_MAIN_RE = /\b(have|has|had)\s+(?:to\b|a\b|an\b|the\b|my\b|your\b|his\b|her\b|our\b|their\b|some\b|any\b|many\b|much\b|dinner\b|lunch\b|breakfast\b|coffee\b|tea\b|time\b|fun\b|money\b|car\b|watch\b|exam\b|class\b|problem\b)/i;
const HAVE_AUX_PP_RE = /\b(have|has|had|haven't|hasn't|hadn't|'ve|'s)\s+(?:already\s+|just\s+|never\s+|ever\s+|not\s+)?(caught|arrived|visited|left|finished|done|been|seen|written|gone|eaten|broken|built|made|sent|spoken|taken|given|known|read|studied|worked|played|watched|lived|cleaned|lost|found|bought|called|met|passed)\b/i;
const MENTAL_LEAD_RE = /^(i|we)\s+(?:'ve\s+heard|have\s+heard|hear|heard|think|believe|suppose|feel|know)\b/i;
const POS_IMPERATIVE_LEAD_RE = /^(?:please\s+)?(open|close|pass|help|turn|give|take|bring|come|sit|wait|listen|read|write|speak|stop|call|send|wash|clean|keep|show|tell|buy|make|be|shut|put|check|lock|answer|finish)\b/i;

export const normalizeTagText = (raw: string): string =>
  raw.replace(SMART_APOS_RE, "'").replace(/\s+/g, " ").trim();

export function extractTagQuestionParts(raw: string): TagQuestionParts | null {
  const norm = normalizeTagText(raw);
  const idx = norm.lastIndexOf(",");
  if (idx <= 0 || idx >= norm.length - 1) return null;
  const main = norm.slice(0, idx).trim();
  const rawTag = norm.slice(idx + 1).trim();
  const tag = rawTag.replace(/\?+$/, "").trim();
  return main && tag ? { main, tag, rawTag, hasQuestionMark: /\?\s*$/.test(rawTag) } : null;
}

export function detectUncontractedNotInTag(raw: string): string | null {
  const parts = extractTagQuestionParts(raw);
  const match = (parts ? parts.tag : normalizeTagText(raw)).match(UNCONTRACTED_NOT_RE);
  return match ? match[0] : null;
}

export function detectAmntOrIsntForIAm(raw: string): string | null {
  const parts = extractTagQuestionParts(raw);
  const target = parts ? parts.tag : normalizeTagText(raw).replace(/\?+$/, "").trim();
  if (/^(amn't|am not|isn't|is not|ain't)\s+i$/i.test(target) && (!parts || /\b(i am|i'm)\b/i.test(parts.main))) {
    return target;
  }
  return null;
}

export function detectDoubleNegativeWithSemiNeg(raw: string): string | null {
  const parts = extractTagQuestionParts(raw);
  return parts && SEMI_NEG_MAIN_RE.test(parts.main) && NEG_TAG_RE.test(parts.tag) ? parts.tag : null;
}

export function detectSingularTagForHumanIndefinite(raw: string): string | null {
  const parts = extractTagQuestionParts(raw);
  if (!parts || !HUMAN_INDEF_RE.test(parts.main)) return null;
  if (/\b(he|she|it)\b/i.test(parts.tag) || /^(doesn't|does|isn't|is|wasn't|was|hasn't|has)\s+they$/i.test(parts.tag)) {
    return parts.tag;
  }
  return null;
}

export function detectHaveMainVsAuxTagError(raw: string): string | null {
  const parts = extractTagQuestionParts(raw);
  if (!parts || MENTAL_LEAD_RE.test(parts.main)) return null;
  if (HAVE_MAIN_RE.test(parts.main) && /^(have|haven't|has|hasn't|had|hadn't)\b/i.test(parts.tag)) return parts.tag;
  if (HAVE_AUX_PP_RE.test(parts.main) && /^(do|don't|does|doesn't|did|didn't)\b/i.test(parts.tag)) return parts.tag;
  return null;
}

export function detectLetsVsLetUsSwap(raw: string): string | null {
  const parts = extractTagQuestionParts(raw);
  if (!parts) return null;
  if (/^let's\b/i.test(parts.main) && !/^shall\s+we$/i.test(parts.tag)) return parts.tag;
  if (/^let\s+us\b/i.test(parts.main) && !/^will\s+you$/i.test(parts.tag)) return parts.tag;
  if (/^(don't|do not)\s+[a-z]+/i.test(parts.main) && !/^will\s+you$/i.test(parts.tag)) return parts.tag;
  return null;
}

export function detectValidPolarIndefTag(raw: string): boolean {
  const parts = extractTagQuestionParts(raw);
  if (!parts) return false;
  const { main, tag } = parts;
  if (/\b(i am not|i'm not)\b/i.test(main) && /^am\s+i$/i.test(tag)) return true;
  if (/\b(i am|i'm)\b/i.test(main) && !/\bnot\b/i.test(main) && /^aren't\s+i$/i.test(tag)) return true;
  if (/^there\b/i.test(main) && (POS_AUX_RE.test(tag) || NEG_AUX_RE.test(tag)) && /\bthere$/i.test(tag)) return true;
  if (SEMI_NEG_MAIN_RE.test(main) && POS_AUX_RE.test(tag)) {
    if (HUMAN_INDEF_RE.test(main)) return /\bthey$/i.test(tag);
    if (NONHUMAN_INDEF_RE.test(main)) return /\bit$/i.test(tag);
    return true;
  }
  if (HUMAN_INDEF_RE.test(main) && NEG_AUX_RE.test(tag) && /\bthey$/i.test(tag)) return true;
  if (NONHUMAN_INDEF_RE.test(main) && NEG_AUX_RE.test(tag) && /\bit$/i.test(tag)) return true;
  return false;
}

export function detectValidImpLetsTag(raw: string): boolean {
  const parts = extractTagQuestionParts(raw);
  if (!parts) return false;
  const { main, tag } = parts;
  if (/^let's\b/i.test(main)) return /^shall\s+we$/i.test(tag);
  if (/^let\s+us\b/i.test(main)) return /^will\s+you$/i.test(tag);
  if (/^(don't|do not)\s+[a-z]+/i.test(main)) return /^will\s+you$/i.test(tag);
  return POS_IMPERATIVE_LEAD_RE.test(main) && POSITIVE_IMPERATIVE_TAGS_4.includes(tag.toLowerCase());
}

export function detectValidHaveMentalTag(raw: string): boolean {
  const parts = extractTagQuestionParts(raw);
  if (!parts) return false;
  const { main, tag } = parts;
  if (MENTAL_LEAD_RE.test(main)) {
    return (POS_AUX_RE.test(tag) || NEG_AUX_RE.test(tag)) && !/\b(i|we)$/i.test(tag);
  }
  if (HAVE_MAIN_RE.test(main)) return /^(don't|doesn't|didn't)\s+(i|you|he|she|it|we|they)$/i.test(tag);
  if (HAVE_AUX_PP_RE.test(main)) return /^(haven't|hasn't|hadn't|have|has|had)\s+(i|you|he|she|it|we|they)$/i.test(tag);
  return false;
}
