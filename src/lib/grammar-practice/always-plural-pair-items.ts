/**
 * تحلیلگر خالص مبحث `[g7-5-1]` — اشیای دوقسمتی همیشه جمع (`Always-Plural Pair Items`, ص ۸۲ جزوه).
 * شامل فهرست عینی ۷ واژهٔ منبع، ۳ تشخیص‌گر خطا بدون مثبت کاذب روی a pair of / a glass و تحلیلگر بازیابی ۲بخشی.
 */

export interface PairItemTextbookEntry {
  readonly en: string;
  readonly fa: string;
}

export const TEXTBOOK_G7_5_1_PAIR_ITEMS: readonly PairItemTextbookEntry[] = [
  { en: "shoes", fa: "کفش‌ها" },
  { en: "sandals", fa: "صندل‌ها" },
  { en: "socks", fa: "جوراب‌ها" },
  { en: "gloves", fa: "دستکش‌ها" },
  { en: "glasses", fa: "عینک" },
  { en: "pants", fa: "شلوار" },
  { en: "trousers", fa: "شلوار" },
] as const;

export const G7_5_1_COLORS: readonly string[] = [
  "black",
  "blue",
  "brown",
  "white",
  "red",
  "green",
  "yellow",
  "gray",
  "grey",
  "orange",
  "pink",
  "purple",
] as const;

const PAIR_ITEM_PLURAL_PATTERN = "(?:shoes|sandals|socks|gloves|glasses|pants|trousers)";
const PAIR_ITEM_ANY_PATTERN =
  "(?:shoes|sandals|socks|gloves|glasses|pants|trousers|shoe|sandal|sock|glove|pant|trouser|glasse)";
const MODIFIER_WORD_PATTERN =
  "(?:black|blue|brown|white|red|green|yellow|gray|grey|orange|pink|purple|new|old|big|small|warm|nice|clean|cool|dark|light|long|short|my|your|his|her|our|their)";

const PAIR_OF_SUBJECT_RE = new RegExp(
  `\\b(?:a|one|this|that|my|your|his|her|the)\\s+pair\\s+of\\s+(?:${MODIFIER_WORD_PATTERN}\\s+)?${PAIR_ITEM_PLURAL_PATTERN}\\b`,
  "gi",
);

const SINGULAR_DET_WITH_PAIR_RE = new RegExp(
  `\\b(?:this|that)\\s+(?:${MODIFIER_WORD_PATTERN}\\s+)?${PAIR_ITEM_ANY_PATTERN}\\b`,
  "i",
);

const PAIR_WITH_SINGULAR_VERB_RE = new RegExp(
  `\\b${PAIR_ITEM_ANY_PATTERN}\\s+(?:is|isn't|isnt|was|wasn't|am)\\b`,
  "i",
);

const A_BEFORE_PAIR_ITEM_RE = new RegExp(
  `\\ban?\\s+(?:${MODIFIER_WORD_PATTERN}\\s+)?${PAIR_ITEM_ANY_PATTERN}\\b`,
  "i",
);

const DROPPED_S_OR_SES_RE =
  /\b(?:shoe|sandal|sock|glove|pant|trouser|glasse|shoeses|sandalses|sockses|gloveses|glasses?es|pantses|trouserses)\b/i;

const COLOR_RE = new RegExp(`\\b(?:${G7_5_1_COLORS.join("|")})\\b`, "i");

/** حذف امن عبارت «a pair of + پوشاک جمع» پیش از بررسی خطا تا جملهٔ سالم A pair of shoes is new. مثبت کاذب ندهد. */
function stripValidPairOfPhrases(text: string): string {
  return text.replace(PAIR_OF_SUBJECT_RE, " __pair_unit__ ");
}

/**
 * تشخیص خطای `g7-5-1-singular-verb-with-pair-item`:
 * به‌کاربردن فعل مفرد (`is / isn't / was / am`) یا صفت اشارهٔ مفرد (`this / that`) برای ۷ واژهٔ دوقسمتی
 * (به‌جز زمانی که هستهٔ عبارت واحد مفرد `a pair of` باشد).
 */
export function detectSingularVerbOrDetWithPairItemError(text: string): boolean {
  const cleaned = stripValidPairOfPhrases(text.trim());
  if (!cleaned) return false;
  return SINGULAR_DET_WITH_PAIR_RE.test(cleaned) || PAIR_WITH_SINGULAR_VERB_RE.test(cleaned);
}

/**
 * تشخیص خطای `g7-5-1-a-before-pair-item`:
 * آوردن `a / an` بلافاصله پیش از پوشاک دوقسمتی (یا شکل مفرد آن‌ها) بدون `pair of`.
 * عبارت‌های سالم `a pair of shoes` و `a glass of water` (لیوان) هرگز به‌عنوان خطا برچسب نمی‌خورند.
 */
export function detectABeforePairItemError(text: string): boolean {
  const cleaned = stripValidPairOfPhrases(text.trim());
  if (!cleaned) return false;
  return A_BEFORE_PAIR_ITEM_RE.test(cleaned);
}

/**
 * تشخیص خطای `g7-5-1-dropped-s`:
 * حذف `-s` پایانی یا ساخت جمع غلط `-ses` در بافت پوشاک دوقسمتی (`pant`, `trouser`, `shoe`, `glove`, `glasse`, `shoeses`).
 * واژهٔ `glass` (به‌معنای لیوان در `a glass of water`) به‌تنهایی مثبت کاذب ایجاد نمی‌کند.
 */
export function detectDroppedSOnPairItemError(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  return DROPPED_S_OR_SES_RE.test(trimmed);
}

export interface PairItemDescriptionAnalysis {
  readonly hasExactPluralTarget: boolean;
  readonly hasValidColor: boolean;
  readonly hasPluralAreAgreement: boolean;
}

/**
 * تحلیلگر بازیابی ۲بخشی مبحث `g7-5-1`:
 * بررسی توصیف `gloves` یا `sandals` با یک صفت رنگ معتبر و فعل جمع `are` بدون خطای مفردسازی یا `a/an`.
 */
export function analyzePairItemDescription(
  text: string,
  targetItem: "gloves" | "sandals",
): PairItemDescriptionAnalysis {
  const trimmed = text.trim();
  const targetRe = targetItem === "gloves" ? /\bgloves\b/i : /\bsandals\b/i;
  const hasPluralTarget = targetRe.test(trimmed);
  const hasBadArticle = detectABeforePairItemError(trimmed);
  const hasDroppedS = detectDroppedSOnPairItemError(trimmed);
  const hasSingularError = detectSingularVerbOrDetWithPairItemError(trimmed);
  const hasAreVerb = /\b(?:are|aren't)\b/i.test(trimmed);

  return {
    hasExactPluralTarget: hasPluralTarget && !hasBadArticle && !hasDroppedS,
    hasValidColor: COLOR_RE.test(trimmed),
    hasPluralAreAgreement: hasAreVerb && !hasSingularError,
  };
}
