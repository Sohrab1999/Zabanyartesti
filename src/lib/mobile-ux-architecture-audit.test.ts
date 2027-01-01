import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test, { describe } from "node:test";
import { resolveVocabRevealConfig } from "@/components/book/vocab-card-grid";
import { resolveSwipeDirection } from "@/hooks/use-touch-swipe";

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

describe("Comprehensive Mobile UX & Touch Ergonomics Audit (Phases 1 to 4)", () => {
  test("Phase 1: AppHeader mobile context, categorized MobileNav, horizontal lesson strip & scroll-trap removal", () => {
    const headerSrc = readSrc("src/components/book/app-header.tsx");
    assert.ok(headerSrc.includes("activeTabLabel"), "AppHeader must display active tab label on mobile");

    const navSrc = readSrc("src/components/book/mobile-nav.tsx");
    assert.ok(navSrc.includes("getGroupedBookNav"), "MobileNav must categorize secondary items via getGroupedBookNav");
    assert.ok(navSrc.includes("max-h-[75dvh]"), "MobileNav sheet must cap height at 75dvh");

    const vocabSrc = readSrc("src/components/book/vocabulary-view.tsx");
    assert.ok(vocabSrc.includes("overflow-x-auto") && vocabSrc.includes("snap-x"), "VocabularyView must use a horizontal snap-x lesson strip on mobile");

    const notebookSrc = readSrc("src/components/book/notebook-view.tsx");
    assert.ok(!notebookSrc.includes("max-h-96"), "NotebookView must not trap mobile touch scroll inside max-h-96");
    assert.ok(notebookSrc.includes("lg:max-h-[68vh]"), "NotebookView must scope independent list scrolling to lg+");
  });

  test("Phase 2: Touch swipe gestures (useTouchSwipe) and >= 40px (h-10 w-10) tap targets", () => {
    assert.equal(resolveSwipeDirection(90, 8), "right");
    assert.equal(resolveSwipeDirection(-90, 8), "left");
    assert.equal(resolveSwipeDirection(80, 95), null);

    const flashcardSrc = readSrc("src/components/book/flashcard/flashcard-play.tsx");
    assert.ok(flashcardSrc.includes("useTouchSwipe"), "FlashcardPlayDeck must integrate useTouchSwipe");

    const reviewSrc = readSrc("src/components/book/review/review-play-done-view.tsx");
    assert.ok(reviewSrc.includes("useTouchSwipe"), "ReviewPlaySection must integrate useTouchSwipe");

    const cardItemSrc = readSrc("src/components/book/vocab/vocab-card-item.tsx");
    assert.ok(cardItemSrc.includes("h-10 w-10"), "VocabCardItem must enforce 40x40px (h-10 w-10) touch targets on mobile");

    const quizCardSrc = readSrc("src/components/book/games/quiz/question-card.tsx");
    assert.ok(quizCardSrc.includes("min-h-[52px]"), "QuestionCard options must have min-h-[52px] touch height");
  });

  test("Phase 3: MobileWordSheet bottom sheet, NotebookView floating action bar, and virtual-keyboard safe search", () => {
    const sheetSrc = readSrc("src/components/book/vocab/mobile-word-sheet.tsx");
    assert.ok(sheetSrc.includes("DrawerContent") && sheetSrc.includes("max-h-[80dvh]"), "MobileWordSheet must render a 80dvh DrawerContent");

    const notebookSrc = readSrc("src/components/book/notebook-view.tsx");
    assert.ok(
      notebookSrc.includes("fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))]"),
      "NotebookView must render a thumb-zone floating action bar on mobile",
    );

    const searchSrc = readSrc("src/components/book/global-search.tsx");
    assert.ok(searchSrc.includes("max-h-[55dvh]"), "GlobalSearch must cap CommandList height at 55dvh for mobile keyboards");
    assert.ok(searchSrc.includes("پاک کردن عبارت جستجو"), "GlobalSearch must include a quick clear (X) button");
  });

  test("Phase 4-1: content-visibility:auto on 3D cards and adaptive mobile batch size (resolveVocabRevealConfig)", () => {
    const cardItemSrc = readSrc("src/components/book/vocab/vocab-card-item.tsx");
    assert.ok(
      cardItemSrc.includes("[content-visibility:auto]") && cardItemSrc.includes("[contain-intrinsic-size:0_142px]"),
      "VocabCardItem must apply content-visibility:auto and contain-intrinsic-size:0_142px to offload off-screen 3D GPU layers",
    );

    const mobileCardsCfg = resolveVocabRevealConfig("cards", true);
    assert.deepEqual(mobileCardsCfg, { initial: 24, step: 48 }, "Mobile cards mode must use smaller batch { initial: 24, step: 48 }");

    const mobileTableCfg = resolveVocabRevealConfig("table", true);
    assert.deepEqual(mobileTableCfg, { initial: 60, step: 80 }, "Mobile table mode must use batch { initial: 60, step: 80 }");

    const desktopCardsCfg = resolveVocabRevealConfig("cards", false);
    assert.deepEqual(desktopCardsCfg, { initial: 60, step: 120 }, "Desktop cards mode must preserve { initial: 60, step: 120 }");
  });
});
