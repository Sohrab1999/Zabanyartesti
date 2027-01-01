import { buildIrregularVerbMap, generateMorphCandidates } from "@/lib/word-lemmatizer";

const IRREGULAR_MAP = buildIrregularVerbMap();

/** افعال پایه، قیدها و واژگان مجاز پس از modal که به s / ed / ing ختم می‌شوند و نباید اصلاح شوند */
export const PROTECTED_AFTER_MODAL = new Set([
  // Base verbs ending in -s / -ss / -us / -is
  "pass", "miss", "dress", "press", "guess", "cross", "discuss", "express", "bless", "kiss",
  "toss", "stress", "address", "assess", "confess", "possess", "progress", "impress", "focus",
  "access", "process", "witness", "harness", "bypass", "surpass", "dismiss", "depress",
  "suppress", "compress", "oppress", "obsess", "redress", "undress", "reassess", "amass",
  "harass", "embarrass", "canvass", "trespass", "encompass", "repossess", "bus", "gas", "plus",
  // Base verbs ending in -ing
  "bring", "sing", "ring", "spring", "swing", "sting", "cling", "fling", "sling", "string",
  "wring", "wing", "king", "thing",
  // Base verbs ending in -ed
  "need", "feed", "seed", "speed", "bleed", "breed", "heed", "weed", "succeed", "proceed",
  "exceed", "shed", "bed", "wed", "embed", "shred", "sled", "tread", "spread", "dread",
  "knead", "lead", "read", "plead", "red",
  // Common adverbs / pronouns / quantifiers valid immediately after a modal
  "always", "sometimes", "perhaps", "besides", "towards", "afterwards", "nowadays", "upstairs",
  "downstairs", "indoors", "outdoors", "less", "yes", "this", "his", "its", "us", "ours",
  "yours", "theirs", "indeed", "instead", "nothing", "something", "anything", "everything",
  "thus", "series", "species", "news", "economics", "physics", "mathematics", "politics",
]);

/** صرف‌های قطعی نادرست پس از modal که مستقیماً به شکل پایه برگردانده می‌شوند */
const MODAL_EXPLICIT_BASE: Record<string, string> = {
  goes: "go", does: "do", has: "have", is: "be", am: "be", are: "be", was: "be", were: "be",
  went: "go", saw: "see", came: "come", ate: "eat", took: "take", made: "make", bought: "buy",
  wrote: "write", did: "do", had: "have", said: "say", knew: "know", ran: "run", gave: "give",
  found: "find", told: "tell", became: "become", left: "leave", felt: "feel", brought: "bring",
  kept: "keep", held: "hold", stood: "stand", heard: "hear", met: "meet", paid: "pay", sat: "sit",
  spoke: "speak", drove: "drive", broke: "break", chose: "choose", fell: "fall", flew: "fly",
  grew: "grow", lost: "lose", sent: "send", spent: "spend", taught: "teach", thought: "think",
  understood: "understand", won: "win",
};

const SAFE_MODAL_SUFFIX_RE = /(?:ss|us|is|ous|ics|ness|less|eed|ead|shed|thing)$/;

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getWordStems(word: string): Set<string> {
  const stems = new Set<string>([word]);
  const irr = IRREGULAR_MAP.get(word);
  if (irr) stems.add(irr.base);
  for (const c of generateMorphCandidates(word)) {
    stems.add(c.stem);
  }
  return stems;
}

/**
 * تشخیص دقیق حضور واژه یا عبارت هدف در جمله با اتکا به مرز واژه و لماتایزر (بدون برش ساده‌لوحانهٔ slice(0, -1))
 */
export function containsTargetWord(sentence: string, targetWord: string): boolean {
  const cleanTarget = targetWord.trim().toLowerCase().replace(/\s+/g, " ");
  if (!cleanTarget) return true;

  const lowerSentence = sentence.toLowerCase();
  const targetParts = cleanTarget.match(/[a-z']+/g) ?? [];
  if (targetParts.length === 0) return true;

  // Multi-word expression / collocation: exact boundary match or inflected head verb + exact tail
  if (targetParts.length > 1) {
    const exactPhraseRe = new RegExp(`(?:^|[^a-z'])${escapeRegExp(cleanTarget)}(?:$|[^a-z'])`, "i");
    if (exactPhraseRe.test(lowerSentence)) return true;

    const sentTokens = lowerSentence.match(/[a-z']+/g) ?? [];
    const headStems = getWordStems(targetParts[0]!);
    for (let i = 0; i <= sentTokens.length - targetParts.length; i++) {
      const tokenStems = getWordStems(sentTokens[i]!);
      let headMatch = false;
      for (const s of tokenStems) {
        if (headStems.has(s)) { headMatch = true; break; }
      }
      if (!headMatch) continue;
      let tailMatch = true;
      for (let j = 1; j < targetParts.length; j++) {
        if (sentTokens[i + j] !== targetParts[j]) { tailMatch = false; break; }
      }
      if (tailMatch) return true;
    }
    return false;
  }

  // Single word target: strict token / lemmatizer stem match (prevents "save" matching "savage")
  const single = targetParts[0]!;
  const targetStems = getWordStems(single);
  const tokens = lowerSentence.match(/[a-z']+/g) ?? [];
  for (const token of tokens) {
    if (token === single) return true;
    const tokenStems = getWordStems(token);
    for (const s of tokenStems) {
      if (s === single || targetStems.has(s)) return true;
    }
  }
  return false;
}

/**
 * تشخیص شکل پایهٔ ایمن برای فعل صرف‌شدهٔ نادرست پس از افعال ناقص (can/will/must/should/could/would)
 * در صورت معتبر بودن واژه پس از modal (مثل pass, bring, need, always)، مقدار `null` برمی‌گرداند.
 */
export function resolveInflectedVerbAfterModal(rawWord: string): string | null {
  const lower = rawWord.toLowerCase();
  if (lower.length < 3 || PROTECTED_AFTER_MODAL.has(lower)) return null;

  const explicit = MODAL_EXPLICIT_BASE[lower];
  if (explicit) return explicit;

  if (SAFE_MODAL_SUFFIX_RE.test(lower)) return null;

  if (lower.endsWith("ies") && lower.length > 4) return `${lower.slice(0, -3)}y`;
  if (lower.endsWith("ied") && lower.length > 4) return `${lower.slice(0, -3)}y`;

  if (/(?:sh|ch|x|z)es$/.test(lower) && lower.length > 4) return lower.slice(0, -2);
  if (lower.endsWith("ing") && lower.length > 5) {
    const cands = generateMorphCandidates(lower);
    return cands[0]?.stem ?? null;
  }
  if (lower.endsWith("ed") && lower.length > 4) {
    const cands = generateMorphCandidates(lower);
    return cands[0]?.stem ?? null;
  }
  if (lower.endsWith("s") && !lower.endsWith("es") && lower.length > 3) {
    return lower.slice(0, -1);
  }
  if (lower.endsWith("es") && lower.length > 4) {
    const baseWithoutS = lower.slice(0, -1);
    return baseWithoutS;
  }
  return null;
}
