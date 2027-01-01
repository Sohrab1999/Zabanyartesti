/**
 * منبع حقیقت واحد و تحلیلگر خالص آفلاین مبحث [g12-1-4] (`grade-12:g12-1-4`):
 * ۷ حرف ربط همپایه‌ساز (`FANBOYS`)، ۶ حرف ربط جفتی (`Correlative Conjunctions`)،
 * ۳ ربط‌دهندهٔ تضاد غیرمستقیم (`though, even though, although`) و تشخیص ۵ خطای سند بالادستی.
 */

export const FANBOYS_7 = ["for", "and", "nor", "but", "or", "yet", "so"] as const;

export const CORRELATIVE_PAIRS_6 = [
  "both ... and",
  "whether ... or",
  "either ... or",
  "neither ... nor",
  "not ... but",
  "not only ... but also",
] as const;

export const CONTRAST_SUBORDINATORS_3 = ["although", "though", "even though"] as const;

export type ConjunctionRetrievalAxis = "so-for-compound" | "nor-inversion" | "correlative-yet-although";

const AUX_RE = "(?:do|does|did|am|is|are|was|were|have|has|had|can|could|will|would|shall|should|may|might|must)";
const SUBJ_PRON_RE = "(?:i|you|he|she|it|we|they)";
const NEG_CUE_RE = /\b(?:n't|not|never|no|none|nothing|nobody|neither|hardly|seldom|rarely|scarcely)\b|n't\b/i;

const SO_FOR_SWAP_PATTERNS: readonly RegExp[] = [
  /\b(?:upset|heavy|sick|tired|late|sad|angry|stayed\s+home|went\s+to\s+bed|failed)\b[^.?!]{0,35},\s*so\s+(?:he|she|it|they|we|i)\s+(?:had\s+lost|has\s+too\s+many|was\s+sick|were\s+sick|missed|forgot|didn't\s+study)\b/i,
  /\b(?:studied\s+a\s+lot|very\s+long|very\s+hungry|was\s+sick|was\s+tired|were\s+hurting|not\s+comfortable|doesn't\s+like\s+fast\s+food)\b[^.?!]{0,35},\s*for\s+(?:he|she|it|they|we|i)\s+(?:passed|took|ate|stayed|went|made|rarely|doesn't\s+eat)\b/i,
];

const CORRELATIVE_MISMATCH_PATTERNS: readonly RegExp[] = [
  /\bneither\b[^.?!,;]{1,45}\b(?:or|and)\b/i,
  /\beither\b[^.?!,;]{1,45}\b(?:nor|and)\b/i,
  /\bboth\b[^.?!,;]{1,45}\b(?:or|nor)\b/i,
  /\bwhether\b[^.?!,;]{1,40}\bnor\b/i,
  /\bnot\s+only\b[^.?!]{1,45}(?:\band\s+also\b|,\s*and\b)/i,
];

const COMMA_AFTER_FANBOYS_RE = /(?<!,)\s+(?:for|and|nor|but|or|yet|so),\s+[a-z]/i;
const ALTHOUGH_WITH_BUT_RE = /\b(?:even\s+though|although|though)\b[^.?!]{2,110}\bbut\b/i;
const NOR_SUBJ_BEFORE_VERB_RE = new RegExp(`\\bnor\\s+${SUBJ_PRON_RE}\\s+[a-z']+`, "i");
const NOR_MAIN_VERB_BEFORE_SUBJ_RE = new RegExp(`\\bnor\\s+(?!${AUX_RE}\\b)[a-z]+\\s+${SUBJ_PRON_RE}\\b`, "i");
const NOR_VALID_INVERSION_RE = new RegExp(`,\\s*nor\\s+${AUX_RE}\\s+(?:${SUBJ_PRON_RE}|[a-z]{2,})\\s+[a-z]+`, "i");

const VALID_CORRELATIVE_PATTERNS: readonly RegExp[] = [
  /\bboth\b[^.?!]{1,50}\band\b/i,
  /\beither\b[^.?!]{1,50}\bor\b/i,
  /\bneither\b[^.?!]{1,50}\bnor\b/i,
  /\bwhether\b[^.?!]{1,55}\bor\b/i,
  /\bnot\s+only\b[^.?!]{1,55}\bbut(?:\s+also)?\b/i,
  /\bnot\s+(?:the\s+|a\s+|an\s+|only\s+)?[a-z]+[^.?!]{0,35},\s*but\b|\bnot\s+[a-z]+\s+but\b/i,
];

const SO_FOR_COMPOUND_RE = /\b[a-z']+\s+[a-z']+[^.?!]*,\s*(?:so|for)\s+[a-z']+\s+[a-z']+/i;
const YET_COMPOUND_RE = /\b[a-z']+\s+[a-z']+[^.?!]*,\s*yet\s+[a-z']+\s+[a-z']+/i;
const ALTHOUGH_CLAUSE_RE = /(?:^\s*(?:even\s+though|although|though)\s+[a-z']+[^,]{3,},\s*[a-z']+\s+[a-z']+|\b[a-z']+\s+[a-z']+[^.?!]{2,}\b(?:even\s+though|although|though)\s+[a-z']+\s+[a-z']+)/i;

const norm = (text: string): string => text.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim();

export function detectSoForSwap(text: string): string | null {
  const s = norm(text);
  for (const re of SO_FOR_SWAP_PATTERNS) {
    const m = s.match(re);
    if (m) return m[0].trim();
  }
  return null;
}

export function detectNorWithoutInversion(text: string): string | null {
  const s = norm(text);
  if (!/\bnor\b/i.test(s) || /\bneither\b/i.test(s)) return null;
  const m1 = s.match(NOR_SUBJ_BEFORE_VERB_RE);
  if (m1) return m1[0].trim();
  const m2 = s.match(NOR_MAIN_VERB_BEFORE_SUBJ_RE);
  if (m2) return m2[0].trim();
  const commaNorIdx = s.search(/,\s*nor\b/i);
  if (commaNorIdx > 0) {
    const firstClause = s.slice(0, commaNorIdx);
    if (!NEG_CUE_RE.test(firstClause)) return "positive-first-clause-before-nor";
  }
  return null;
}

export function detectCorrelativeMismatch(text: string): string | null {
  const s = norm(text);
  for (const re of CORRELATIVE_MISMATCH_PATTERNS) {
    const m = s.match(re);
    if (m) return m[0].trim();
  }
  if (/\bwhether\b/i.test(s) && !/\bor\b/i.test(s) && /\band\b/i.test(s)) {
    const m = s.match(/\bwhether\b[^.?!]{1,40}\band\b/i);
    if (m) return m[0].trim();
  }
  return null;
}

export function detectCommaAfterFanboys(text: string): string | null {
  const m = norm(text).match(COMMA_AFTER_FANBOYS_RE);
  return m ? m[0].trim() : null;
}

export function detectAlthoughWithBut(text: string): string | null {
  const m = norm(text).match(ALTHOUGH_WITH_BUT_RE);
  return m ? m[0].trim() : null;
}

export function detectValidConjunctionSentence(text: string, axis: ConjunctionRetrievalAxis): boolean {
  const s = norm(text);
  if (detectCommaAfterFanboys(s) || detectAlthoughWithBut(s)) return false;
  if (axis === "so-for-compound") {
    return SO_FOR_COMPOUND_RE.test(s) && !detectSoForSwap(s);
  }
  if (axis === "nor-inversion") {
    const idx = s.search(/,\s*nor\b/i);
    if (idx <= 0 || /\bneither\b/i.test(s)) return false;
    const firstClause = s.slice(0, idx);
    return NEG_CUE_RE.test(firstClause) && NOR_VALID_INVERSION_RE.test(s) && !detectNorWithoutInversion(s);
  }
  if (detectCorrelativeMismatch(s)) return false;
  return VALID_CORRELATIVE_PATTERNS.some((re) => re.test(s))
    || YET_COMPOUND_RE.test(s)
    || ALTHOUGH_CLAUSE_RE.test(s);
}
