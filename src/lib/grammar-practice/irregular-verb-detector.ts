/**
 * موتور خالص و آفلاین تشخیص افعال بی‌قاعدهٔ باقاعده‌شده و خطای did/didn't + V2.
 * به‌طور مستقیم از جدول ۸۹ فعل `src/data/vision-one/irregular-verbs.ts` ساخته می‌شود.
 */

import { IRREGULAR_VERBS } from "../../data/vision-one/irregular-verbs";
import { normalizeApostrophesAndSpaces } from "./normalizer";

/** صورت‌هایی که در انگلیسی استاندارد پذیرفته‌شده یا واژهٔ واقعی غیرفعل هستند */
const ALLOWED_STANDARD_OR_REAL_WORDS = new Set([
  "bed", "seed", "showed", "burned", "dreamed", "learned", "hanged", "waked", "betted", "broadcasted",
]);

/** صفت‌های رایج با پسوند -ed تا پس از did/didn't با فعل گذشته اشتباه گرفته نشوند */
const ED_ADJECTIVES = new Set([
  "tired", "excited", "bored", "interested", "worried", "scared", "surprised",
  "married", "pleased", "confused", "crowded", "closed", "frightened", "disappointed", "exhausted",
]);

const DOUBLE_CONSONANT_BASES = new Set([
  "run", "swim", "sit", "get", "cut", "put", "hit", "shut", "let", "win", "begin", "forget",
]);

const EXTRA_REGULARIZED_FORMS = [
  "wented", "dranked", "ated", "boughted", "sawed", "tolded", "felled", "lefted", "losted", "gotted",
  "taked", "maked", "comed", "gived", "writed", "drived", "rided", "shaked", "chosed", "broked",
];

function buildIrregularIndexes() {
  const baseSet = new Set<string>();
  const pastSet = new Set<string>();
  const strictV2Set = new Set<string>();
  const regularizedSet = new Set<string>();

  for (const verb of IRREGULAR_VERBS) {
    const base = verb.base.trim().toLowerCase();
    const pastVariants = verb.past
      .split("/")
      .map((p) => p.trim().toLowerCase())
      .filter(Boolean);

    if (base !== "be") baseSet.add(base);

    for (const p of pastVariants) {
      if (p !== "was" && p !== "were") {
        pastSet.add(p);
        if (p !== base) strictV2Set.add(p);
      }
    }

    const candidates = [
      base.endsWith("e") ? `${base}d` : `${base}ed`,
      `${base}ed`,
    ];
    if (DOUBLE_CONSONANT_BASES.has(base)) {
      candidates.push(`${base}${base.slice(-1)}ed`);
    }
    if (base.endsWith("y") && !/[aeiou]y$/.test(base)) {
      candidates.push(`${base.slice(0, -1)}ied`);
    }
    for (const c of candidates) {
      if (!ALLOWED_STANDARD_OR_REAL_WORDS.has(c) && !pastVariants.includes(c)) {
        regularizedSet.add(c);
      }
    }
  }

  for (const extra of EXTRA_REGULARIZED_FORMS) {
    if (!ALLOWED_STANDARD_OR_REAL_WORDS.has(extra)) regularizedSet.add(extra);
  }

  return { baseSet, pastSet, strictV2Set, regularizedSet };
}

const INDEXES = buildIrregularIndexes();

export const IRREGULAR_BASE_SET: ReadonlySet<string> = INDEXES.baseSet;
export const IRREGULAR_PAST_SET: ReadonlySet<string> = INDEXES.pastSet;
export const REGULARIZED_IRREGULAR_SET: ReadonlySet<string> = INDEXES.regularizedSet;

const REGULARIZED_ALT = Array.from(INDEXES.regularizedSet).sort((a, b) => b.length - a.length).join("|");
const STRICT_V2_ALT = Array.from(INDEXES.strictV2Set).sort((a, b) => b.length - a.length).join("|");

/** الگوی تشخیص افعال بی‌قاعدهٔ باقاعده‌شده (مانند eated, drinked, goed, buyed) */
export const REGULARIZED_IRREGULAR_PATTERN = new RegExp(`\\b(?:${REGULARIZED_ALT})\\b`, "i");

/** الگوی تشخیص did/didn't همراه با شکل دوم فعل بی‌قاعده (مانند did drank, didn't went) */
export const DID_WITH_IRREGULAR_V2_PATTERN = new RegExp(
  `\\b(?:did|didn't|did not)\\s+(?:(?:i|you|he|she|it|we|they|[a-z]{2,15})\\s+){0,2}(?:${STRICT_V2_ALT})\\b`,
  "i",
);

const DID_WITH_ED_RE =
  /\b(?:did|didn't|did not)\s+(?:(?:i|you|he|she|it|we|they|my\s+\w+|the\s+\w+|[a-z]{2,15})\s+){0,2}([a-z]{3,}ed)\b/gi;

function tokenizeWords(text: string): string[] {
  return normalizeApostrophesAndSpaces(text).toLowerCase().match(/[a-z']+/g) ?? [];
}

/** یافتن افعال بی‌قاعدهٔ باقاعده‌شده در متن */
export function findRegularizedIrregulars(text: string): string[] {
  return tokenizeWords(text).filter((w) => INDEXES.regularizedSet.has(w));
}

/** تشخیص آوردن V2 یا فعل -ed پس از did / didn't (بدون خطای کاذب روی صفت‌های -ed مانند tired) */
export function hasDidWithPastVerb(text: string): boolean {
  const cleaned = normalizeApostrophesAndSpaces(text).toLowerCase();
  if (DID_WITH_IRREGULAR_V2_PATTERN.test(cleaned)) return true;

  DID_WITH_ED_RE.lastIndex = 0;
  let match: RegExpExecArray | null = DID_WITH_ED_RE.exec(cleaned);
  while (match !== null) {
    const verb = match[1]!;
    if (!ED_ADJECTIVES.has(verb)) return true;
    match = DID_WITH_ED_RE.exec(cleaned);
  }
  return false;
}

/** یافتن افعال بی‌قاعده‌ای که به شکل دوم (V2) در جمله به کار رفته‌اند */
export function findIrregularPastVerbsUsed(text: string): string[] {
  return tokenizeWords(text).filter((w) => INDEXES.pastSet.has(w));
}

/** یافتن افعال بی‌قاعده‌ای که به شکل ساده (V1) در جمله به کار رفته‌اند */
export function findIrregularBaseVerbsUsed(text: string): string[] {
  return tokenizeWords(text).filter((w) => INDEXES.baseSet.has(w));
}
