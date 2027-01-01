import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const ROOT = process.cwd();
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const lineCount = (rel: string) => read(rel).split(/\r?\n/).length;

test("Step 4.1: WordCrossContextAccordion is lazy-mounted, <=150 lines, Zero-Pill, and installed in DesktopWordInspector & MobileWordSheet", () => {
  const accordionPath = "src/components/book/vocab/word-cross-context-accordion.tsx";
  const accordion = read(accordionPath);

  assert.ok(lineCount(accordionPath) <= 150, `${accordionPath} must be <= 150 lines`);
  assert.ok(accordion.includes("open: false"), "Accordion must start collapsed by default (zero initial render cost)");
  assert.ok(accordion.includes("{isOpen && ("), "WordContextSection & CrossBookSection must mount lazily only when open");
  assert.ok(accordion.includes("<WordContextSection"), "Accordion must mount WordContextSection");
  assert.ok(accordion.includes("<CrossBookSection"), "Accordion must mount CrossBookSection");
  assert.equal(/\brounded-full\b/.test(accordion), false, "Accordion must follow Zero-Pill discipline");
  assert.equal(/\btext-\[(?:8|9|10)(?:\.\d+)?px\]/.test(accordion), false, "Accordion Persian labels must stay >= 11px");

  const desktopInspector = read("src/components/book/vocab/desktop-word-inspector.tsx");
  const mobileSheet = read("src/components/book/vocab/mobile-word-sheet.tsx");

  assert.ok(desktopInspector.includes("<WordCrossContextAccordion"), "DesktopWordInspector must render WordCrossContextAccordion");
  assert.ok(mobileSheet.includes("<WordCrossContextAccordion"), "MobileWordSheet must render WordCrossContextAccordion");
  assert.ok(mobileSheet.includes("onAfterJump={() => onOpenChange(false)}"), "MobileWordSheet must close sheet after cross-book jump");
});

test("Step 4.2: FlashcardContextBack uses debounced flip-gated lookup, SpeakButton, <mark>, Persian translation, and cross-book jump", () => {
  const backPath = "src/components/book/flashcard/flashcard-context-back.tsx";
  const back = read(backPath);

  assert.ok(lineCount(backPath) <= 150, `${backPath} must be <= 150 lines`);
  assert.ok(back.includes("FLIP_CONTEXT_DEBOUNCE_MS"), "FlashcardContextBack must debounce lookup after flip");
  assert.ok(back.includes("flipped && bookId && norm"), "Lookup must stay disabled while card is unflipped");
  assert.ok(back.includes("useWordContextLookup(bookId, norm, true, enabled)"), "Must gate word-in-context lookup by debounced enabled flag");
  assert.ok(back.includes("useCrossBookLookup(bookId, norm, enabled)"), "Must gate cross-book lookup by debounced enabled flag");
  assert.ok(back.includes("<SpeakButton"), "Must provide audio playback on real sentence");
  assert.ok(back.includes("<mark"), "Must highlight target word span in real sentence");
  assert.ok(back.includes("realSent.fa"), "Must display Persian translation for bilingual reinforcement");
  assert.ok(back.includes("requestCrossBookJump"), "Must support one-click cross-book jump from presence tag");
  assert.equal(/\brounded-full\b/.test(back), false, "FlashcardContextBack must follow Zero-Pill discipline");
  assert.equal(/\btext-\[(?:8|9|10)(?:\.\d+)?px\]/.test(back), false, "FlashcardContextBack Persian labels must stay >= 11px");

  const playDeck = read("src/components/book/flashcard/flashcard-play.tsx");
  assert.ok(playDeck.includes("<FlashcardContextBack"), "FlashcardPlayDeck must render FlashcardContextBack on card back");
  assert.ok(playDeck.includes("flipped={flipped}"), "FlashcardPlayDeck must forward flipped state to FlashcardContextBack");
});

test("Phase 4 architecture ceiling: all created/modified Phase 4 files stay strictly <= 200 lines", () => {
  const phase4Files = [
    "src/components/book/vocab/word-cross-context-accordion.tsx",
    "src/components/book/vocab/desktop-word-inspector.tsx",
    "src/components/book/vocab/mobile-word-sheet.tsx",
    "src/components/book/flashcard/flashcard-context-back.tsx",
    "src/components/book/flashcard/flashcard-play.tsx",
    "src/lib/cross-book-phase4-audit.test.ts",
  ];
  for (const rel of phase4Files) {
    const lines = lineCount(rel);
    assert.ok(lines <= 200, `${rel} has ${lines} lines (must be <= 200)`);
  }
});
