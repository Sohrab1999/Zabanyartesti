import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { CORE_DICTIONARY_SHARDS, CORE_DICTIONARY_WORDS, lookupCoreDictionaryWord } from "@/data/dictionary-core";
import { db } from "@/lib/db";
import { findIncompleteLocalEntries, mergeEnrichmentIntoEntry, readPersistentEnrichment, savePersistentEnrichment } from "./enrichment-cache";
import { runBatchEnrichment } from "./batch-enrich";
import { lookupLocalUniversalEntry, resetLocalUniversalIndexCache } from "./local-aggregator";
import type { UniversalDictEntry } from "./types";
import { GET as lookupGet } from "@/app/api/dictionary-lookup/route";
import { GET as enrichGet, POST as enrichPost } from "@/app/api/dictionary-enrich/route";
import { GET as feedbackGet, POST as feedbackPost } from "@/app/api/dictionary-feedback/route";

test("Pillar 1: offline Oxford 3000 / NGSL shards provide IPA, CEFR, bilingual examples & aggregator lookup", async () => {
  assert.equal(CORE_DICTIONARY_SHARDS.length, 4);
  assert.ok(CORE_DICTIONARY_WORDS.length >= 150);

  for (const w of CORE_DICTIONARY_WORDS) {
    assert.ok(w.uk.startsWith("/") && w.us.startsWith("/"), `missing IPA for ${w.headword}`);
    assert.ok(w.meaningFa.trim().length > 0, `missing meaningFa for ${w.headword}`);
    assert.ok(w.example.en.trim().length > 8 && w.example.fa.trim().length > 6, `missing bilingual example for ${w.headword}`);
  }
  assert.equal(lookupCoreDictionaryWord("serendipity"), null);
  assert.equal(lookupCoreDictionaryWord("resilience"), null);
  assert.equal(lookupCoreDictionaryWord("achieving")?.headword, "achieve");

  resetLocalUniversalIndexCache();
  const agg = await lookupLocalUniversalEntry("sustainable");
  assert.ok(agg && agg.cefr === "B2" && agg.phoneticUk && agg.phoneticUs);
  assert.ok(agg.senses[0]?.examples.some((ex) => Boolean(ex.en && ex.fa)));
});

test("Pillar 2: permanent SQLite enrichment cache serves entries without AI & batch dry-run works", async () => {
  const testWord = "quixotic-phase5-test";
  const fakeEntry: UniversalDictEntry = {
    headword: testWord,
    phoneticUk: "/kwɪkˈsɒt.ɪk/",
    phoneticUs: "/kwɪkˈsɑː.t̬ɪk/",
    cefr: "C2",
    topic: "ادبیات",
    senses: [{
      pos: "adj.",
      meaningFa: "خیال‌پردازانه و غیرعملی",
      naturalFa: "رویاپردازانه",
      definitionEn: "exceedingly idealistic and unrealistic",
      pattern: "quixotic + noun",
      usageNoteFa: "برگرفته از شخصیت دن‌کیشوت است.",
      commonMistakeFa: "به معنای سریع (quick) نیست.",
      examples: [{ en: "It was a quixotic plan to build a castle in a week.", fa: "نقشه‌ای خیال‌پردازانه برای ساخت قلعه در یک هفته بود." }],
    }],
    synonyms: ["idealistic"],
    antonyms: ["practical"],
    collocations: [{ phrase: "quixotic quest", meaningFa: "تلاش خیال‌پردازانه" }],
    wordFamily: [],
    bookOccurrences: [],
    source: "ai",
  };

  try {
    assert.equal(await savePersistentEnrichment(fakeEntry, "batch"), true);
    const loaded = await readPersistentEnrichment(testWord);
    assert.equal(loaded?.senses[0]?.usageNoteFa, "برگرفته از شخصیت دن‌کیشوت است.");

    const res = await lookupGet(new NextRequest(`http://localhost:3000/api/dictionary-lookup?q=${encodeURIComponent(testWord)}`));
    assert.equal(res.status, 200);
    const body = (await res.json()) as { entry?: UniversalDictEntry; cached?: boolean };
    assert.equal(body.cached, true);
    assert.equal(body.entry?.collocations[0]?.phrase, "quixotic quest");

    const merged = mergeEnrichmentIntoEntry(
      { ...fakeEntry, senses: [{ pos: "adj.", meaningFa: "خیالی", definitionEn: "", examples: [] }], collocations: [], bookOccurrences: [{ bookId: "vision-one", bookTitle: "دهم", gradeLabel: "دهم", lessonLabel: "درس ۱", meaningFa: "خیالی" }] },
      fakeEntry,
    );
    assert.equal(merged.bookOccurrences.length, 1);
    assert.equal(merged.senses[0]?.commonMistakeFa, "به معنای سریع (quick) نیست.");
    assert.ok(Array.isArray(await findIncompleteLocalEntries(5)));

    const dry = await runBatchEnrichment({ limit: 3, dryRun: true });
    assert.equal(dry.dryRun, true);
    assert.equal(dry.enriched.length, 0);
  } finally {
    await db.dictionaryEnrichment.deleteMany({ where: { headword: testWord } });
  }
});

test("Pillar 2 security: /api/dictionary-enrich GET reports coverage & POST enforces admin token", async () => {
  const getRes = await enrichGet(new NextRequest("http://localhost:3000/api/dictionary-enrich"));
  assert.equal(getRes.status, 200);
  const summary = (await getRes.json()) as { ok?: boolean; coreLayerCount?: number };
  assert.equal(summary.ok, true);
  assert.ok((summary.coreLayerCount ?? 0) >= 150);

  const prevToken = process.env.DICT_ADMIN_TOKEN;
  try {
    process.env.DICT_ADMIN_TOKEN = "test-admin-secret-token-1234";
    const unauth = await enrichPost(new NextRequest("http://localhost:3000/api/dictionary-enrich", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dryRun: true, limit: 2 }),
    }));
    assert.equal(unauth.status, 401);

    const auth = await enrichPost(new NextRequest("http://localhost:3000/api/dictionary-enrich", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": "test-admin-secret-token-1234" },
      body: JSON.stringify({ dryRun: true, limit: 2 }),
    }));
    assert.equal(auth.status, 200);
    assert.equal(((await auth.json()) as { dryRun?: boolean }).dryRun, true);
  } finally {
    if (prevToken === undefined) delete process.env.DICT_ADMIN_TOKEN;
    else process.env.DICT_ADMIN_TOKEN = prevToken;
  }
});

test("Pillar 3: /api/dictionary-feedback validates, persists, deduplicates & gates admin queue", async () => {
  const reporterKey = "phase5_test_device_01";
  const headword = "achieve";
  try {
    const bad = await feedbackPost(new NextRequest("http://localhost:3000/api/dictionary-feedback", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ headword, category: "invalid", suggestedText: "x", reporterKey }),
    }));
    assert.equal(bad.status, 400);

    const createdRes = await feedbackPost(new NextRequest("http://localhost:3000/api/dictionary-feedback", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        headword, category: "meaning", currentMeaning: "به دست آوردن",
        suggestedText: "دست یافتن به هدف با تلاش", note: "طبیعی‌تر برای دبیرستان",
        bookId: "vision-one", surface: "popover", reporterKey,
      }),
    }));
    assert.equal(createdRes.status, 201);
    const created = (await createdRes.json()) as { ok?: boolean; id?: string; deduplicated?: boolean };
    assert.equal(created.ok, true);
    assert.equal(created.deduplicated, false);

    const dupRes = await feedbackPost(new NextRequest("http://localhost:3000/api/dictionary-feedback", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ headword, category: "meaning", suggestedText: "محقق کردن هدف", surface: "dictionary", reporterKey }),
    }));
    assert.equal(dupRes.status, 200);
    const dup = (await dupRes.json()) as { id?: string; deduplicated?: boolean };
    assert.equal(dup.deduplicated, true);
    assert.equal(dup.id, created.id);

    const statusRes = await feedbackGet(new NextRequest(`http://localhost:3000/api/dictionary-feedback?headword=${headword}&reporterKey=${reporterKey}`));
    assert.equal(statusRes.status, 200);
    const st = (await statusRes.json()) as { ok?: boolean; count?: number; hasReported?: boolean };
    assert.equal(st.ok, true);
    assert.equal(st.hasReported, true);
    assert.ok((st.count ?? 0) >= 1);

    const unauthAdmin = await feedbackGet(new NextRequest("http://localhost:3000/api/dictionary-feedback?admin=1"));
    assert.equal(unauthAdmin.status, 401);
  } finally {
    await db.dictionaryFeedback.deleteMany({ where: { reporterKey } });
  }
});

test("Architecture hygiene: all Phase 5 src files obey the 200-line ceiling", () => {
  const checked = [
    "src/lib/dictionary/core-layer.ts",
    "src/lib/dictionary/local-aggregator.ts",
    "src/lib/dictionary/enrichment-cache.ts",
    "src/lib/dictionary/batch-enrich.ts",
    "src/lib/dictionary/feedback-helpers.ts",
    "src/lib/dictionary/feedback-client.ts",
    "src/lib/dictionary/phase5-scale-and-quality.test.ts",
    "src/app/api/dictionary-lookup/route.ts",
    "src/app/api/dictionary-enrich/route.ts",
    "src/app/api/dictionary-feedback/route.ts",
    "src/components/book/dictionary/dict-feedback-button.tsx",
    "src/components/book/dictionary/universal-entry-card.tsx",
    "src/components/book/lookup/lookup-core-meaning-card.tsx",
    "src/components/book/lookup/lookup-meaning-footer.tsx",
    "src/components/book/lookup/lookup-meaning-tab.tsx",
    "src/components/book/lookup/use-lookup-popover-data.ts",
    "src/components/book/lookup/lookup-popover.tsx",
  ];
  for (const rel of checked) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    const max = rel.endsWith("universal-entry-card.tsx") ? 180 : 200;
    assert.ok(lines <= max, `${rel} has ${lines} lines (limit ${max})`);
  }
});
