import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { getConfusableGroup, getConfusableGroupCount } from "./confusables-lexicon";
import { resolveDictShortcut } from "./dict-shortcuts";
import { fastSuggestDictionaryWords, resetFastSuggestCache } from "./fast-suggest-index";
import { getPedagogicalNote, getPedagogicalNoteCount } from "./pedagogical-notes";
import {
  OFFLINE_TRANSLATE_BADGE_LABEL,
  isFreeSentenceQuery,
  parseSafeBoldSegments,
  resolveExampleTranslationWithFallback,
  resolveLookupWithOfflineFallback,
  wrapTargetWordWithBold,
} from "./tiny-translate-fallback";
import { TINY_TRANSLATE_EN_FA_PACKS } from "./tiny-translate-protocol";
import { analyzeWordJourney } from "./word-journey";
import { DEFAULT_WORD_LISTS, parseWordLists } from "./word-lists-store";
import { readSrsItems, seedReviewWithSentence } from "../srs-store";

const ROOT = process.cwd();
const readSource = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const countLines = (rel: string) => readSource(rel).split(/\r?\n/).length;

function listFiles(dirRel: string, exts: readonly string[]): string[] {
  const abs = path.join(ROOT, dirRel);
  if (!fs.existsSync(abs)) return [];
  return fs
    .readdirSync(abs)
    .filter((f) => exts.some((ext) => f.endsWith(ext)))
    .map((f) => path.join(dirRel, f));
}

test("Gen 4 Guard — Phase 1: Pedagogical lexicon (>=150) & bidirectional Confusables (>=30)", () => {
  assert.ok(getPedagogicalNoteCount() >= 150, `Expected >= 150 pedagogical notes, got ${getPedagogicalNoteCount()}`);
  assert.equal(getPedagogicalNote("advice")?.countability, "U");
  assert.ok(getPedagogicalNote("depend")?.pattern?.toLowerCase().includes("on"));
  assert.ok(getPedagogicalNote("interested")?.pattern?.toLowerCase().includes("in"));

  assert.ok(getConfusableGroupCount() >= 30, `Expected >= 30 confusable groups, got ${getConfusableGroupCount()}`);
  for (const pair of [["say", "tell"], ["borrow", "lend"], ["make", "do"], ["affect", "effect"], ["sensible", "sensitive"]]) {
    const g0 = getConfusableGroup(pair[0]);
    const g1 = getConfusableGroup(pair[1]);
    assert.ok(g0 && g1, `Missing confusable group for ${pair.join("/")}`);
    assert.equal(g0.id, g1.id, `Confusable pair ${pair.join("/")} must resolve to the same group`);
  }
});

test("Gen 4 Guard — Phase 2: Sentence Mining integrates with SRS without losing context metadata", () => {
  const word = "gen4guardword";
  const seeded = seedReviewWithSentence(word, "We should protect wild animals.", "ما باید از حیوانات وحشی محافظت کنیم.");
  assert.equal(seeded, true);
  const item = readSrsItems()[word];
  assert.ok(item, "Seeded word must exist in srs-store");
  assert.equal(item.contextEn, "We should protect wild animals.");
  assert.equal(item.contextFa, "ما باید از حیوانات وحشی محافظت کنیم.");
});

test("Gen 4 Guard — Phase 3 & 4: Word Journey, Cold Start < 400ms, Persian Reverse Search, Lists & Shortcuts", async () => {
  const journey = analyzeWordJourney([
    { bookId: "grade-12", bookTitle: "Vision 3", gradeLabel: "دوازدهم", lessonLabel: "درس ۱", meaningFa: "محافظت" },
    { bookId: "grade-7", bookTitle: "Prospect 1", gradeLabel: "هفتم", lessonLabel: "درس ۲", meaningFa: "محافظت" },
    { bookId: "vision-one", bookTitle: "Vision 1", gradeLabel: "دهم", lessonLabel: "درس ۱", meaningFa: "محافظت" },
  ]);
  assert.equal(journey.isHighFrequencyExam, true);
  assert.deepEqual(journey.journeySteps.map((s) => s.bookId), ["grade-7", "vision-one", "grade-12"]);

  await fastSuggestDictionaryWords("co", 6); // گرم‌سازی یک‌بارهٔ ماژول‌های TS
  resetFastSuggestCache();
  const t0 = performance.now();
  const enSugs = await fastSuggestDictionaryWords("prot", 6);
  const coldMs = performance.now() - t0;
  assert.ok(coldMs < 400, `Cold Start fast-suggest exceeded 400ms: ${coldMs.toFixed(1)}ms`);
  assert.ok(enSugs.some((s) => s.headword.toLowerCase() === "protect"));

  const faSugs = await fastSuggestDictionaryWords("تصمیم گرفتن", 8);
  assert.ok(faSugs.length > 0, "Persian reverse search should return collocation/phrase matches");
  assert.ok(faSugs.some((s) => s.entryKind === "collocation" || s.entryKind === "phrase"));

  const recoveredLists = parseWordLists("{corrupt json");
  assert.equal(recoveredLists.length, DEFAULT_WORD_LISTS.length);
  assert.equal(resolveDictShortcut({ key: "/" }, { hasEntry: false, hasClosablePanel: false }), "focus-search");
  assert.equal(resolveDictShortcut({ key: "s", target: { tagName: "INPUT" } }, { hasEntry: true, hasClosablePanel: true }), null);
});

test("Gen 4 Guard — Phase 5: Opt-in TinyTranslate packs, iframe-safe worker, 3-tier fallback & safe <b>", async () => {
  assert.equal(TINY_TRANSLATE_EN_FA_PACKS.length, 7);
  const workerSrc = readSource("public/workers/tiny-translate.worker.js");
  assert.equal(workerSrc.includes("SharedArrayBuffer"), false);
  assert.equal(workerSrc.includes("Atomics"), false);

  assert.equal(isFreeSentenceQuery("make a decision"), false);
  assert.equal(isFreeSentenceQuery("We must protect nature for future generations."), true);
  assert.equal(wrapTargetWordWithBold("We protect nature.", "protect"), "We <b>protect</b> nature.");
  assert.deepEqual(parseSafeBoldSegments("ما <b>محافظت</b> می‌کنیم"), [
    { text: "ما ", bold: false },
    { text: "محافظت", bold: true },
    { text: " می‌کنیم", bold: false },
  ]);

  const exRes = await resolveExampleTranslationWithFallback({
    sentence: "We protect wild nature.",
    headword: "protect",
    isOnline: false,
    isOfflineReady: true,
    fetchServerTranslation: async () => ({ ok: false }),
    translateOffline: async (t) => `ما از طبیعت <b>محافظت</b> می‌کنیم (${t.includes("<b>") ? "ok" : "bad"})`,
  });
  assert.equal(exRes.ok, true);
  if (exRes.ok) {
    assert.equal(exRes.origin, "tinytranslate");
    assert.ok(exRes.fa.includes("(ok)"));
  }

  const lookupRes = await resolveLookupWithOfflineFallback({
    query: "resilience",
    isOnline: false,
    isOfflineReady: true,
    fetchBookEntry: async () => null,
    fetchAiOrCacheEntry: async () => ({ ok: false }),
    translateOffline: async () => "تاب‌آوری",
  });
  assert.equal(lookupRes.kind, "entry");
  if (lookupRes.kind === "entry") {
    assert.equal(lookupRes.origin, "tinytranslate");
    assert.equal(lookupRes.entry.senses[0].contextHintFa, OFFLINE_TRANSLATE_BADGE_LABEL);
  }
});

test("Gen 4 Guard — Architecture: strict line ceilings, Zero-Pill (no rounded-full), and >=11px typography across all dictionary files", () => {
  const strictCeilings: Record<string, number> = {
    "src/components/book/dictionary-view.tsx": 155,
    "src/components/book/dictionary/universal-entry-card.tsx": 180,
    "src/components/book/dictionary/word-book-badges.tsx": 140,
    "src/components/book/dictionary/use-universal-dict-lookup.ts": 150,
  };

  const allFiles = [
    ...listFiles("src/lib/dictionary", [".ts"]),
    ...listFiles("src/components/book/dictionary", [".ts", ".tsx"]),
    "src/components/book/dictionary-view.tsx",
    "public/workers/tiny-translate.worker.js",
  ];

  for (const rel of allFiles) {
    const lines = countLines(rel);
    const max = strictCeilings[rel] ?? 200;
    assert.ok(lines <= max, `${rel} exceeded ceiling: ${lines} > ${max}`);
  }

  const uiFiles = [
    ...listFiles("src/components/book/dictionary", [".tsx"]),
    "src/components/book/dictionary-view.tsx",
  ];
  for (const rel of uiFiles) {
    const src = readSource(rel);
    assert.equal(src.includes("rounded-full"), false, `Zero-Pill violated (rounded-full) in ${rel}`);
    assert.equal(/text-\[(?:[0-9]|10)px\]/.test(src), false, `Sub-11px font found in ${rel}`);
  }
});
