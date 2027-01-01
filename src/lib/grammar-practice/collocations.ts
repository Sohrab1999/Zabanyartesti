/**
 * واژگان‌نامهٔ خالص و تحلیلگر آفلاین ۸۳ هم‌آیندی پایه دوازدهم (`grade-12:g12-1-3` — صفحات ۱۶ و ۱۷).
 * منبع حقیقت واحد برای ۴ دستهٔ ساختاری، ۴ جفت دوصورتی چاپی/استاندارد، ۴ جفت مترادف جدول و تشخیص ۴ الگوی خطا.
 */

export const VERB_NOUN_COLLOCATIONS_32: readonly string[] = [
  "bake a cake", "follow a rule", "produce / make a movie", "board a plane",
  "tell / narrate a story", "burst into tears", "text a message", "catch a flu",
  "make a mistake", "make a noise", "pay attention to", "hold a game",
  "pack for a trip", "take temperature", "take photos", "do homework / exercise / experiment",
  "spare no pain", "exchange money", "take turn", "read a newspaper",
  "light a lamp", "make a dialogue", "pay toll", "make a voyage",
  "lose / gain weight", "have access to", "find a solution", "attend a program",
  "pump blood", "meet the needs", "put emphasis on sth", "make a suggestion",
];

export const ADJ_NOUN_COLLOCATIONS_17: readonly string[] = [
  "fast food", "geographical position / location", "smart phone", "recreational activities",
  "distinguished professor", "strong wind", "sore throat / eyes", "heavy rain / snow",
  "public transportation", "balanced diet", "quick meal", "national anthem",
  "native language ≠ foreign language", "running nose", "express train", "flat tire",
  "military parade",
];

export const NOUN_NOUN_COLLOCATIONS_15: readonly string[] = [
  "fire / police station", "health condition", "blood pressure", "heart attack",
  "family members", "registration form", "gift shop", "desert touring",
  "brain function", "baggage reclaim", "health advice", "travel agency",
  "sign language", "technology addict", "body organ",
];

export const PREP_FIXED_COLLOCATIONS_19: readonly string[] = [
  "not surprisingly", "put in order", "by means of", "be regarded as",
  "be rich in sth", "by accident", "by heart", "by the way",
  "grow old", "get depressed", "after a while", "feel happy",
  "forgive sb for sth", "hard of hearing", "sit on the sofa", "feel well",
  "all over / around the world", "at the turn of the year", "go abroad",
];

export const ALL_SOURCE_COLLOCATIONS_83: readonly string[] = [
  ...VERB_NOUN_COLLOCATIONS_32, ...ADJ_NOUN_COLLOCATIONS_17,
  ...NOUN_NOUN_COLLOCATIONS_15, ...PREP_FIXED_COLLOCATIONS_19,
];

export const TEXTBOOK_STANDARD_DUAL_PAIRS_4: ReadonlyArray<readonly [string, string]> = [
  ["catch a flu", "catch the flu"],
  ["take turn", "take turns"],
  ["running nose", "runny nose"],
  ["spare no pain", "spare no pains"],
];

export const TABLE_NATIVE_DUAL_PAIRS_4: ReadonlyArray<readonly [string, string]> = [
  ["produce a movie", "make a movie"],
  ["tell a story", "narrate a story"],
  ["geographical position", "geographical location"],
  ["all over the world", "around the world"],
];

export type CollocationRetrievalAxis = "verb-noun" | "adj-noun" | "prep-idiom";

const MAKE_DO_SWAP_RE =
  /\b(?:do|does|did|doing)\s+(?:(?:a|an|the|some|any|many)\s+)?(?:(?:big|serious|good|new|bad)\s+)?(?:mistake|mistakes|noise|noises|suggestion|suggestions|dialogue|dialogues|voyage|voyages)\b|\b(?:make|makes|made|making)\s+(?:my|your|his|her|our|their|the|some|an?)?\s*(?:homework|exercise|exercises|experiment|experiments)\b/i;

const INTENSIFIER_SWAP_RE =
  /\bstrong\s+(?:rain|snow)\b|\bheavy\s+wind\b|\bquick\s+food\b|\bfast\s+meal\b/i;

const LITERAL_PERSIAN_VERB_RE =
  /\b(?:get|gets|got|getting)\s+(?:a\s+|some\s+|many\s+|my|his|her|your)?\s*(?:photo|photos|temperature|turn|turns)\b|\b(?:give|gives|gave|giving)\s+(?:attention|a\s+toll|toll)\b|\b(?:ride|rides|rode|riding)\s+(?:a|the)\s+plane\b|\b(?:cook|cooks|cooked|cooking)\s+(?:a|the)\s+cake\b|\b(?:cry|cries|cried|crying)\s+into\s+tears\b|\b(?:do|does|did)\s+(?:a\s+)?(?:toll|game)\b/i;

const WRONG_PREP_RE =
  /\brich\s+(?:of|from|with|at)\b|\bemphasis\s+(?:in|at|about|of)\b|\b(?:with|from|in)\s+heart\b|\bforgive\s+\w+(?:\s+\w+)?\s+(?:about|from|of)\b|\baccess\s+(?:of|in|for|at)\b|\b(?:pay|pays|paid|paying)\s+attention\s+(?:in|on|at|for)\b|\bin\s+accident\b/i;

const VALID_VERB_NOUN_PATTERNS: readonly RegExp[] = [
  /\b(?:make|makes|made|making)\s+(?:(?:a|an|the|some|many)\s+)?(?:(?:big|serious|good|new|great|small)\s+)?(?:mistake|mistakes|noise|noises|suggestion|suggestions|dialogue|dialogues|voyage|voyages|movie|movies)\b/i,
  /\b(?:do|does|did|doing)\s+(?:my|your|his|her|our|their|the|some|a|an)?\s*(?:homework|exercise|exercises|experiment|experiments)\b/i,
  /\b(?:take|takes|took|taken|taking)\s+(?:my|your|his|her|our|their|the|some|many|a)?\s*(?:photo|photos|temperature|turn|turns)\b/i,
  /\b(?:pay|pays|paid|paying)\s+(?:close\s+|full\s+|more\s+)?(?:attention\s+to|toll|the\s+toll)\b/i,
  /\b(?:bake|bakes|baked|baking)\s+(?:a|the|some)?\s*cake\b|\b(?:follow|follows|followed|following)\s+(?:a|the)?\s*rules?\b/i,
  /\b(?:produce|produces|produced|producing)\s+(?:a|the)?\s*movies?\b|\b(?:board|boards|boarded|boarding)\s+(?:a|the)?\s*planes?\b/i,
  /\b(?:tell|tells|told|telling|narrate|narrates|narrated)\s+(?:a|the|some)?\s*(?:story|stories)\b|\bburst(?:s|ing)?\s+into\s+tears\b/i,
  /\b(?:text|texts|texted)\s+(?:a|the)?\s*messages?\b|\b(?:catch|catches|caught)\s+(?:a|the)\s+flu\b|\b(?:hold|holds|held)\s+(?:a|the)?\s*games?\b/i,
  /\b(?:pack|packs|packed|packing)\s+for\s+(?:a|the|our|my|his|her)\s+trip\b|\b(?:exchange|exchanges|exchanged)\s+(?:some\s+)?money\b/i,
  /\b(?:read|reads|reading)\s+(?:a|the)\s+newspapers?\b|\b(?:light|lights|lit)\s+(?:a|the)\s+lamps?\b/i,
  /\b(?:lose|loses|lost|gain|gains|gained)\s+(?:some\s+)?weight\b|\b(?:have|has|had)\s+access\s+to\b/i,
  /\b(?:find|finds|found)\s+(?:a|the)\s+solutions?\b|\b(?:attend|attends|attended)\s+(?:a|the)\s+programs?\b/i,
  /\b(?:pump|pumps|pumped)\s+blood\b|\b(?:meet|meets|met)\s+(?:the|our|their)\s+needs\b|\b(?:put|puts|putting)\s+emphasis\s+on\b/i,
  /\b(?:spare|spares|spared|sparing)\s+no\s+(?:pain|pains|effort|efforts)\b/i,
];

const VALID_ADJ_NOUN_PATTERNS: readonly RegExp[] = [
  /\bheavy\s+(?:rain|snow)\b|\bstrong\s+winds?\b|\bfast\s+food\b|\bquick\s+meals?\b/i,
  /\bsore\s+(?:throat|eyes)\b|\bbalanced\s+diet\b|\b(?:running|runny)\s+nose\b|\bflat\s+tires?\b/i,
  /\bexpress\s+trains?\b|\bsmart\s+phones?\b|\bdistinguished\s+professors?\b|\bpublic\s+transportation\b/i,
  /\bnational\s+anthem\b|\b(?:native|foreign)\s+languages?\b|\brecreational\s+activities\b/i,
  /\bgeographical\s+(?:position|location)\b|\bmilitary\s+parades?\b|\b(?:fire|police)\s+stations?\b/i,
  /\bhealth\s+(?:condition|advice)\b|\bblood\s+pressure\b|\bheart\s+attacks?\b|\bfamily\s+members?\b/i,
  /\bregistration\s+forms?\b|\bgift\s+shops?\b|\bdesert\s+touring\b|\bbrain\s+function\b/i,
  /\bbaggage\s+reclaim\b|\btravel\s+agenc(?:y|ies)\b|\bsign\s+language\b|\btechnology\s+addicts?\b|\bbody\s+organs?\b/i,
];

const VALID_PREP_IDIOM_PATTERNS: readonly RegExp[] = [
  /\bby\s+(?:means\s+of|accident|heart|the\s+way)\b|\bnot\s+surprisingly\b|\bafter\s+a\s+while\b/i,
  /\bput\s+(?:\w+\s+){0,3}in\s+order\b|\b(?:is|are|was|were|be|been)\s+regarded\s+as\b/i,
  /\b(?:is|are|was|were|be|been)\s+rich\s+in\b|\bforgive\s+\w+(?:\s+\w+)?\s+for\b/i,
  /\bhard\s+of\s+hearing\b|\b(?:sit|sits|sat|sitting)\s+on\s+the\s+sofa\b|\b(?:go|goes|went|gone|going)\s+abroad\b/i,
  /\b(?:all\s+over|around)\s+the\s+world\b|\bat\s+the\s+turn\s+of\s+the\s+year\b/i,
  /\b(?:grow|grows|grew|grown|growing)\s+old\b|\b(?:get|gets|got|getting)\s+depressed\b|\b(?:feel|feels|felt|feeling)\s+(?:happy|well)\b/i,
  /\b(?:pay|pays|paid|paying)\s+(?:close\s+|full\s+|more\s+)?attention\s+to\b|\b(?:have|has|had)\s+access\s+to\b|\b(?:put|puts|putting)\s+emphasis\s+on\b/i,
];

const firstMatch = (text: string, re: RegExp): string | undefined => text.match(re)?.[0];

export const detectMakeDoSwap = (text: string): string | undefined => firstMatch(text, MAKE_DO_SWAP_RE);
export const detectIntensifierSwap = (text: string): string | undefined => firstMatch(text, INTENSIFIER_SWAP_RE);
export const detectLiteralPersianVerb = (text: string): string | undefined => firstMatch(text, LITERAL_PERSIAN_VERB_RE);
export const detectWrongCollocationPrep = (text: string): string | undefined => firstMatch(text, WRONG_PREP_RE);

export function detectValidCollocationSentence(text: string, axis: CollocationRetrievalAxis): boolean {
  const patterns = axis === "verb-noun"
    ? VALID_VERB_NOUN_PATTERNS
    : axis === "adj-noun"
      ? VALID_ADJ_NOUN_PATTERNS
      : VALID_PREP_IDIOM_PATTERNS;
  return patterns.some((re) => re.test(text));
}
