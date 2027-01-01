import { NextRequest, NextResponse } from "next/server";
import { BoundedCache } from "../_lib/ai-guard";
import { createAiJsonRoute, parseAiJson } from "../_lib/ai-pipeline";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { logEvent } from "../_lib/logger";
import { buildDictionaryLookupFallback } from "@/lib/dictionary/ai-lookup-fallback";
import {
  mergeEnrichmentIntoEntry,
  parseEnrichedEntryPayload,
  readPersistentEnrichment,
  savePersistentEnrichment,
} from "@/lib/dictionary/enrichment-cache";
import { enrichEntryWithLocalIndex, lookupLocalUniversalEntry, suggestDictionaryWords } from "@/lib/dictionary/local-aggregator";
import type { UniversalDictEntry } from "@/lib/dictionary/types";
import { ensureWordAtlasIndex, fetchWordAtlasEntryDetails } from "@/lib/word-atlas/resolver";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const dictAiCache = new BoundedCache(500);

/** جست‌وجوی سریع سرور (GET): پیشنهاد زندهٔ دوطرفه یا واکشی مدخل تجمیع‌شدهٔ ۱۱ کتاب + لایهٔ هسته + کش دائمی */
export async function GET(req: NextRequest) {
  const rl = checkRate(req, "dict-lookup:get", 90, 60_000);
  if (!rl.ok) return rateLimited(rl.retryAfter);

  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "").trim();
    const mode = searchParams.get("mode") ?? "entry";
    if (!q) return NextResponse.json({ error: "واژه وارد نشده است" }, { status: 400 });

    if (mode === "suggest") {
      void ensureWordAtlasIndex().catch(() => undefined);
      const suggestions = await suggestDictionaryWords(q, 8);
      return NextResponse.json({ query: q, suggestions });
    }

    await Promise.race([
      ensureWordAtlasIndex().catch(() => undefined),
      new Promise<void>((r) => setTimeout(r, 400)),
    ]);
    const local = await lookupLocalUniversalEntry(q);
    const persistent = await readPersistentEnrichment(local?.headword ?? q);
    if (!local && !persistent) return NextResponse.json({ entry: null });
    if (!local && persistent) return NextResponse.json({ entry: persistent, cached: true });

    const details = await fetchWordAtlasEntryDetails(local!.headword);
    let merged: UniversalDictEntry = details
      ? {
          ...local!,
          phoneticUk: local!.phoneticUk || details.phoneticUk,
          phoneticUs: local!.phoneticUs || details.phoneticUs,
          synonyms: local!.synonyms.length ? local!.synonyms : (details.synonyms ?? []),
          antonyms: local!.antonyms.length ? local!.antonyms : (details.antonyms ?? []),
          collocations: local!.collocations.length ? local!.collocations : (details.collocations ?? []),
        }
      : local!;

    if (persistent) merged = mergeEnrichmentIntoEntry(merged, persistent);
    await enrichEntryWithLocalIndex(merged);
    return NextResponse.json({ entry: merged, ...(persistent ? { cached: true } : {}) });
  } catch (e) {
    console.error("GET /api/dictionary-lookup error:", e);
    logEvent("dictionary-lookup", "get-error");
    return NextResponse.json({ error: "خطا در جست‌وجوی دیکشنری" }, { status: 500 });
  }
}

/** سرویس تکمیلی هوشمند (POST) با ذخیرهٔ دائمی در دیتابیس (Generate Once, Serve Forever) */
export const POST = createAiJsonRoute<{ query: string }, UniversalDictEntry>({
  guard: {
    key: "dict-lookup:post",
    limit: 30,
    windowMs: 60_000,
    burst: { limit: 8, windowMs: 10_000 },
    maxBodyBytes: 8_192,
    logRoute: "dictionary-lookup",
  },
  parseInput(raw) {
    const query = typeof (raw as { query?: unknown })?.query === "string"
      ? (raw as { query: string }).query.trim().slice(0, 80)
      : "";
    if (!query) return { ok: false, error: "واژه یا عبارت معتبر نیست" };
    return { ok: true, data: { query } };
  },
  cache: {
    store: dictAiCache,
    keyOf: ({ query }) => query.toLowerCase(),
    deserialize: (raw) => {
      try { return JSON.parse(raw) as UniversalDictEntry; } catch { return null; }
    },
  },
  quota: {
    scope: "dictionary-lookup",
    limit: 40,
    error: "سقف روزانهٔ جست‌وجوی تکمیلی پر شده است؛ دیکشنری ۱۱ کتاب و لایهٔ هستهٔ آفلاین همچنان فعال است.",
    includeRetryAfter: true,
  },
  buildMessages({ query }) {
    const system = `You are an authoritative English-Persian Learner's Dictionary. Given an English or Persian word/phrase, return ONLY a valid JSON object matching this exact schema:
{
  "headword": "standard English headword in lowercase",
  "phoneticUk": "/IPA/",
  "phoneticUs": "/IPA/",
  "cefr": "A1|A2|B1|B2|C1|C2",
  "topic": "short Persian topic label",
  "senses": [{ "pos": "n.|v.|adj.|adv.", "meaningFa": "accurate Persian meaning", "naturalFa": "natural everyday Persian equivalent", "definitionEn": "simple English definition", "pattern": "grammar pattern if any", "usageNoteFa": "short Persian usage tip", "commonMistakeFa": "short common Persian-learner mistake warning", "register": "formal|informal|spoken|academic", "examples": [{ "en": "natural English sentence", "fa": "Persian translation" }] }],
  "synonyms": ["syn1", "syn2", "syn3"],
  "antonyms": ["ant1", "ant2"],
  "collocations": [{ "phrase": "common collocation", "meaningFa": "Persian meaning" }],
  "wordFamily": [{ "word": "derivative", "pos": "n.|v.|adj.|adv.", "meaningFa": "Persian meaning" }]
}`;
    return [
      { role: "assistant", content: system },
      { role: "user", content: `Lookup word/phrase: "${query}"` },
    ];
  },
  async parseOutput(raw, { query }) {
    const parsedEntry = parseAiJson<UniversalDictEntry>(raw, (parsed) => parseEnrichedEntryPayload(parsed, query));
    if (!parsedEntry) return null;
    const local = (await lookupLocalUniversalEntry(parsedEntry.headword)) ?? (await lookupLocalUniversalEntry(query));
    const merged: UniversalDictEntry = local ? mergeEnrichmentIntoEntry(local, parsedEntry) : parsedEntry;
    await enrichEntryWithLocalIndex(merged);
    await savePersistentEnrichment(merged, "ai");
    return merged;
  },
  fallback: ({ query }) => buildDictionaryLookupFallback(query),
  formatResponse: (entry, cached) => ({ entry, cached }),
  emptyError: { message: "مدخلی برای این واژه یافت نشد" },
  serverError: { message: "خطا در جست‌وجوی دیکشنری" },
  logLabel: "dictionary-lookup",
});
