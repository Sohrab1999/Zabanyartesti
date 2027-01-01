import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  forwardForms,
  inflectionCandidates,
  normalizeWord,
  sameNormalizedWord,
  splitVerbForms,
} from "./word-morphology";
import { createResilientLoader, DEFAULT_LOOKUP_LRU_CAP, LruCache } from "./lru-cache";
import { lookupCrossBookWithStatus } from "./cross-book-vocab";
import { lookupSentencesWithStatus, WAVE2_BATCH_SIZE } from "./word-in-context";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

test("Phase 1.1: unified word-morphology handles 18+ inflection, doubling, -s verb, and slash-verb edge cases", () => {
  assert.equal(normalizeWord("  Teacher’s! "), "teacher's");
  assert.equal(sameNormalizedWord("Studied.", "studied"), true);

  assert.ok(inflectionCandidates("studied").includes("study"), "studied -> study");
  assert.ok(inflectionCandidates("carried").includes("carry"), "carried -> carry");
  assert.ok(inflectionCandidates("tried").includes("try"), "tried -> try");
  assert.ok(inflectionCandidates("studies").includes("study"), "studies -> study");
  assert.ok(inflectionCandidates("running").includes("run"), "running -> run");
  assert.ok(inflectionCandidates("stopped").includes("stop"), "stopped -> stop");
  assert.ok(inflectionCandidates("planned").includes("plan"), "planned -> plan");
  assert.ok(inflectionCandidates("making").includes("make"), "making -> make");
  assert.ok(inflectionCandidates("bigger").includes("big"), "bigger -> big");
  assert.ok(inflectionCandidates("biggest").includes("big"), "biggest -> big");
  assert.ok(inflectionCandidates("happier").includes("happy"), "happier -> happy");
  assert.ok(inflectionCandidates("happiest").includes("happy"), "happiest -> happy");
  assert.ok(inflectionCandidates("quickly").includes("quick"), "quickly -> quick");
  assert.ok(inflectionCandidates("happily").includes("happy"), "happily -> happy");
  assert.ok(inflectionCandidates("discusses").includes("discuss"), "discusses -> discuss");
  assert.ok(inflectionCandidates("discussed").includes("discuss"), "discussed -> discuss");

  const discussForms = forwardForms("discuss");
  assert.ok(discussForms.includes("discusses"), "forwardForms(discuss) -> discusses");
  assert.ok(discussForms.includes("discussed"), "forwardForms(discuss) -> discussed");
  assert.ok(discussForms.includes("discussing"), "forwardForms(discuss) -> discussing");

  const stopForms = forwardForms("stop");
  assert.ok(stopForms.includes("stopped"), "forwardForms(stop) -> stopped");
  assert.ok(stopForms.includes("stopping"), "forwardForms(stop) -> stopping");

  assert.deepEqual(splitVerbForms("was / were"), ["was", "were"]);
  assert.deepEqual(splitVerbForms("got / gotten"), ["got", "gotten"]);
  assert.deepEqual(splitVerbForms("burnt/burned"), ["burnt", "burned"]);
});

test("Phase 1.1: zero duplicated normalize/inflectionCandidates definitions across loaders and hit item", () => {
  const crossLoaders = readSrc("src/lib/cross-book-vocab-loaders.ts");
  const ctxText = readSrc("src/lib/word-in-context-text.ts");
  const hitItem = readSrc("src/components/book/lookup/cross-book-hit-item.tsx");

  assert.ok(!crossLoaders.includes("export function normalize("), "cross-book-vocab-loaders must not redefine normalize");
  assert.ok(!crossLoaders.includes("export function inflectionCandidates("), "cross-book-vocab-loaders must not redefine inflectionCandidates");
  assert.ok(!ctxText.includes("export function normalize("), "word-in-context-text must not redefine normalize");
  assert.ok(!ctxText.includes("export function inflectionCandidates("), "word-in-context-text must not redefine inflectionCandidates");
  assert.ok(!hitItem.includes("function sameAsSelection("), "cross-book-hit-item must import sameNormalizedWord");
});

test("Phase 1.2: LruCache caps at 150 entries with recency refresh and createResilientLoader recovers after failure", async () => {
  assert.equal(DEFAULT_LOOKUP_LRU_CAP, 150);
  const lru = new LruCache<string, number>(3);
  lru.set("a", 1);
  lru.set("b", 2);
  lru.set("c", 3);
  assert.equal(lru.get("a"), 1); // refreshes "a", so "b" is oldest
  lru.set("d", 4);
  assert.equal(lru.size, 3);
  assert.equal(lru.has("b"), false);
  assert.equal(lru.has("a"), true);
  assert.equal(lru.has("d"), true);

  let attempts = 0;
  const resilient = createResilientLoader<string, { ok: boolean }>(async () => {
    attempts += 1;
    if (attempts === 1) throw new Error("simulated offline chunk error");
    return { ok: true };
  });

  const first = await resilient.load("grade-8");
  assert.equal(first, null, "First failed chunk load should return null");
  assert.equal(resilient.loadedCount(), 0, "Failed load must not populate cache");

  const second = await resilient.load("grade-8");
  assert.deepEqual(second, { ok: true }, "Retry after transient failure must succeed");
  assert.equal(attempts, 2);
  assert.equal(resilient.loadedCount(), 1);
});

test("Phase 1.2 & 1.3: UI components remove mountedRef, expose Retry, and support Wave 2 expand + supplemental grouping", async () => {
  const ctxSection = readSrc("src/components/book/word-context-section.tsx");
  const crossSection = readSrc("src/components/book/cross-book-section.tsx");
  const ctxHook = readSrc("src/components/book/lookup/use-word-context-lookup.ts");

  assert.ok(!ctxSection.includes("mountedRef"), "WordContextSection must not use stale mountedRef guard");
  assert.ok(ctxSection.includes("expandToAllBooks"), "WordContextSection must support explicit expandToAllBooks toggle");
  assert.ok(ctxSection.includes("تلاش مجدد"), "WordContextSection must render a Retry button in unavailable state");
  assert.ok(crossSection.includes("تلاش مجدد"), "CrossBookSection must render a Retry button in unavailable state");
  assert.ok(crossSection.includes("کتاب‌های مکمل"), "CrossBookSection must display supplemental Collocations/Hill group");
  assert.ok(ctxHook.includes("export function useWordContextLookup"), "useWordContextLookup hook must be exported");

  assert.equal(WAVE2_BATCH_SIZE, 3);

  const crossRes = await lookupCrossBookWithStatus("vision-one", "make");
  assert.equal(crossRes.degraded, false);
  assert.ok(crossRes.gradedHits.length > 0, "Expected graded hits for common word 'make'");
  assert.ok(
    crossRes.supplementalHits.length > 0,
    "Wave 2 supplemental hits (Collocations/Hill) must not be starved when Wave 1 has hits",
  );
  assert.ok(crossRes.hits.length <= 6);

  const sentRes = await lookupSentencesWithStatus("vision-one", "make", {
    includeWave2: true,
    batchSize: 2,
    limit: 6,
  });
  assert.equal(sentRes.degraded, false);
  assert.ok(sentRes.sentences.length > 0 && sentRes.sentences.length <= 6);
});

test("Phase 1 architecture ceiling: all Phase 1 created/modified files stay strictly <= 200 lines", () => {
  const phase1Files = [
    "src/lib/word-morphology.ts",
    "src/lib/lru-cache.ts",
    "src/lib/cross-book-vocab-loaders.ts",
    "src/lib/cross-book-vocab.ts",
    "src/lib/word-in-context-text.ts",
    "src/lib/word-in-context-loaders.ts",
    "src/lib/word-in-context.ts",
    "src/components/book/lookup/cross-book-store.ts",
    "src/components/book/lookup/use-word-context-lookup.ts",
    "src/components/book/lookup/cross-book-hit-item.tsx",
    "src/components/book/cross-book-section.tsx",
    "src/components/book/word-context-section.tsx",
    "src/lib/cross-book-phase1-audit.test.ts",
  ];
  for (const rel of phase1Files) {
    const lines = readSrc(rel).trimEnd().split("\n").length;
    assert.ok(lines <= 200, `${rel} has ${lines} lines (strict ceiling is 200)`);
  }
});
