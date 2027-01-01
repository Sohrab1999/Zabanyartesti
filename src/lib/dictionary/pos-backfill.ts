import { cleanHeadword } from "../word-clean";
import type { UniversalDictEntry } from "./types";

const POS_GROUPS: ReadonlyArray<readonly [string, readonly string[]]> = [
  [
    "n.",
    [
      "ache", "adverb", "bird", "bloodstream", "boulevard", "bravery", "bulb", "butter",
      "camel", "cheetah", "child", "chile", "column", "comedy", "cradle", "crayon", "cruelty",
      "crying", "drugstore", "earth", "egypt", "elephant", "facilities", "fever", "firework",
      "foot", "fox", "geography", "germany", "giraffe", "goat", "gold", "graph", "grave",
      "hair", "hand", "hearing", "heaven", "historian", "horse", "hour", "housework", "inventor",
      "jupiter", "kitty", "leaf", "lens", "leopard", "lifespan", "lion", "luck", "mantle",
      "mars", "martyr", "martyrdom", "mercury", "mice", "ministry", "mood", "mouse", "narrator",
      "neptune", "northeast", "objects", "observer", "oxygen", "page", "peace", "pepper",
      "pilgrim", "planet", "plasma", "player", "pluto", "prayer", "prophet", "province",
      "refinery", "rome", "rule", "russia", "sandals", "saturn", "sea", "seafood", "shark",
      "sheep", "sky", "smoking", "socks", "state", "stomach", "sun", "surface", "thermometer",
      "things", "thinker", "tiger", "tour", "traveler", "universe", "uranus", "venus", "wall",
      "whale", "wildlife", "wolf", "wood", "wool", "writer", "yoghourt", "zebra", "zookeeper",
    ],
  ],
  ["n., adj.", ["past", "plastic", "routine"]],
  ["v., n.", ["lift"]],
  [
    "adj.",
    [
      "alike", "brilliant", "burning", "distant", "emphatic", "experienced", "extra", "far",
      "farther", "farthest", "fatty", "four-season", "geographical", "given", "high",
      "home-made", "japanese", "korean", "living", "longer", "loud", "low", "most", "noisy",
      "offline", "poor", "regular", "respected", "rising", "round", "sick", "sore", "wide",
      "woolen", "worst",
    ],
  ],
  ["adv.", ["anymore", "downward", "else", "inside", "just", "tonight"]],
  [
    "pron.",
    [
      "anyone", "anything", "everything", "himself", "itself", "myself", "nobody",
      "ourselves", "somebody", "themselves", "us", "which", "yourself", "yourselves",
    ],
  ],
  ["prep.", ["by", "from", "into", "till", "until"]],
  ["conj.", ["than"]],
  ["modal v.", ["might", "must"]],
  ["interj.", ["yeah"]],
  ["num.", ["billion", "hundred", "thousand"]],
];

const POS_BACKFILL_MAP: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>();
  for (const [pos, words] of POS_GROUPS) {
    for (const w of words) map.set(w, pos);
  }
  return map;
})();

const EMPTY_POS_SET = new Set(["", "word", "vocab", "unknown"]);

export function isMissingPos(pos?: string | null): boolean {
  return EMPTY_POS_SET.has((pos ?? "").trim().toLowerCase());
}

/** تشخیص نقش دستوری دقیق برای واژه‌های بدون POS در منابع کتاب‌ها */
export function resolveMissingPos(headword: string, currentPos?: string): string {
  if (!isMissingPos(currentPos)) return currentPos!.trim();
  const key = (cleanHeadword(headword) || headword).toLowerCase();
  const direct = POS_BACKFILL_MAP.get(key);
  if (direct) return direct;
  if (key.includes(" ")) return "phr.";
  if (key.endsWith("ly") && key.length > 4) return "adv.";
  if (key.endsWith("tion") || key.endsWith("ment") || key.endsWith("ness") || key.endsWith("ity")) return "n.";
  if (key.endsWith("ful") || key.endsWith("less") || key.endsWith("ous") || key.endsWith("ive") || key.endsWith("able")) return "adj.";
  return "n.";
}

/** تکمیل نقش دستوری در همهٔ حس‌ها و برچسب‌های حضور کتاب برای یک مدخل جامع */
export function applyEntryPosBackfill(entry: UniversalDictEntry): void {
  const key = (cleanHeadword(entry.headword) || entry.headword).toLowerCase();
  const knownPos = entry.senses.find((s) => !isMissingPos(s.pos))?.pos;
  const resolved = knownPos ?? resolveMissingPos(key);
  for (const sense of entry.senses) {
    if (isMissingPos(sense.pos)) sense.pos = resolved;
  }
  for (const occ of entry.bookOccurrences) {
    if (isMissingPos(occ.pos)) occ.pos = resolved;
  }
}
