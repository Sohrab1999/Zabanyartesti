import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

function listTsFiles(relDir: string): string[] {
  const dir = path.join(ROOT, relDir);
  return fs
    .readdirSync(dir)
    .filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith(".test.ts"))
    .map((f) => path.join(relDir, f));
}

const PHASE2_FILES = [
  "src/components/book/flashcard/unified-srs-card-faces.tsx",
  "src/components/book/flashcard/unified-srs-card.tsx",
  "src/components/book/flashcard/flashcard-toolbar.tsx",
  "src/components/book/flashcard/flashcard-grade-bar.tsx",
  "src/components/book/flashcard/flashcard-mode-tabs.tsx",
  "src/components/book/flashcard/flashcard-desktop-sidebar.tsx",
  "src/components/book/flashcard/flashcard-play.tsx",
  "src/components/book/flashcard/flashcard-setup.tsx",
  "src/components/book/review/review-play-done-view.tsx",
  "src/components/book/review/review-setup-view.tsx",
  "src/components/book/review-view.tsx",
  "src/components/book/flashcard-view.tsx",
  "src/components/book/srs-stats-section.tsx",
];

test("Phase 2.1: UnifiedSrsCard & faces provide full feature parity and mobile-safe scroll", () => {
  const faces = read("src/components/book/flashcard/unified-srs-card-faces.tsx");
  const card = read("src/components/book/flashcard/unified-srs-card.tsx");

  assert.match(faces, /<FlashcardContextBack\b/, "back face renders bilingual FlashcardContextBack");
  assert.match(faces, /<VocabIllustration\b/, "faces integrate Word Atlas VocabIllustration");
  assert.match(faces, /showSlow/, "faces expose slow pronunciation button");
  assert.match(faces, /flip-back[^"]*overflow-y-auto/, "back face prevents mobile clipping with overflow-y-auto");
  assert.match(faces, /تکرار تثبیت همین جلسه/, "requeue kicker displayed cleanly as unboxed text");

  assert.match(card, /resolveBestPhonetic/, "UnifiedSrsCard resolves IPA via resolveBestPhonetic");
  assert.match(card, /<FlashcardToolbar\b/, "UnifiedSrsCard uses upgraded FlashcardToolbar");
  assert.match(card, /<FlashcardGradeBar\b/, "UnifiedSrsCard uses FlashcardGradeBar");
  assert.match(card, /<FlashcardDesktopSidebar\b/, "UnifiedSrsCard uses FlashcardDesktopSidebar");
  assert.match(card, /useTouchSwipe/, "UnifiedSrsCard supports mobile touch swipe");
  assert.doesNotMatch(card, /Date\.now\s*\(/, "UnifiedSrsCard must not call Date.now() in render");
});

test("Phase 2.1: FlashcardToolbar & DesktopSidebar expose Undo (Ctrl+Z) and safe Exit", () => {
  const toolbar = read("src/components/book/flashcard/flashcard-toolbar.tsx");
  const sidebar = read("src/components/book/flashcard/flashcard-desktop-sidebar.tsx");

  assert.match(toolbar, /واگرد/, "toolbar renders Undo action");
  assert.match(toolbar, /خروج/, "toolbar renders safe Exit action");
  assert.match(toolbar, /tabular-nums/, "toolbar counters use tabular-nums");
  assert.match(toolbar, /whitespace-nowrap/, "toolbar buttons prevent awkward text wrapping");

  assert.match(sidebar, /Ctrl\+Z/, "desktop sidebar documents Ctrl+Z undo shortcut");
  assert.match(sidebar, /واگرد/, "desktop sidebar exposes Undo guidance/action");
  assert.match(sidebar, /tabular-nums/, "desktop sidebar KPIs use tabular-nums");
});

test("Phase 2.2: Both ReviewView and FlashcardView wire useSrsCardSession and UnifiedSrsCard", () => {
  const reviewView = read("src/components/book/review-view.tsx");
  const flashcardView = read("src/components/book/flashcard-view.tsx");
  const reviewPlay = read("src/components/book/review/review-play-done-view.tsx");
  const flashcardPlay = read("src/components/book/flashcard/flashcard-play.tsx");

  assert.match(reviewView, /useSrsCardSession/, "ReviewView uses unified useSrsCardSession");
  assert.match(reviewView, /countBookDueSrs/, "ReviewView counts scoped due cards with countBookDueSrs");
  assert.match(reviewView, /useStarredWords/, "ReviewView wires starred words (fixes dead F key)");
  assert.match(reviewView, /useFlashcardPrefs/, "ReviewView syncs direction and autoSpeak via useFlashcardPrefs");
  assert.match(reviewView, /saveAttempt\(bookId,\s*"review"/, "ReviewView preserves saveAttempt(bookId, 'review')");

  assert.match(flashcardView, /useSrsCardSession/, "FlashcardView uses unified useSrsCardSession");
  assert.match(flashcardView, /bumpDailyReview:\s*true/, "FlashcardView bumps daily review counter");
  assert.match(flashcardView, /intent\.lesson/, "FlashcardView preserves PracticeIntent lesson wiring");
  assert.match(flashcardView, /saveAttempt\(bookId,\s*"flashcards"/, "FlashcardView preserves saveAttempt(bookId, 'flashcards')");

  assert.match(reviewPlay, /<UnifiedSrsCard\b/, "ReviewPlaySection delegates to UnifiedSrsCard");
  assert.match(flashcardPlay, /<UnifiedSrsCard\b/, "FlashcardPlayDeck delegates to UnifiedSrsCard");
  assert.doesNotMatch(flashcardPlay, /Date\.now\s*\(/, "FlashcardPlayDeck does not call Date.now()");
});

test("Phase 2.2: Zero static Badge imports and zero sub-11px typography across SRS studio", () => {
  const scopeFiles = [
    ...listTsFiles("src/components/book/review"),
    ...listTsFiles("src/components/book/flashcard"),
    "src/components/book/review-view.tsx",
    "src/components/book/flashcard-view.tsx",
    "src/components/book/srs-stats-section.tsx",
  ];

  const violations: string[] = [];
  for (const rel of scopeFiles) {
    const src = read(rel);
    if (/@\/components\/ui\/badge/.test(src)) {
      violations.push(`${rel}: static @/components/ui/badge import`);
    }
    const sub11 = src.match(/text-\[(?:8|9|10)(?:\.\d+)?px\]/g);
    if (sub11) {
      violations.push(`${rel}: sub-11px classes ${sub11.join(", ")}`);
    }
  }

  assert.deepEqual(violations, [], `Zero-Pill & >=11px violations:\n${violations.join("\n")}`);
});

test("Phase 2 architecture: every touched/created module stays strictly <= 200 lines", () => {
  const oversized: string[] = [];
  for (const rel of PHASE2_FILES) {
    const lines = read(rel).split("\n").length;
    if (lines > 200) oversized.push(`${rel}: ${lines} lines`);
  }
  assert.deepEqual(oversized, [], `Files exceeding 200 lines:\n${oversized.join("\n")}`);
});
