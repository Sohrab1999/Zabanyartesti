import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import {
  buildClozeContextParts,
  isSameMinedSentence,
  sanitizeSrsContext,
} from "./sentence-mining";

function makeMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() { return store.size; },
    clear() { store.clear(); },
    getItem(k: string) { return store.has(k) ? store.get(k)! : null; },
    key(i: number) { return Array.from(store.keys())[i] ?? null; },
    removeItem(k: string) { store.delete(k); },
    setItem(k: string, v: string) { store.set(k, String(v)); },
  };
}

describe("Gen 4 Phase 2 · Step 2.1 — Sentence Mining → SRS", () => {
  it("sanitizes sentence context and drops empty or non-string payloads safely", () => {
    assert.equal(sanitizeSrsContext(undefined), undefined);
    assert.equal(sanitizeSrsContext({ contextEn: "   " }), undefined);
    assert.deepEqual(
      sanitizeSrsContext({ contextEn: "  She   combed her hair. ", contextFa: "  او موهایش را شانه کرد. " }),
      { contextEn: "She combed her hair.", contextFa: "او موهایش را شانه کرد." },
    );
    assert.deepEqual(
      sanitizeSrsContext({ contextEn: "Take a seat.", contextFa: "   " }),
      { contextEn: "Take a seat." },
    );
  });

  it("matches mined sentences robustly ignoring punctuation/case differences", () => {
    assert.equal(isSameMinedSentence("She combed her hair.", "she combed her hair!"), true);
    assert.equal(isSameMinedSentence("She combed her hair.", "He bought a new comb."), false);
    assert.equal(isSameMinedSentence(undefined, "She combed her hair."), false);
  });

  it("builds accurate cloze blanks on exact, inflected, and phrasal targets without substring leaks", () => {
    const exact = buildClozeContextParts("Always carry a small comb with you.", "comb");
    assert.deepEqual(exact, { before: "Always carry a small ", target: "comb", after: " with you." });

    const inflected = buildClozeContextParts("She combed her hair carefully.", "comb");
    assert.deepEqual(inflected, { before: "She ", target: "combed", after: " her hair carefully." });

    const noFalseHit = buildClozeContextParts("This combination works really well.", "comb");
    assert.equal(noFalseHit, null);

    const phrase = buildClozeContextParts("They decided to take off early.", "take off");
    assert.deepEqual(phrase, { before: "They decided to ", target: "take off", after: " early." });
  });

  it("persists mined sentence context in SRS store, preserves it across grading/undo, and stays backwards-compatible", async () => {
    const mem = makeMemoryStorage();
    const g = globalThis as unknown as {
      window?: unknown;
      localStorage?: Storage;
      dispatchEvent?: (e: Event) => boolean;
      CustomEvent?: typeof CustomEvent;
    };
    const prevWindow = g.window;
    const prevLs = g.localStorage;
    g.localStorage = mem;
    g.window = {
      localStorage: mem,
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
    };

    try {
      const bookId = "vision-one";
      mem.setItem("visionone:active-book", bookId);
      // Seed legacy card without contextEn / contextFa to verify full backwards compatibility
      mem.setItem(
        `visionone:book:${bookId}:srs`,
        JSON.stringify({
          legacyWord: { ease: 2.5, interval: 3, reps: 2, lapses: 0, streak: 2, dueAt: Date.now() + 86_400_000, lastGrade: 2 },
        }),
      );

      const srs = await import("../srs-store");
      const initial = srs.readSrsItems();
      assert.ok(initial.legacyWord, "Legacy SRS card must load cleanly");
      assert.equal(initial.legacyWord.contextEn, undefined);

      // Mine a new word with sentence context
      assert.equal(srs.seedReviewWithSentence("comb", "She combed her hair.", "او موهایش را شانه کرد."), true);
      const afterMine = srs.readSrsItems();
      assert.equal(afterMine.comb?.contextEn, "She combed her hair.");
      assert.equal(afterMine.comb?.contextFa, "او موهایش را شانه کرد.");
      assert.equal(afterMine.comb?.reps, 1);

      // Grading must preserve mined contextEn & contextFa
      const beforeGrade = afterMine.comb;
      srs.gradeSrs("comb", 2);
      const afterGrade = srs.readSrsItems().comb;
      assert.equal(afterGrade?.contextEn, "She combed her hair.");
      assert.equal(afterGrade?.contextFa, "او موهایش را شانه کرد.");
      assert.equal(afterGrade?.reps, 2);

      // Undo via restoreSrsState must preserve context
      srs.restoreSrsState("comb", beforeGrade);
      assert.equal(srs.readSrsItems().comb?.contextEn, "She combed her hair.");

      // Re-mining with a different example updates context without resetting existing reps
      srs.gradeSrs("comb", 2);
      srs.seedReviewWithSentence("comb", "Buy a wooden comb.", "یک شانه چوبی بخر.");
      const updated = srs.readSrsItems().comb;
      assert.equal(updated?.contextEn, "Buy a wooden comb.");
      assert.equal(updated?.contextFa, "یک شانه چوبی بخر.");
      assert.equal(updated?.reps, 2);
    } finally {
      g.window = prevWindow;
      g.localStorage = prevLs;
    }
  });

  it("wires MineSentenceButton and MinedSentence cloze components cleanly within <=200 line ceilings and zero-pill discipline", () => {
    const root = process.cwd();
    const files = [
      "src/lib/dictionary/sentence-mining.ts",
      "src/lib/srs-store.ts",
      "src/components/book/dictionary/mine-sentence-button.tsx",
      "src/components/book/dictionary/interactive-example-row.tsx",
      "src/components/book/lookup/lookup-verb-and-srs-cards.tsx",
      "src/components/book/flashcard/mined-sentence-context.tsx",
      "src/components/book/flashcard/unified-srs-card.tsx",
      "src/components/book/flashcard/unified-srs-card-faces.tsx",
    ];
    for (const rel of files) {
      const src = readFileSync(resolve(root, rel), "utf8");
      const lines = src.split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling (${lines} lines)`);
    }

    const zeroPillFiles = [
      "src/components/book/dictionary/mine-sentence-button.tsx",
      "src/components/book/dictionary/interactive-example-row.tsx",
      "src/components/book/lookup/lookup-verb-and-srs-cards.tsx",
      "src/components/book/flashcard/mined-sentence-context.tsx",
    ];
    for (const rel of zeroPillFiles) {
      const src = readFileSync(resolve(root, rel), "utf8");
      assert.equal(src.includes("rounded-full"), false, `${rel} must follow Zero-Pill discipline (no rounded-full)`);
    }

    const rowSrc = readFileSync(resolve(root, "src/components/book/dictionary/interactive-example-row.tsx"), "utf8");
    assert.ok(rowSrc.includes("MineSentenceButton"), "InteractiveExampleRow must render MineSentenceButton");

    const snippetSrc = readFileSync(resolve(root, "src/components/book/lookup/lookup-verb-and-srs-cards.tsx"), "utf8");
    assert.ok(snippetSrc.includes("MineSentenceButton"), "QuickContextSnippet must render MineSentenceButton");

    const cardSrc = readFileSync(resolve(root, "src/components/book/flashcard/unified-srs-card.tsx"), "utf8");
    assert.ok(cardSrc.includes("srsItem?.contextEn") && cardSrc.includes("srsItem?.contextFa"));

    const facesSrc = readFileSync(resolve(root, "src/components/book/flashcard/unified-srs-card-faces.tsx"), "utf8");
    assert.ok(facesSrc.includes("MinedSentenceFrontCloze") && facesSrc.includes("MinedSentenceBackReveal"));
  });
});
