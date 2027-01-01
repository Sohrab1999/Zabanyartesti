import { cleanHeadword } from "../word-clean";
import type { RelatedPhraseItem, UniversalDictEntry } from "./types";

const STOP_BASE_WORDS = new Set([
  "a", "an", "the", "to", "of", "in", "on", "at", "by", "for", "from", "with", "into",
  "is", "am", "are", "was", "were", "be", "been", "being", "it", "its", "this", "that",
  "these", "those", "i", "you", "he", "she", "we", "they", "me", "him", "her", "us",
  "them", "my", "your", "his", "our", "their", "and", "or", "but", "not", "no", "as",
  "so", "if", "than", "very", "too", "also", "just", "some", "any", "all",
]);

const PHRASAL_PARTICLES = new Set([
  "up", "out", "off", "on", "in", "into", "down", "away", "back", "over", "after",
  "for", "around", "along", "through", "aside", "about", "across", "by", "to", "at",
  "with", "apart", "ahead", "forward", "of", "together", "behind", "under", "like",
]);

const NOISE_TOKEN_RE = /['’]|^-ing$|^sth$|^sb$|^someone$|^something$|^100$/;

interface IndexedPhrase {
  entry: UniversalDictEntry;
  tokens: string[];
  meaningFa: string;
}

const phraseIndexCache = new WeakMap<Map<string, UniversalDictEntry>, Map<string, IndexedPhrase[]>>();

function summarizeMeaningFa(raw: string): string {
  const clean = raw.replace(/\s+/g, " ").trim();
  if (clean.length <= 54) return clean;
  const beforeParen = clean.split(/[؛(]/)[0]?.trim() ?? clean;
  if (beforeParen.length >= 8 && beforeParen.length <= 54) return beforeParen;
  return `${clean.slice(0, 51).trim()}…`;
}

function isCleanRelatedPhrase(phrase: string, tokens: string[]): boolean {
  if (tokens.length < 2 || tokens.length > 4) return false;
  if (phrase.length > 34) return false;
  if (/['’?!:]/.test(phrase)) return false;
  if (tokens.some((t) => NOISE_TOKEN_RE.test(t) || /^\d+$/.test(t))) return false;
  return true;
}

function getPhraseTokenIndex(entries: Map<string, UniversalDictEntry>): Map<string, IndexedPhrase[]> {
  const cached = phraseIndexCache.get(entries);
  if (cached) return cached;

  const byToken = new Map<string, IndexedPhrase[]>();
  for (const entry of entries.values()) {
    if (!entry.headword.includes(" ")) continue;
    const meaningFa = entry.senses[0]?.meaningFa?.trim() ?? "";
    if (!meaningFa) continue;
    const tokens = entry.headword.toLowerCase().split(/\s+/).filter(Boolean);
    if (!isCleanRelatedPhrase(entry.headword, tokens)) continue;

    const record: IndexedPhrase = { entry, tokens, meaningFa: summarizeMeaningFa(meaningFa) };
    const seenTokens = new Set<string>();
    for (const tok of tokens) {
      if (tok.length < 2 || STOP_BASE_WORDS.has(tok) || seenTokens.has(tok)) continue;
      seenTokens.add(tok);
      const bucket = byToken.get(tok);
      if (bucket) bucket.push(record);
      else byToken.set(tok, [record]);
    }
  }
  phraseIndexCache.set(entries, byToken);
  return byToken;
}

function canonicalPhraseKey(tokens: string[]): string {
  return tokens.filter((t) => t !== "a" && t !== "an" && t !== "the" && t !== "your" && t !== "my").join(" ");
}

/** استخراج و رتبه‌بندی افعال عبارتی و ترکیب‌های چندکلمه‌ای مرتبط برای یک واژهٔ پایه */
export function extractRelatedPhrases(
  entry: UniversalDictEntry,
  entries: Map<string, UniversalDictEntry>,
  limit = 8,
): RelatedPhraseItem[] {
  const base = (cleanHeadword(entry.headword) || entry.headword).toLowerCase();
  if (!base || base.includes(" ") || base.length < 2 || STOP_BASE_WORDS.has(base)) return [];

  const candidates = getPhraseTokenIndex(entries).get(base);
  if (!candidates || candidates.length === 0) return [];

  const existingCollocs = new Set(entry.collocations.map((c) => c.phrase.toLowerCase().trim()));
  const scored: { item: RelatedPhraseItem; score: number; canon: string }[] = [];

  for (const rec of candidates) {
    const phrase = rec.entry.headword;
    const lower = phrase.toLowerCase();
    if (lower === base || existingCollocs.has(lower)) continue;

    const startsWithBase = rec.tokens[0] === base;
    const secondIsParticle = startsWithBase && PHRASAL_PARTICLES.has(rec.tokens[1] ?? "");
    const thirdIsParticle = startsWithBase && rec.tokens.length === 3 && PHRASAL_PARTICLES.has(rec.tokens[2] ?? "");
    const isPhrasal = secondIsParticle || (startsWithBase && rec.tokens.length === 3 && secondIsParticle);

    let score = 0;
    if (secondIsParticle && rec.tokens.length === 2) score = 100;
    else if (secondIsParticle && rec.tokens.length === 3) score = 90;
    else if (startsWithBase && thirdIsParticle) score = 82;
    else if (startsWithBase && rec.tokens.length === 2) score = 74;
    else if (startsWithBase && rec.tokens.length === 3) score = 66;
    else if (rec.tokens.length === 2) score = 55;
    else if (rec.tokens.length === 3) score = 46;
    else score = 32;

    score += Math.min(rec.entry.bookOccurrences.length, 4) * 4;
    score -= Math.max(0, phrase.length - 16) * 0.35;

    scored.push({
      score,
      canon: canonicalPhraseKey(rec.tokens),
      item: {
        phrase,
        meaningFa: rec.meaningFa,
        pos: rec.entry.senses[0]?.pos,
        kind: isPhrasal ? "phrasal" : "compound",
      },
    });
  }

  scored.sort((a, b) => b.score - a.score || a.item.phrase.length - b.item.phrase.length);

  const out: RelatedPhraseItem[] = [];
  const seenCanon = new Set<string>();
  for (const s of scored) {
    if (seenCanon.has(s.canon)) continue;
    seenCanon.add(s.canon);
    out.push(s.item);
    if (out.length >= limit) break;
  }
  return out;
}

/** اتصال تنبل افعال عبارتی و ترکیب‌های مرتبط به مدخل هنگام جست‌وجو بدون افزایش رم استارتاپ */
export function populateRelatedPhrases(
  entry: UniversalDictEntry,
  entries?: Map<string, UniversalDictEntry>,
  limit = 8,
): void {
  if (!entries) return;
  const related = extractRelatedPhrases(entry, entries, limit);
  if (related.length > 0) {
    entry.relatedPhrases = related;
  }
}
