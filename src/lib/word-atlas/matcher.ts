import { cleanHeadword, expandHeadwordVariants } from "../word-clean";
import { LEMMA_TO_ATLAS_SLUG, SPECIAL_SLUG_EXCEPTIONS } from "./manifest";

export type AtlasMatchKind = "exact" | "lemma" | "keyword";
export interface AtlasCandidate { term: string; kind: AtlasMatchKind; matchedToken?: string; }

/** تبدیل دوطرفهٔ املای آمریکایی و بریتانیایی پرکاربرد در کتاب‌های درسی */
const US_UK_PAIRS: readonly [string, string][] = [
  ["color", "colour"], ["neighbor", "neighbour"], ["favorite", "favourite"], ["honor", "honour"],
  ["humor", "humour"], ["flavor", "flavour"], ["behavior", "behaviour"], ["labor", "labour"],
  ["center", "centre"], ["theater", "theatre"], ["meter", "metre"], ["liter", "litre"],
  ["program", "programme"], ["traveler", "traveller"], ["gray", "grey"], ["defense", "defence"],
  ["license", "licence"], ["practice", "practise"], ["organize", "organise"], ["realize", "realise"],
  ["apologize", "apologise"], ["dialog", "dialogue"], ["catalog", "catalogue"], ["yoghourt", "yogurt"],
  ["yoghurt", "yogurt"], ["math", "maths"], ["airplane", "aeroplane"], ["pajamas", "pyjamas"],
  ["donut", "doughnut"], ["tire", "tyre"], ["check", "cheque"], ["jewelry", "jewellery"], ["mom", "mum"],
];

const US_UK_MAP = new Map<string, string[]>();
for (const [a, b] of US_UK_PAIRS) {
  US_UK_MAP.set(a, [...(US_UK_MAP.get(a) ?? []), b]);
  US_UK_MAP.set(b, [...(US_UK_MAP.get(b) ?? []), a]);
}

/** نگاشت اشتقاقی و مرکب واژگان پرتکرار کتاب‌های درسی به نزدیک‌ترین ریشهٔ تصویردار */
const DERIVATIONAL_STEMS: Record<string, readonly string[]> = {
  baker: ["bake", "bakery"], florist: ["flower"], shopkeeper: ["shop", "store"],
  backache: ["back"], headache: ["head"], toothache: ["tooth"], stomachache: ["stomach"], earache: ["ear"],
  classmate: ["class", "student"], teammate: ["team"], roommate: ["room"], playground: ["play", "park"],
  homework: ["home", "study"], housework: ["house"], sunlight: ["sun"], moonlight: ["moon"],
  daylight: ["day", "sun"], waterfall: ["water", "fall"], wildlife: ["wild", "animal"],
  raincoat: ["rain", "coat"], snowball: ["snow"], bookshelf: ["book", "shelf"], bookshop: ["book", "shop"],
  haircut: ["hair"], hairdresser: ["hair"], firefighter: ["fire"], policeman: ["police"],
  postman: ["post", "mail"], milkman: ["milk"], waitress: ["waiter"], actress: ["actor"],
  salesman: ["sale"], businessman: ["business"], seaside: ["sea", "beach"], seafood: ["sea", "fish"],
  sunshine: ["sun"], sunrise: ["sun"], sunset: ["sun"], weekend: ["week"], weekday: ["week"],
  birthday: ["birth", "cake"], housewife: ["house"],
};

const STOP_WORDS = new Set([
  "a", "an", "the", "of", "in", "on", "at", "to", "for", "from", "by", "with", "about", "into", "onto",
  "over", "under", "through", "between", "among", "after", "before", "up", "down", "out", "off", "away",
  "as", "or", "and", "but", "so", "if", "than", "that", "this", "these", "those", "is", "are", "was",
  "were", "be", "been", "being", "am", "not", "no", "my", "your", "his", "her", "its", "our", "their",
  "me", "you", "him", "us", "them", "i", "we", "he", "she", "it", "they", "one", "ones", "some", "any",
  "all", "each", "every", "sb", "sth",
]);

/** افعال و واژگان عام که در عبارات چندکلمه‌ای اولویت پایین‌تری نسبت به کلیدواژهٔ اصلی دارند */
const LIGHT_TOKENS = new Set([
  "make", "do", "get", "take", "give", "have", "go", "come", "put", "set", "let", "keep", "help", "try",
  "want", "need", "use", "say", "tell", "ask", "feel", "look", "find", "know", "think", "see", "turn",
  "pay", "run", "stay", "fall", "cut", "send", "lose", "show", "play", "hold", "start", "stop", "open",
  "close", "way", "thing", "things", "part", "kind", "sort", "lot", "bit", "case", "good", "bad", "big",
  "small", "new", "old", "high", "low", "long", "short", "great", "hard", "fast", "real", "right",
  "wrong", "best", "better", "more", "most", "very", "much", "many", "little", "few", "full", "free",
  "own", "same", "other", "someone", "somebody", "something", "anything", "everything", "nothing",
]);

/** اصطلاحاتی که تصویر تحت‌اللفظی کلماتشان گمراه‌کننده است */
const IDIOM_BLOCKLIST = new Set([
  "break a leg", "piece of cake", "once in a blue moon", "under the weather", "hit the sack",
  "spill the beans", "cost an arm and a leg", "bite the bullet", "kick the bucket",
  "burn the midnight oil", "call it a day", "cut corners", "let the cat out of the bag", "miss the boat",
]);

export function toAtlasSlug(rawWord: string): string {
  const cleaned = cleanHeadword(rawWord);
  if (!cleaned) return "";
  return SPECIAL_SLUG_EXCEPTIONS[cleaned] ?? cleaned.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function isBlockedIdiom(rawWord: string): boolean {
  const cleaned = cleanHeadword(rawWord);
  return Boolean(cleaned && IDIOM_BLOCKLIST.has(cleaned));
}

function expandDerivatives(v: string, out: Set<string>): void {
  if (LEMMA_TO_ATLAS_SLUG[v]) out.add(LEMMA_TO_ATLAS_SLUG[v]);
  for (const alt of US_UK_MAP.get(v) ?? []) out.add(alt);
  for (const stem of DERIVATIONAL_STEMS[v] ?? []) out.add(stem);
  if (v.endsWith("ies") && v.length > 4) out.add(`${v.slice(0, -3)}y`);
  if (v.endsWith("es") && v.length > 4) out.add(v.slice(0, -2));
  if (v.endsWith("s") && !v.endsWith("ss") && v.length > 3) out.add(v.slice(0, -1));
  if (v.endsWith("ed") && v.length > 4) { out.add(v.slice(0, -2)); out.add(v.slice(0, -1)); }
  if (v.endsWith("ing") && v.length > 5) { out.add(v.slice(0, -3)); out.add(`${v.slice(0, -3)}e`); }
  if (v.endsWith("ly") && v.length > 4) out.add(v.slice(0, -2));
  if ((v.endsWith("er") || v.endsWith("or")) && v.length > 4) { out.add(v.slice(0, -2)); out.add(`${v.slice(0, -2)}e`); }
  if (v.endsWith("ist") && v.length > 5) { out.add(v.slice(0, -3)); out.add(`${v.slice(0, -3)}y`); }
  if (v.endsWith("ness") && v.length > 6) {
    const base = v.slice(0, -4);
    out.add(base);
    if (base.endsWith("i")) out.add(`${base.slice(0, -1)}y`);
  }
  if (v.endsWith("ment") && v.length > 6) out.add(v.slice(0, -4));
  if (v.endsWith("ful") && v.length > 5) out.add(v.slice(0, -3));
  if (v.endsWith("less") && v.length > 6) out.add(v.slice(0, -4));
}

export function lemmatizeCandidates(rawWord: string): string[] {
  const out = new Set<string>();
  for (const v of expandHeadwordVariants(rawWord)) { out.add(v); expandDerivatives(v, out); }
  return [...out].filter(Boolean);
}

/** استخراج کلیدواژه‌های پرمعنای عبارات چندکلمه‌ای با اولویت اسم/صفتِ مشخص و حذف Stop-words */
export function extractKeywordCandidates(rawWord: string): { term: string; token: string }[] {
  if (isBlockedIdiom(rawWord)) return [];
  const cleaned = cleanHeadword(rawWord);
  if (!cleaned) return [];
  const rawTokens = cleaned.split(/[\s-]+/).filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  if (rawTokens.length < 2 && !cleaned.includes(" ") && !cleaned.includes("-")) return [];

  const specific: string[] = [];
  const light: string[] = [];
  for (let i = rawTokens.length - 1; i >= 0; i -= 1) {
    const tok = rawTokens[i]!;
    (LIGHT_TOKENS.has(tok) ? light : specific).push(tok);
  }
  const seen = new Set<string>();
  const results: { term: string; token: string }[] = [];
  for (const token of [...specific, ...light]) {
    const expanded = new Set<string>([token]);
    expandDerivatives(token, expanded);
    for (const term of expanded) {
      if (!term || seen.has(term)) continue;
      seen.add(term);
      results.push({ term, token });
    }
  }
  return results;
}

/** صف اولویت‌بندی‌شدهٔ کاندیداها: exact -> lemma -> keyword */
export function buildAtlasCandidates(rawWord: string, allowKeywordFallback = true): AtlasCandidate[] {
  const seen = new Set<string>();
  const out: AtlasCandidate[] = [];
  const exactVariants = expandHeadwordVariants(rawWord);
  const push = (term: string, kind: AtlasMatchKind, matchedToken?: string) => {
    if (!term || seen.has(term)) return;
    seen.add(term);
    out.push(matchedToken ? { term, kind, matchedToken } : { term, kind });
  };
  for (const term of exactVariants) push(term, "exact");
  for (const v of exactVariants) {
    const deriv = new Set<string>();
    expandDerivatives(v, deriv);
    for (const term of deriv) push(term, "lemma");
  }
  if (allowKeywordFallback) {
    for (const { term, token } of extractKeywordCandidates(rawWord)) push(term, "keyword", token);
  }
  return out;
}
