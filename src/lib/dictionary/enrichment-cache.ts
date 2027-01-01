import { db } from "@/lib/db";
import { cleanHeadword } from "@/lib/word-clean";
import { resolveWordAtlasMedia } from "@/lib/word-atlas/resolver";
import { mergeEnrichmentIntoEntry } from "./entry-merge";
import { listLocalUniversalEntries } from "./local-aggregator";
import type { CefrLevel, DictRegister, DictSense, UniversalDictEntry } from "./types";

export { mergeEnrichmentIntoEntry };

const VALID_CEFR = new Set<CefrLevel>(["A1", "A2", "B1", "B2", "C1", "C2"]);
const VALID_REGISTER = new Set<DictRegister>(["formal", "informal", "spoken", "academic", "uk", "us"]);

export function normalizeEnrichHeadword(raw: string): string {
  const cleaned = cleanHeadword(raw);
  return (cleaned || raw.trim().toLowerCase()).slice(0, 80);
}

const optStr = (v: unknown, max = 240): string | undefined => {
  if (typeof v !== "string") return undefined;
  const s = v.trim().replace(/\s+/g, " ");
  return s ? s.slice(0, max) : undefined;
};

export function parseEnrichedSensePayload(raw: Record<string, unknown>): DictSense | null {
  const meaningFa = optStr(raw.meaningFa, 180) ?? "";
  const definitionEn = optStr(raw.definitionEn, 240) ?? "";
  if (!meaningFa && !definitionEn) return null;
  const regRaw = typeof raw.register === "string" ? (raw.register.trim().toLowerCase() as DictRegister) : undefined;
  const examples = Array.isArray(raw.examples)
    ? raw.examples
        .slice(0, 2)
        .map((e) => {
          const rec = (e && typeof e === "object" ? e : {}) as Record<string, unknown>;
          return { en: optStr(rec.en, 220) ?? "", fa: optStr(rec.fa, 240) };
        })
        .filter((e) => e.en)
    : [];
  return {
    pos: optStr(raw.pos, 24) ?? "word",
    meaningFa,
    definitionEn,
    examples,
    naturalFa: optStr(raw.naturalFa, 140),
    pattern: optStr(raw.pattern, 120),
    usageNoteFa: optStr(raw.usageNoteFa, 260),
    commonMistakeFa: optStr(raw.commonMistakeFa, 260),
    register: regRaw && VALID_REGISTER.has(regRaw) ? regRaw : undefined,
  };
}

export function parseEnrichedEntryPayload(parsed: unknown, fallbackHeadword: string): UniversalDictEntry | null {
  if (!parsed || typeof parsed !== "object") return null;
  const obj = parsed as Record<string, unknown>;
  const headword = normalizeEnrichHeadword(typeof obj.headword === "string" && obj.headword.trim() ? obj.headword : fallbackHeadword);
  if (!headword) return null;
  const atlas = resolveWordAtlasMedia(headword);
  const cefrRaw = typeof obj.cefr === "string" ? (obj.cefr.toUpperCase() as CefrLevel) : undefined;
  const senses = Array.isArray(obj.senses)
    ? obj.senses
        .slice(0, 4)
        .map((s) => (s && typeof s === "object" ? parseEnrichedSensePayload(s as Record<string, unknown>) : null))
        .filter((s): s is DictSense => s !== null)
    : [];
  if (senses.length === 0) return null;
  return {
    headword,
    phoneticUk: optStr(obj.phoneticUk, 60) ?? atlas?.phoneticUk,
    phoneticUs: optStr(obj.phoneticUs, 60) ?? atlas?.phoneticUs,
    cefr: cefrRaw && VALID_CEFR.has(cefrRaw) ? cefrRaw : atlas?.cefr,
    topic: optStr(obj.topic, 80) ?? atlas?.topicFa,
    senses,
    synonyms: Array.isArray(obj.synonyms) ? obj.synonyms.slice(0, 6).map((x) => String(x).trim()).filter(Boolean) : (atlas?.synonyms ?? []),
    antonyms: Array.isArray(obj.antonyms) ? obj.antonyms.slice(0, 5).map((x) => String(x).trim()).filter(Boolean) : (atlas?.antonyms ?? []),
    collocations: Array.isArray(obj.collocations)
      ? obj.collocations
          .slice(0, 5)
          .map((c) => {
            const rec = (c && typeof c === "object" ? c : {}) as Record<string, unknown>;
            return { phrase: optStr(rec.phrase, 100) ?? "", meaningFa: optStr(rec.meaningFa, 120) };
          })
          .filter((c) => c.phrase)
      : (atlas?.collocations ?? []),
    wordFamily: Array.isArray(obj.wordFamily)
      ? obj.wordFamily
          .slice(0, 5)
          .map((f) => {
            const rec = (f && typeof f === "object" ? f : {}) as Record<string, unknown>;
            return { word: optStr(rec.word, 60) ?? "", pos: optStr(rec.pos, 20), meaningFa: optStr(rec.meaningFa, 120) };
          })
          .filter((f) => f.word)
      : (atlas?.wordFamily ?? []),
    bookOccurrences: [],
    imageUrl: atlas?.imageUrl,
    thumbUrl: atlas?.thumbUrl,
    source: "ai",
  };
}

export async function readPersistentEnrichment(rawHeadword: string): Promise<UniversalDictEntry | null> {
  const headword = normalizeEnrichHeadword(rawHeadword);
  if (!headword) return null;
  try {
    const row = await db.dictionaryEnrichment.findUnique({ where: { headword } });
    if (!row) return null;
    const parsed = JSON.parse(row.payload) as UniversalDictEntry;
    return parsed && Array.isArray(parsed.senses) && parsed.senses.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export async function savePersistentEnrichment(
  entry: UniversalDictEntry,
  source: "ai" | "batch" | "editorial" = "ai",
): Promise<boolean> {
  const headword = normalizeEnrichHeadword(entry.headword);
  if (!headword || !entry.senses?.length) return false;
  try {
    const stored: UniversalDictEntry = { ...entry, headword, bookOccurrences: [] };
    await db.dictionaryEnrichment.upsert({
      where: { headword },
      update: { payload: JSON.stringify(stored), source },
      create: { headword, payload: JSON.stringify(stored), source },
    });
    return true;
  } catch {
    return false;
  }
}

export function isEntryIncomplete(entry: UniversalDictEntry): boolean {
  const primary = entry.senses[0];
  if (!primary) return true;
  const hasBilingualExample = entry.senses.some((s) => s.examples.some((e) => Boolean(e.en && e.fa)));
  const hasPedagogicalNote = Boolean(primary.usageNoteFa || primary.pattern || primary.commonMistakeFa);
  return !hasBilingualExample || entry.collocations.length === 0 || !hasPedagogicalNote;
}

export async function findIncompleteLocalEntries(limit = 50): Promise<UniversalDictEntry[]> {
  const all = await listLocalUniversalEntries();
  let enrichedSet = new Set<string>();
  try {
    const rows = await db.dictionaryEnrichment.findMany({ select: { headword: true } });
    enrichedSet = new Set(rows.map((r) => r.headword.toLowerCase()));
  } catch { /* fallback without DB filter */ }
  const incomplete: UniversalDictEntry[] = [];
  for (const entry of all) {
    if (enrichedSet.has(entry.headword.toLowerCase())) continue;
    if (isEntryIncomplete(entry)) {
      incomplete.push(entry);
      if (incomplete.length >= limit) break;
    }
  }
  return incomplete;
}
