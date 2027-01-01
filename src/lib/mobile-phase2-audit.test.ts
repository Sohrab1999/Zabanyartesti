import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { resolveSwipeDirection } from "../hooks/use-touch-swipe";

const ROOT = process.cwd();

function readFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function lineCount(relPath: string): number {
  return readFile(relPath).split("\n").length;
}

describe("Mobile Optimization Phase 2 Audit (Touch Swipe Gestures & >= 40px Tap Targets)", () => {
  it("2-1 (a): resolveSwipeDirection detects horizontal right/left swipes and ignores vertical scroll or short taps", () => {
    assert.equal(resolveSwipeDirection(90, 15, 64), "right", "Horizontal drag > threshold right should return right");
    assert.equal(resolveSwipeDirection(-85, -10, 64), "left", "Horizontal drag < -threshold left should return left");
    assert.equal(resolveSwipeDirection(40, 5, 64), null, "Short horizontal drag below threshold should return null");
    assert.equal(resolveSwipeDirection(80, 95, 64), null, "Vertical scroll where dy dominates dx should return null");
  });

  it("2-1 (b): FlashcardPlayDeck and ReviewPlaySection integrate useTouchSwipe and mobile-specific touch hints", () => {
    const flashcardPlay = readFile("src/components/book/flashcard/flashcard-play.tsx");
    const reviewPlay = readFile("src/components/book/review/review-play-done-view.tsx");

    assert.ok(flashcardPlay.includes("useTouchSwipe"), "FlashcardPlayDeck must use useTouchSwipe");
    assert.ok(flashcardPlay.includes("swipe.handlers"), "FlashcardPlayDeck must attach swipe.handlers");
    assert.ok(flashcardPlay.includes("لمس برای معنی · کشیدن به راست/چپ برای ثبت"), "FlashcardPlayDeck must display mobile touch hint");
    assert.ok(lineCount("src/components/book/flashcard/flashcard-play.tsx") <= 200, "flashcard-play.tsx must be <= 200 lines");

    assert.ok(reviewPlay.includes("useTouchSwipe"), "ReviewPlaySection must use useTouchSwipe");
    assert.ok(reviewPlay.includes("swipe.handlers"), "ReviewPlaySection must attach swipe.handlers");
    assert.ok(reviewPlay.includes("لمس برای پاسخ · کشیدن به راست/چپ برای ثبت"), "ReviewPlaySection must display mobile touch hint");
    assert.ok(lineCount("src/components/book/review/review-play-done-view.tsx") <= 200, "review-play-done-view.tsx must be <= 200 lines");
  });

  it("2-2: VocabCardItem and QuestionCard enforce >= 40px (h-10 w-10) icon tap targets and min-h-[52px] quiz options on mobile", () => {
    const vocabItem = readFile("src/components/book/vocab/vocab-card-item.tsx");
    const questionCard = readFile("src/components/book/games/quiz/question-card.tsx");

    assert.ok(vocabItem.includes("h-10 w-10") && vocabItem.includes("sm:h-8 sm:w-8"), "VocabCardItem action buttons must be 40x40px on mobile");
    assert.ok(lineCount("src/components/book/vocab/vocab-card-item.tsx") <= 200, "vocab-card-item.tsx must be <= 200 lines");

    assert.ok(questionCard.includes("min-h-[52px]"), "QuestionCard options must have min-h-[52px] touch height");
    assert.ok(questionCard.includes("h-10 w-10") && questionCard.includes("min-h-11"), "QuestionCard star and next buttons must meet mobile tap target standards");
    assert.ok(lineCount("src/components/book/games/quiz/question-card.tsx") <= 200, "question-card.tsx must be <= 200 lines");
  });
});
