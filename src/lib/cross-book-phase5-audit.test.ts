import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import type { BookId } from "../data/books/types";
import type { VocabEntry } from "../data/types";
import {
  buildClozeDrill,
  buildClozeQuestion,
  formatPinnedSentenceNote,
} from "./context-cloze";
import {
  computeOverlapFromIndexes,
  getOverlapSummaryForWord,
} from "./cross-book-overlap";
import type { BookLightIndex } from "./cross-book-vocab-loaders";
import type { ContextSentence } from "./word-in-context";

const ROOT = process.cwd();
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const lineCount = (rel: string) => read(rel).split(/\r?\n/).length;

function makeSentence(en: string, spanStart: number, spanEnd: number, fa = "ترجمه"): ContextSentence {
  return {
    bookId: "vision-one",
    en,
    fa,
    level: "sentence",
    spanStart,
    spanEnd,
    refKind: "reading",
    refId: "r1#p0",
    sentIdx: 0,
    source: { lessonLabel: "درس ۱", contentType: "متن خواندنی", printedSource: "متن خواندنی · درس ۱" },
  };
}

function makeVocab(word: string, pos?: string): VocabEntry {
  return { word, meaning: "معنی", lesson: 1, lessonLabel: "درس ۱", grade: 10, pos };
}

test("Step 5.1: buildClozeQuestion masks exact span, prioritizes same-POS distractors, and formatPinnedSentenceNote deduplicates", () => {
  const s = makeSentence("We must protect nature for future generations.", 8, 15, "باید از طبیعت محافظت کنیم.");
  const pool: VocabEntry[] = [
    makeVocab("protect", "v"),
    makeVocab("destroy", "v"),
    makeVocab("create", "v"),
    makeVocab("improve", "v"),
    makeVocab("mountain", "n"),
  ];

  const q = buildClozeQuestion(s, pool, "v");
  assert.ok(q);
  assert.equal(q.beforeBlank, "We must ");
  assert.equal(q.answer, "protect");
  assert.equal(q.afterBlank, " nature for future generations.");
  assert.equal(q.options.length, 4);
  assert.ok(q.options.includes("protect"));
  assert.ok(q.options.includes("destroy"));
  assert.ok(q.options.includes("create"));
  assert.ok(q.options.includes("improve"));

  assert.equal(buildClozeQuestion(makeSentence("Bad span", 50, 60), pool), null);

  const drill = buildClozeDrill([s, s], pool, "v", 3);
  assert.equal(drill.length, 1, "Duplicate sentences should be deduplicated in drill");

  const pinned1 = formatPinnedSentenceNote("", s, 500);
  assert.equal(pinned1.alreadyPinned, false);
  assert.ok(pinned1.nextNote.includes("We must protect nature"));
  assert.ok(pinned1.nextNote.includes("باید از طبیعت محافظت کنیم."));

  const pinned2 = formatPinnedSentenceNote(pinned1.nextNote, s, 500);
  assert.equal(pinned2.alreadyPinned, true);
});

test("Step 5.2: computeOverlapFromIndexes classifies prereq, higher, collocation, and runs well under 50ms", () => {
  const mkIdx = (words: string[]): BookLightIndex => ({
    vocab: new Map(words.map((w) => [w, makeVocab(w)])),
    dict: new Map(),
    verbByForm: new Map(),
    lessonLabels: new Map(),
  });

  const others = new Map<BookId, BookLightIndex>([
    ["grade-8", mkIdx(["nature", "protect"])],
    ["grade-9", mkIdx(["protect"])],
    ["grade-12", mkIdx(["protect", "energy"])],
    ["collocations", mkIdx(["protect"])],
  ]);

  const activeWords = Array.from({ length: 250 }, (_, i) => ({
    word: i === 0 ? "protect" : i === 1 ? "energy" : `word${i}`,
  }));

  const t0 = performance.now();
  const map = computeOverlapFromIndexes("vision-one", activeWords, others);
  const elapsedMs = performance.now() - t0;

  assert.ok(elapsedMs < 50, `Overlap analysis took ${elapsedMs.toFixed(1)}ms (must be < 50ms)`);

  const protect = getOverlapSummaryForWord(map, "protect");
  assert.ok(protect);
  assert.equal(protect.prereqCount, 2);
  assert.equal(protect.higherCount, 1);
  assert.equal(protect.hasCollocation, true);

  const energy = getOverlapSummaryForWord(map, "energy");
  assert.ok(energy);
  assert.equal(energy.prereqCount, 0);
  assert.equal(energy.higherCount, 1);
  assert.equal(energy.hasCollocation, false);
});

test("Phase 5 architectural contracts: Cloze, Pin-to-Note, Idle Overlap, Shared Filter, Zero-Pill, and <=200 lines", () => {
  const card = read("src/components/book/lookup/interactive-sentence-card.tsx");
  assert.ok(card.includes("onPinNote"), "InteractiveSentenceCard must support Pin-to-Note");
  assert.equal(/\brounded-full\b/.test(card), false, "InteractiveSentenceCard must stay Zero-Pill");

  const clozeUi = read("src/components/book/lookup/contextual-cloze-panel.tsx");
  assert.equal(/\brounded-full\b/.test(clozeUi), false, "ContextualClozePanel must stay Zero-Pill");
  assert.equal(/\btext-\[(?:8|9|10)(?:\.\d+)?px\]/.test(clozeUi), false, "ContextualClozePanel Persian labels must stay >= 11px");

  const overlapSvc = read("src/lib/cross-book-overlap.ts");
  assert.ok(overlapSvc.includes("requestIdleCallback"), "cross-book-overlap must schedule background work via requestIdleCallback");

  const filterBar = read("src/components/book/vocab/vocab-filter-bar.tsx");
  assert.ok(filterBar.includes('"shared"') && filterBar.includes("مشترک با کتاب‌ها"), "VocabFilterBar must expose optional shared cross-book filter");

  assert.ok(read("src/components/book/vocab/word-cross-context-accordion.tsx").includes("<ContextualClozePanel"));
  assert.ok(read("src/components/book/dictionary/word-book-badges.tsx").includes("<ContextualClozePanel"));
  assert.ok(read("src/components/book/vocab/desktop-word-inspector.tsx").includes("<WordOverlapBadge"));
  assert.ok(read("src/components/book/vocab/mobile-word-sheet.tsx").includes("<WordOverlapBadge"));

  const phase5Files = [
    "src/lib/context-cloze.ts",
    "src/hooks/use-pin-sentence-note.ts",
    "src/lib/cross-book-overlap.ts",
    "src/components/book/lookup/contextual-cloze-panel.tsx",
    "src/components/book/vocab/word-overlap-badge.tsx",
    "src/components/book/vocab/use-vocab-grid-prefs.ts",
    "src/components/book/lookup/interactive-sentence-card.tsx",
    "src/components/book/word-context-section.tsx",
    "src/components/book/dictionary/word-book-badges.tsx",
    "src/components/book/vocab/word-cross-context-accordion.tsx",
    "src/components/book/vocab/vocab-filter-bar.tsx",
    "src/components/book/vocab-card-grid.tsx",
    "src/components/book/vocab/desktop-word-inspector.tsx",
    "src/components/book/vocab/mobile-word-sheet.tsx",
    "src/lib/cross-book-phase5-audit.test.ts",
  ];
  for (const rel of phase5Files) {
    const lines = lineCount(rel);
    assert.ok(lines <= 200, `${rel} has ${lines} lines (must be <= 200)`);
  }
});
