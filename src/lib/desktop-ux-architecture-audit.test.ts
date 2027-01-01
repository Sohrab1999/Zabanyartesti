import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = process.cwd();

function readFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function lineCount(relPath: string): number {
  return readFile(relPath).split("\n").length;
}

describe("Desktop UX & Architecture Comprehensive Audit (Phases 1 to 4)", () => {
  it("Phase 1: DesktopSidebar Pin/Collapse, Ctrl+B shortcut, lg:flex breakpoint & Side-by-Side Bilingual Reading", () => {
    const pinHook = readFile("src/components/book/shell/use-sidebar-pin.ts");
    const sidebar = readFile("src/components/book/desktop-sidebar.tsx");
    const page = readFile("src/app/page.tsx");
    const readingCard =
      readFile("src/components/book/texts/reading-card.tsx") +
      readFile("src/components/book/texts/story-magazine-scene.tsx");

    assert.ok(pinHook.includes("visionone:desktop-sidebar-pinned"), "Pin state must persist in localStorage");
    assert.ok(pinHook.includes('e.key.toLowerCase() === "b"'), "Ctrl+B shortcut must be supported");
    assert.ok(sidebar.includes("lg:flex"), "DesktopSidebar must activate from lg breakpoint (1024px+)");
    assert.ok(page.includes("xl:max-w-[1440px]"), "Main shell must expand to 1440px on large screens");
    assert.ok(readingCard.includes("lg:grid-cols-2") && readingCard.includes("max-w-[65ch]"), "ReadingCard must provide side-by-side bilingual layout with 65ch measure");
  });

  it("Phase 2: HomeView 12-column Bento Grid & NotebookView 2-column Master-Detail Inspector", () => {
    const homeView = readFile("src/components/book/home-view.tsx");
    const homeSections = readFile("src/components/book/home/home-progress-and-sections.tsx");
    const notebookView = readFile("src/components/book/notebook-view.tsx");
    const notebookInspector = readFile("src/components/book/notebook/notebook-inspector.tsx");

    assert.ok(homeView.includes("lg:grid-cols-12") && homeView.includes("lg:col-span-8") && homeView.includes("lg:col-span-4"), "HomeView top row must use 8+4 Bento grid");
    assert.ok(homeSections.includes("lg:grid-cols-5"), "HomeFeatureGrid must use balanced 5-column desktop grid");
    assert.ok(notebookView.includes("lg:grid-cols-[400px_minmax(0,1fr)]"), "NotebookView must use 2-column Master-Detail desktop layout");
    assert.ok(notebookInspector.includes("export function NotebookInspector"), "NotebookInspector must be exported");
  });

  it("Phase 3: Flashcard/Review 2-column Studio + Keyboard HUD & QuizGame Question Navigator Palette", () => {
    const flashcardSidebar = readFile("src/components/book/flashcard/flashcard-desktop-sidebar.tsx");
    const flashcardPlay = readFile("src/components/book/flashcard/flashcard-play.tsx");
    const reviewPlay = readFile("src/components/book/review/review-play-done-view.tsx");
    const quizCard = readFile("src/components/book/games/quiz/question-card.tsx");
    const quizScorecard = readFile("src/components/book/games/quiz/live-scorecard.tsx");

    assert.ok(flashcardSidebar.includes("export function FlashcardDesktopSidebar"), "FlashcardDesktopSidebar must exist");
    assert.ok(flashcardPlay.includes("lg:grid-cols-[minmax(0,1fr)_320px]"), "FlashcardPlayDeck must use 2-column desktop layout");
    assert.ok(reviewPlay.includes("lg:grid-cols-[minmax(0,1fr)_320px]"), "ReviewPlaySection must use 2-column desktop layout");
    assert.ok(quizCard.includes("lg:grid-cols-[minmax(0,1fr)_280px]"), "Quiz QuestionCard must use 2-column desktop layout");
    assert.ok(quizScorecard.includes("onSelectQuestion"), "QuizLiveScorecard must support interactive question jumping");
  });

  it("Phase 4: VocabularyView / VocabCardGrid useDeferredValue optimization & DesktopWordInspector side panel", () => {
    const vocabGrid = readFile("src/components/book/vocab-card-grid.tsx");
    const wordInspector = readFile("src/components/book/vocab/desktop-word-inspector.tsx");
    const vocabItem = readFile("src/components/book/vocab/vocab-card-item.tsx");

    assert.ok(vocabGrid.includes("useDeferredValue(query)"), "VocabCardGrid must use useDeferredValue(query) for lag-free typing");
    assert.ok(vocabGrid.includes("lg:grid-cols-[minmax(0,1fr)_320px]"), "VocabCardGrid must use 2-column desktop layout with inspector");
    assert.ok(vocabGrid.includes("<DesktopWordInspector"), "VocabCardGrid must render DesktopWordInspector");
    assert.ok(wordInspector.includes("export function DesktopWordInspector"), "DesktopWordInspector must be exported");
    assert.ok(wordInspector.includes("lg:sticky lg:top-20"), "DesktopWordInspector must be sticky on desktop");
    assert.ok(vocabItem.includes("onInspect"), "VocabCardItem must notify inspector on hover/focus/click");
  });

  it("All desktop optimization files strictly obey the <= 200 line ceiling", () => {
    const desktopFiles = [
      "src/components/book/shell/use-sidebar-pin.ts",
      "src/components/book/desktop-sidebar.tsx",
      "src/components/book/app-header.tsx",
      "src/app/page.tsx",
      "src/components/book/texts/reading-card.tsx",
      "src/components/book/texts-view.tsx",
      "src/components/book/home-view.tsx",
      "src/components/book/home/home-hero-and-goal.tsx",
      "src/components/book/home/home-progress-and-sections.tsx",
      "src/components/book/notebook/notebook-inspector.tsx",
      "src/components/book/notebook/use-notebook.ts",
      "src/components/book/notebook-view.tsx",
      "src/components/book/flashcard/flashcard-desktop-sidebar.tsx",
      "src/components/book/flashcard/flashcard-play.tsx",
      "src/components/book/flashcard-view.tsx",
      "src/components/book/review/review-play-done-view.tsx",
      "src/components/book/review-view.tsx",
      "src/components/book/games/quiz/live-scorecard.tsx",
      "src/components/book/games/quiz/question-card.tsx",
      "src/components/book/games/quiz/quiz-actions.ts",
      "src/components/book/games/quiz/use-quiz-session.ts",
      "src/components/book/vocab/desktop-word-inspector.tsx",
      "src/components/book/vocab/vocab-card-item.tsx",
      "src/components/book/vocab-card-grid.tsx",
    ];

    for (const rel of desktopFiles) {
      const lines = lineCount(rel);
      assert.ok(lines <= 200, `${rel} has ${lines} lines (strict ceiling is 200)`);
    }
  });
});
