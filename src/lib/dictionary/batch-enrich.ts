import { getCoreDictionaryCount } from "@/data/dictionary-core";
import { db } from "@/lib/db";
import { parseAiJson, type AiChatMessage, type ZaiClientLike } from "@/app/api/_lib/ai-pipeline";
import {
  findIncompleteLocalEntries,
  mergeEnrichmentIntoEntry,
  parseEnrichedEntryPayload,
  savePersistentEnrichment,
} from "./enrichment-cache";
import { listLocalUniversalEntries, lookupLocalUniversalEntry } from "./local-aggregator";
import type { UniversalDictEntry } from "./types";

export interface DictionaryCoverageSummary {
  totalLocal: number;
  coreLayerCount: number;
  permanentlyEnrichedCount: number;
  incompleteSampleCount: number;
  sampleIncomplete: string[];
}

export interface BatchEnrichResult {
  dryRun: boolean;
  candidates: string[];
  enriched: string[];
  failed: string[];
  entries?: UniversalDictEntry[];
}

export async function getDictionaryCoverageSummary(sampleLimit = 12): Promise<DictionaryCoverageSummary> {
  const [all, incomplete, enrichedCount] = await Promise.all([
    listLocalUniversalEntries(),
    findIncompleteLocalEntries(sampleLimit),
    db.dictionaryEnrichment.count().catch(() => 0),
  ]);
  return {
    totalLocal: all.length,
    coreLayerCount: getCoreDictionaryCount(),
    permanentlyEnrichedCount: enrichedCount,
    incompleteSampleCount: incomplete.length,
    sampleIncomplete: incomplete.map((e) => e.headword),
  };
}

export function buildBatchEnrichMessages(entry: UniversalDictEntry): AiChatMessage[] {
  const existingMeaning = entry.senses[0]?.meaningFa ?? "";
  const system = `You are an authoritative English-Persian Learner's Dictionary editor. Complete the missing pedagogical fields for the given word and return ONLY a valid JSON object:
{
  "headword": "${entry.headword}",
  "phoneticUk": "/IPA/",
  "phoneticUs": "/IPA/",
  "cefr": "A1|A2|B1|B2|C1|C2",
  "topic": "short Persian topic label",
  "senses": [{ "pos": "n.|v.|adj.|adv.", "meaningFa": "accurate natural Persian meaning", "naturalFa": "natural everyday Persian equivalent", "definitionEn": "simple English definition", "pattern": "grammar pattern if relevant", "usageNoteFa": "short Persian usage tip", "commonMistakeFa": "common mistake warning for Persian learners", "register": "formal|informal|spoken|academic", "examples": [{ "en": "short natural English sentence", "fa": "accurate natural Persian translation" }] }],
  "synonyms": ["syn1", "syn2", "syn3"],
  "antonyms": ["ant1", "ant2"],
  "collocations": [{ "phrase": "real collocation", "meaningFa": "Persian meaning" }],
  "wordFamily": [{ "word": "derivative", "pos": "n.|v.|adj.|adv.", "meaningFa": "Persian meaning" }]
}`;
  return [
    { role: "assistant", content: system },
    { role: "user", content: `Enrich English headword: "${entry.headword}"${existingMeaning ? ` (current Persian: ${existingMeaning})` : ""}` },
  ];
}

async function defaultZaiClient(): Promise<ZaiClientLike> {
  const ZAI = (await import("z-ai-web-dev-sdk")).default;
  return (await ZAI.create()) as unknown as ZaiClientLike;
}

export async function enrichSingleEntryWithClient(
  zai: ZaiClientLike,
  entry: UniversalDictEntry,
  persistToDb = true,
): Promise<UniversalDictEntry | null> {
  const completion = await zai.chat.completions.create({
    messages: buildBatchEnrichMessages(entry),
    thinking: { type: "disabled" },
    responseMimeType: "application/json",
  });
  const raw = completion.choices?.[0]?.message?.content ?? "";
  const parsed = parseAiJson<UniversalDictEntry>(raw, (obj) => parseEnrichedEntryPayload(obj, entry.headword));
  if (!parsed) return null;
  const merged = mergeEnrichmentIntoEntry(entry, parsed);
  if (persistToDb) {
    const saved = await savePersistentEnrichment(merged, "batch");
    if (!saved) return null;
  }
  return merged;
}

export async function runBatchEnrichment(options: {
  limit?: number;
  words?: string[];
  dryRun?: boolean;
  persistToDb?: boolean;
  clientFactory?: () => Promise<ZaiClientLike>;
}): Promise<BatchEnrichResult> {
  const limit = Math.max(1, Math.min(50, Math.floor(options.limit ?? 5)));
  const dryRun = Boolean(options.dryRun);
  const persistToDb = options.persistToDb ?? true;

  let targets: UniversalDictEntry[] = [];
  if (options.words && options.words.length > 0) {
    for (const w of options.words.slice(0, limit)) {
      const hit = await lookupLocalUniversalEntry(w);
      if (hit) targets.push(hit);
    }
  } else {
    targets = await findIncompleteLocalEntries(limit);
  }

  const candidates = targets.map((t) => t.headword);
  if (dryRun || targets.length === 0) {
    return { dryRun, candidates, enriched: [], failed: [] };
  }

  const zai = await (options.clientFactory ?? defaultZaiClient)();
  const enriched: string[] = [];
  const failed: string[] = [];
  const entries: UniversalDictEntry[] = [];

  for (const target of targets) {
    try {
      const res = await enrichSingleEntryWithClient(zai, target, persistToDb);
      if (res) {
        enriched.push(target.headword);
        entries.push(res);
      } else {
        failed.push(target.headword);
      }
    } catch {
      failed.push(target.headword);
    }
  }

  return { dryRun: false, candidates, enriched, failed, entries };
}
