import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import test from "node:test";
import { COMPACT_INDEX_VERSION, type CompactOfflineBundle } from "./compact-index-codec";
import {
  OFFLINE_SUGGEST_BUNDLE_REL, SERVER_COMPACT_INDEX_REL,
  readPrebuiltFastSuggestIndex, readPrebuiltServerIndex,
} from "./compact-index-server";
import {
  enrichEntryWithLocalIndex, listLocalUniversalEntries,
  lookupLocalUniversalEntry, resetLocalUniversalIndexCache,
} from "./local-aggregator";
import { PERSIAN_RE } from "./local-aggregator-suggest";
import {
  getOfflineDictClientStats, lookupOfflineDictEntry, resetOfflineDictClientCache,
  seedOfflineDictClientCache, suggestOfflineDictWords,
} from "./offline-dict-client";
import { extractActiveReadingSentence, resolvePopupOfflineSentenceFa } from "./reading-popup-parity";
import { resolveLookupWithOfflineFallback } from "./tiny-translate-fallback";

const ROOT = process.cwd();
const readSource = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const countLines = (rel: string) => readSource(rel).split(/\r?\n/).length;

function listFiles(dirRel: string, exts: readonly string[]): string[] {
  const abs = path.join(ROOT, dirRel);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs).filter((f) => exts.some((ext) => f.endsWith(ext))).map((f) => path.join(dirRel, f));
}

test("Gen 5 Guard — Phase 6.1: Prebuilt compact indexes exist, load ultra-fast, and preserve 11-book fidelity", async () => {
  assert.ok(fs.existsSync(path.join(ROOT, SERVER_COMPACT_INDEX_REL)), "dict-compact-index.json must exist");
  assert.ok(fs.existsSync(path.join(ROOT, OFFLINE_SUGGEST_BUNDLE_REL)), "dict-offline-suggest.json must exist");

  const t0 = performance.now();
  const fastIdx = await readPrebuiltFastSuggestIndex();
  assert.ok(fastIdx && fastIdx.list.length >= 4800, "prebuilt fast suggest must have >= 4800 entries");
  assert.ok(performance.now() - t0 < 350, "prebuilt fast suggest load exceeded 350ms");

  const t1 = performance.now();
  const serverIdx = await readPrebuiltServerIndex();
  assert.ok(serverIdx && serverIdx.list.length >= 4800, "prebuilt server index must have >= 4800 entries");
  assert.ok(performance.now() - t1 < 400, "prebuilt server index load exceeded 400ms");

  resetLocalUniversalIndexCache();
  const entries = await listLocalUniversalEntries();
  assert.equal(entries.length, serverIdx.list.length);

  const comb = await lookupLocalUniversalEntry("comb");
  assert.ok(comb && comb.phoneticUk === "/kəʊm/" && comb.phoneticUs === "/koʊm/");
  const enough = await lookupLocalUniversalEntry("enough");
  assert.ok(enough?.phoneticUk?.includes("ɪˈnʌf"), "enough must keep authentic UK IPA");
  const exam = await lookupLocalUniversalEntry("exam");
  assert.ok(exam && exam.senses.some((s) => Boolean(s.meaningFa)));
  const protect = await lookupLocalUniversalEntry("protect");
  assert.ok(protect && protect.wordFamily.length >= 2 && protect.bookOccurrences.length >= 2);
});

test("Gen 5 Guard — Phase 6.1: Client offline 11-book search works without network or TinyTranslate", async () => {
  const bundle = JSON.parse(readSource(OFFLINE_SUGGEST_BUNDLE_REL)) as CompactOfflineBundle;
  assert.equal(bundle.v, COMPACT_INDEX_VERSION);
  assert.ok(bundle.e.length >= 4800);

  resetOfflineDictClientCache();
  seedOfflineDictClientCache(bundle);
  assert.equal(getOfflineDictClientStats().ready, true);
  assert.ok(getOfflineDictClientStats().entryCount >= 4800);

  const enSugs = await suggestOfflineDictWords("prot", 6);
  assert.ok(enSugs.some((s) => s.headword === "protect"), "offline English suggest must find protect");
  const faSugs = await suggestOfflineDictWords("محافظت", 6);
  assert.ok(faSugs.some((s) => s.headword === "protect"), "offline Persian suggest must find protect");

  const irregEntry = await lookupOfflineDictEntry("went");
  assert.equal(irregEntry?.headword, "go", "offline irregular verb lookup must map went -> go");

  const res = await resolveLookupWithOfflineFallback({
    query: "protect", isOnline: false, isOfflineReady: false,
    fetchBookEntry: async () => { throw new Error("offline"); },
    lookupOfflineBookEntry: () => lookupOfflineDictEntry("protect"),
    fetchAiOrCacheEntry: async () => ({ ok: false }),
    translateOffline: async () => "",
  });
  assert.equal(res.kind, "entry");
  if (res.kind === "entry") {
    assert.equal(res.origin, "book-bank");
    assert.equal(res.entry.headword, "protect");
    assert.ok(res.entry.senses[0]?.meaningFa && res.entry.bookOccurrences.length >= 1);
  }
  assert.match(readSource("public/sw.js"), /\/data\/dict-offline-suggest\.json/);
});

test("Gen 5 Guard — Phases 1–5 Unified Quality: Hygiene, Phrasals, Mobile Drawer, Lexical Richness & Reading Popup", async () => {
  const entries = await listLocalUniversalEntries();
  let missingFa = 0, missingPos = 0, defEnFaLeak = 0;
  let withWordFamily = 0, withColloc = 0, withNote = 0;
  let hiFreqTotal = 0, hiFreqIpa = 0, hiFreqDef = 0;

  for (const e of entries) {
    if (!e.senses.some((s) => s.meaningFa?.trim())) missingFa += 1;
    if (!e.senses.some((s) => s.pos && s.pos !== "word")) missingPos += 1;
    if (e.senses.some((s) => s.definitionEn && PERSIAN_RE.test(s.definitionEn))) defEnFaLeak += 1;
    if (e.wordFamily.length > 0) withWordFamily += 1;
    if (e.collocations.length > 0) withColloc += 1;
    if (e.senses.some((s) => Boolean(s.usageNoteFa || s.commonMistakeFa || s.pattern))) withNote += 1;
    if (!e.headword.includes(" ") && e.bookOccurrences.length >= 3) {
      hiFreqTotal += 1;
      if (e.phoneticUk?.trim()) hiFreqIpa += 1;
      if (e.senses.some((s) => Boolean(s.definitionEn))) hiFreqDef += 1;
    }
  }

  assert.equal(missingFa, 0, "Phase 1: 0 entries without Persian meaning");
  assert.equal(missingPos, 0, "Phase 1: 0 entries without POS");
  assert.equal(defEnFaLeak, 0, "Phase 4: 0 Persian leaks in definitionEn");
  assert.ok(withWordFamily >= 750, `Phase 4: wordFamily >= 750, got ${withWordFamily}`);
  assert.ok(withColloc >= 150, `Phase 4: collocations >= 150, got ${withColloc}`);
  assert.ok(withNote >= 250, `Phase 4: pedagogical notes >= 250, got ${withNote}`);
  assert.equal(hiFreqIpa, hiFreqTotal, "Phase 4: 100% IPA on 3+ book single words");
  assert.equal(hiFreqDef, hiFreqTotal, "Phase 4: 100% English definition on 3+ book single words");

  for (const w of ["office", "fast", "letter", "new"]) {
    const item = await lookupLocalUniversalEntry(w);
    assert.ok(item?.phoneticUk && item?.phoneticUs && item.phoneticUk !== item.phoneticUs, `${w} must keep UK≠US IPA`);
  }

  const put = await lookupLocalUniversalEntry("put");
  assert.ok(put);
  const enrichedPut = await enrichEntryWithLocalIndex({ ...put });
  assert.ok((enrichedPut.relatedPhrases?.length ?? 0) >= 2, "Phase 2: put must have related phrasal verbs");

  assert.match(readSource("src/components/book/dictionary/book-dict-filter-bar.tsx"), /book-dict-filter-drawer/);

  const sent = extractActiveReadingSentence("Mr. Ali works hard. We must protect nature today.", ["protect"]);
  assert.equal(sent?.en, "We must protect nature today.");
  const offSent = await resolvePopupOfflineSentenceFa({
    sentence: "We must protect nature.", headword: "protect", isOfflineReady: true,
    translateOffline: async (tagged) => (tagged.includes("<b>protect</b>") ? "ما باید از طبیعت <b>محافظت</b> کنیم." : ""),
  });
  assert.equal(offSent.ok, true);
  if (offSent.ok) assert.ok(offSent.segments.some((s) => s.bold && s.text === "محافظت"));
});

test("Gen 5 Guard — Architecture: <=200 line ceiling, Zero-Pill, and >=11px typography across all dictionary & lookup files", () => {
  const strictCeilings: Record<string, number> = {
    "src/components/book/dictionary-view.tsx": 155,
    "src/components/book/dictionary/universal-entry-card.tsx": 180,
    "src/components/book/dictionary/word-book-badges.tsx": 140,
    "src/components/book/dictionary/use-universal-dict-lookup.ts": 150,
  };

  const allFiles = [
    ...listFiles("src/lib/dictionary", [".ts"]),
    ...listFiles("src/components/book/dictionary", [".ts", ".tsx"]),
    ...listFiles("src/components/book/lookup", [".ts", ".tsx"]),
    "src/components/book/dictionary-view.tsx",
    "scripts/build-compact-dict-index.ts",
  ];

  for (const rel of allFiles) {
    const lines = countLines(rel);
    const max = strictCeilings[rel] ?? 200;
    assert.ok(lines <= max, `${rel} exceeded ceiling: ${lines} > ${max}`);
  }

  const uiFiles = [
    ...listFiles("src/components/book/dictionary", [".tsx"]),
    ...listFiles("src/components/book/lookup", [".tsx"]),
    "src/components/book/dictionary-view.tsx",
  ];
  for (const rel of uiFiles) {
    const src = readSource(rel);
    assert.equal(src.includes("rounded-full"), false, `Zero-Pill violated in ${rel}`);
    assert.equal(/text-\[(?:[0-9]|10)(?:\.\d+)?px\]/.test(src), false, `Sub-11px font found in ${rel}`);
  }
});
