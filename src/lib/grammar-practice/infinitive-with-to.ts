/**
 * منبع حقیقت واحد و آفلاین برای مبحث `grade-11:g11-3-3` (مصدر با `to` — صفحات ۹۷ تا ۹۹).
 * شامل جدول ۲۷ صفت ص ۹۷، ۱۲ فعل دوحالتهٔ نکتهٔ ۷ و توابع خالص تشخیص خطاهای ساختاری.
 */

export const INFINITIVE_ADJECTIVES_27: readonly string[] = [
  "happy", "sorry", "afraid", "forbidden", "safe", "glad", "anxious", "surprised",
  "suitable", "lucky", "good", "easy", "proud", "important", "sad", "unhappy",
  "careful", "certain", "sure", "fortunate", "dangerous", "upset", "ready",
  "amazed", "ashamed", "willing", "difficult", "hard", "careless",
];

export const DUAL_FORM_VERBS_12: readonly string[] = [
  "like", "love", "hate", "prefer", "intend", "need",
  "remember", "forget", "begin", "start", "continue", "stop",
];

export const PURPOSE_PHRASE_MARKERS: readonly string[] = [
  "in order to", "so as to", "in order not to", "so as not to",
];

export const PURPOSE_CLAUSE_MARKERS: readonly string[] = [
  "so that", "in order that",
];

const NOT_TO_ORDER_RE = /\b(?:to\s+not\s+[a-z]+|(?:don't|doesn't|didn't|do\s+not|does\s+not|did\s+not)\s+to\s+[a-z]+)\b/i;

const PREP_TO_GERUND_PREFIX_RE = /\b(?:look(?:s|ed|ing)?\s+forward|(?:am|is|are|was|were|get|got|getting)\s+used|object(?:s|ed)?|dedicated|committed|accustomed|addicted|in\s+addition)\s+to\s+[a-z]+ing\b/i;

const TO_CONJUGATED_RE = /\bto\s+(?:saw|went|bought|made|took|spoke|told|came|left|drank|read\s+yesterday|learned|studied|cleaned|helped|lived|locked|watched|worked|repaired|moved|lifted|answered|borrowed|passed|caught|goes|buys|makes|takes|speaks|tells|comes|leaves|drinks|learns|studies|cleans|helps|lives|locks|watches|works|repairs|moves|lifts|answers|borrows|passes|catches|sees|reads|runs|flies|drives|buys|living|taking|drinking|studying|buying|helping|going|smoking|cleaning|reading|learning|speaking|moving|lifting|leaving|telling|locking|watching|working|repairing|driving|walking|seeing|running|passing|catching|helping|protecting|answering|borrowing)\b/i;

const LET_TO_RE = /\b(?:let|lets|letting)\s+(?:me|him|her|us|them|you|(?:the|my|his|her|our|their)\s+\w+|ali|sara|reza|mina|raman|peter|hamid)\s+to\s+[a-z]+\b/i;

const MAKE_PERSON_TO_RE = /\b(?:make|makes|made|making)\s+(?:me|him|her|us|them|you|(?:the|my|his|her|our|their)\s+(?:students?|players?|children|kids?|boys?|girls?|workers?|people|friend|brother|sister|son|daughter|driver|team|class|employees?)|ali|sara|reza|mina|raman|peter|hamid)\s+to\s+[a-z]+\b/i;

const PASSIVE_MADE_TO_RE = /\b(?:am|is|are|was|were|been|being|get|got)\s+made\s+to\s+[a-z]{2,}\b/i;

const PURPOSE_PHRASE_WITH_CLAUSE_RE = /\b(?:in\s+order\s+(?:not\s+)?to|so\s+as\s+(?:not\s+)?to)\s+(?:i|he|she|we|they|you|it|my|his|her|our|their|the|ali|sara|reza|raman)\b/i;

const PURPOSE_CLAUSE_WITHOUT_SUBJECT_RE = /\b(?:so\s+that|in\s+order\s+that)\s+(?:to\s+)?(?:study|learn|buy|pass|catch|help|read|work|see|go|save|get|find|make|win|finish|visit|protect|clean|drink|eat|sleep|watch|hear|understand|arrive|reach|borrow|improve|answer|move|lift|leave)\b/i;

const ENOUGH_BEFORE_ADJ_RE = /\benough\s+(?:old|young|tall|short|strong|weak|rich|poor|fast|slow|smart|clever|big|small|heavy|light|hot|cold|warm|easy|hard|difficult|calm|good|brave|careful|safe|ready|high|wide|cheap|expensive|tired|late|early|polite|kind)\b/i;

const NOUN_BEFORE_ENOUGH_TO_RE = /\b(?:money|time|water|food|books|problems|space|room|energy|power|chairs|people|sleep|patience|experience|information|help|milk|bread|coffee|tea|sugar|tickets|friends)\s+enough\s+to\b/i;

const VALID_INF_TO_RE = /\b(?:not\s+)?to\s+(?!school\b|class\b|bed\b|work\b|paris\b|iran\b|shiraz\b|yazd\b|home\b|the\b|a\b|an\b|my\b|his\b|her\b|our\b|their\b|your\b|me\b|him\b|us\b|them\b|you\b)[a-z]{2,}\b/i;

const VALID_PURPOSE_CLAUSE_RE = /\b(?:so\s+that|in\s+order\s+that)\s+(?:i|he|she|we|they|you|it|(?:the|my|his|her|our|their)\s+\w+|ali|sara|reza|mina|raman|peter)\s+(?:can|could|will|would|may|might|won't|wouldn't|can't|couldn't)\s+[a-z]{2,}\b/i;

const VALID_PURPOSE_PHRASE_RE = /\b(?:in\s+order\s+(?:not\s+)?to|so\s+as\s+(?:not\s+)?to)\s+[a-z]{2,}\b/i;

const VALID_MAKE_LET_BARE_RE = /\b(?:make|makes|made|let|lets|letting)\s+(?:me|him|her|us|them|you|(?:the|my|his|her|our|their)\s+\w+|ali|sara|reza|mina|raman|peter|hamid)\s+(?!to\b)(?:[a-z]{2,})\b/i;

const VALID_MAKE_PRODUCT_TO_RE = /\b(?:make|makes|made)\s+(?:special\s+|new\s+|smart\s+)?(?:robots?|machines?|glasses|tools?|cars?|devices?|medicines?|bags?|shoes?|masks?|helmets?|clothes?)\s+to\s+[a-z]{2,}\b/i;

const VALID_HELP_RE = /\b(?:help|helps|helped|helping)\s+(?:me|him|her|us|them|you|(?:the|my|his|her|our|their)\s+\w+|ali|sara|reza|mina|raman|peter|hamid)\s+(?:to\s+)?[a-z]{2,}\b/i;

const STOP_GERUND_RE = /\b(?:stop|stops|stopped|stopping)\s+[a-z]{3,}ing\b/i;
const STOP_INF_RE = /\b(?:stop|stops|stopped|stopping)(?:\s+(?:for\s+a\s+\w+|here|there|by|briefly|on\s+(?:his|her|my|the)\s+way(?:\s+home)?|at\s+the\s+\w+))?\s+to\s+[a-z]{2,}\b/i;

const TOO_ENOUGH_VALID_RE = /\b(?:too\s+[a-z]+(?:\s+for\s+(?:me|him|her|us|them|you|\w+))?\s+to\s+[a-z]{2,}|(?:enough\s+[a-z]+|[a-z]+\s+enough)(?:\s+for\s+(?:me|him|her|us|them|you|\w+))?\s+to\s+[a-z]{2,})\b/i;

export function detectNotToOrderError(text: string): string | null {
  return text.match(NOT_TO_ORDER_RE)?.[0] ?? null;
}

export function detectConjugatedAfterTo(text: string): string | null {
  if (PREP_TO_GERUND_PREFIX_RE.test(text)) return null;
  return text.match(TO_CONJUGATED_RE)?.[0] ?? null;
}

export function detectToAfterMakeLetActive(text: string): string | null {
  const letBad = text.match(LET_TO_RE)?.[0];
  if (letBad) return letBad;
  if (PASSIVE_MADE_TO_RE.test(text)) return null;
  return text.match(MAKE_PERSON_TO_RE)?.[0] ?? null;
}

export function detectPurposeMarkerMismatch(text: string): string | null {
  return text.match(PURPOSE_PHRASE_WITH_CLAUSE_RE)?.[0]
    ?? text.match(PURPOSE_CLAUSE_WITHOUT_SUBJECT_RE)?.[0]
    ?? null;
}

export function detectTooEnoughPositionError(text: string): string | null {
  return text.match(ENOUGH_BEFORE_ADJ_RE)?.[0]
    ?? text.match(NOUN_BEFORE_ENOUGH_TO_RE)?.[0]
    ?? null;
}

export function detectStopPattern(text: string): "stop-gerund" | "stop-infinitive" | null {
  if (STOP_INF_RE.test(text)) return "stop-infinitive";
  if (STOP_GERUND_RE.test(text)) return "stop-gerund";
  return null;
}

export function detectValidInfinitiveWithTo(text: string): boolean {
  return VALID_INF_TO_RE.test(text) && !detectConjugatedAfterTo(text) && !detectNotToOrderError(text);
}

export function detectValidPurposeStructure(text: string): "phrase" | "clause" | null {
  if (detectPurposeMarkerMismatch(text)) return null;
  if (VALID_PURPOSE_CLAUSE_RE.test(text)) return "clause";
  if (VALID_PURPOSE_PHRASE_RE.test(text)) return "phrase";
  return null;
}

export function detectValidMakeLetHelp(text: string): "passive-make" | "product-make" | "help" | "causative-bare" | null {
  if (detectToAfterMakeLetActive(text)) return null;
  if (PASSIVE_MADE_TO_RE.test(text)) return "passive-make";
  if (VALID_MAKE_PRODUCT_TO_RE.test(text)) return "product-make";
  if (VALID_HELP_RE.test(text)) return "help";
  if (VALID_MAKE_LET_BARE_RE.test(text)) return "causative-bare";
  return null;
}

export function detectValidTooOrEnough(text: string): boolean {
  return TOO_ENOUGH_VALID_RE.test(text) && !detectTooEnoughPositionError(text);
}
