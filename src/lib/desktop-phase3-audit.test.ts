import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = process.cwd();

function readFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

describe("Desktop Optimization Phase 3 Audit (2-Column Studio for Flashcard, Review & Quiz + Keyboard UX)", () => {
  it("3-1: FlashcardDesktopSidebar exists and provides session stats, upcoming queue & keyboard HUD", () => {
    const sidebarSrc = readFile("src/components/book/flashcard/flashcard-desktop-sidebar.tsx");
    assert.ok(sidebarSrc.includes("export function FlashcardDesktopSidebar"), "FlashcardDesktopSidebar must be exported");
    assert.ok(sidebarSrc.includes("lg:sticky lg:top-20"), "Sidebar must be sticky on desktop");
    assert.ok(sidebarSrc.includes("واژه‌های نوبت بعد"), "Sidebar must render upcoming words queue");
    assert.ok(sidebarSrc.includes("میان‌برهای کیبورد دسکتاپ"), "Sidebar must render keyboard shortcuts HUD");
  });

  it("3-1: FlashcardView and ReviewView use 2-column desktop studio layout and full keyboard shortcuts", () => {
    const flashcardViewSrc = readFile("src/components/book/flashcard-view.tsx");
    const flashcardPlaySrc = readFile("src/components/book/flashcard/flashcard-play.tsx");
    const reviewViewSrc = readFile("src/components/book/review-view.tsx");
    const reviewPlaySrc = readFile("src/components/book/review/review-play-done-view.tsx");
    const unifiedCardSrc = readFile("src/components/book/flashcard/unified-srs-card.tsx");
    const keysSrc = readFile("src/components/book/flashcard/use-srs-card-keys.ts");

    assert.ok(
      unifiedCardSrc.includes("lg:grid-cols-[minmax(0,1fr)_320px]") && unifiedCardSrc.includes("<FlashcardDesktopSidebar"),
      "UnifiedSrsCard must use 2-column desktop grid and render FlashcardDesktopSidebar"
    );
    assert.ok(
      flashcardPlaySrc.includes("<UnifiedSrsCard"),
      "FlashcardPlayDeck must delegate to UnifiedSrsCard"
    );
    assert.ok(
      reviewPlaySrc.includes("<UnifiedSrsCard"),
      "ReviewPlaySection must delegate to UnifiedSrsCard"
    );
    assert.ok(
      flashcardViewSrc.includes("useSrsCardSession") && reviewViewSrc.includes("useSrsCardSession"),
      "FlashcardView and ReviewView must share useSrsCardSession keyboard engine"
    );
    assert.ok(
      keysSrc.includes('"4"') && keysSrc.includes('e.key === "S"') && keysSrc.includes("ArrowRight"),
      "useSrsCardKeys must support 1..4 grading, Arrow navigation, and S pronunciation shortcuts"
    );
  });

  it("3-2: QuizGame uses 2-column desktop layout with interactive Question Navigator Palette and keyboard shortcuts", () => {
    const questionCardSrc = readFile("src/components/book/games/quiz/question-card.tsx");
    const scorecardSrc = readFile("src/components/book/games/quiz/live-scorecard.tsx");
    const helpersSrc = readFile("src/components/book/games/quiz/quiz-helpers.ts");
    const sessionSrc = readFile("src/components/book/games/quiz/use-quiz-session.ts");

    assert.ok(
      questionCardSrc.includes("lg:grid-cols-[minmax(0,1fr)_280px]"),
      "Quiz QuestionCard must use 2-column desktop layout at lg+"
    );
    assert.ok(
      scorecardSrc.includes("onSelectQuestion") && scorecardSrc.includes("<button"),
      "QuizLiveScorecard must render interactive question buttons for jumping between questions"
    );
    assert.ok(
      helpersSrc.includes("toggleStarCurrent") && helpersSrc.includes('e.key === "Enter"'),
      "handleQuizKeydown must support 1..4, Enter/Space, and S star shortcut"
    );
    assert.ok(
      sessionSrc.includes("function jumpToQuestion"),
      "useQuizSession must expose jumpToQuestion handler"
    );
  });
});
