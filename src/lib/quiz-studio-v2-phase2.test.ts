import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

describe("Quiz & Notebook Studio v2 — Phase 2: Focus Stage, 2-Column Setup & Design System Cleanup", () => {
  it("2.1 Focus Stage: QuizView delegates header/ErrorAnalysisPanel to setup phase only, and SetupPanel uses balanced 2-column layout", () => {
    const quizView = read("src/components/book/quiz-view.tsx");
    assert.equal(quizView.includes("ErrorAnalysisPanel"), false, "QuizView must not render ErrorAnalysisPanel outside setup phase");
    assert.ok(quizView.includes("showHeader"), "QuizView must pass showHeader to QuizGame");

    const setup = read("src/components/book/games/quiz/setup-panel.tsx");
    assert.ok(setup.includes("lg:grid-cols-[minmax(0,1fr)_350px]"), "SetupPanel must use balanced 2-column desktop layout");
    assert.ok(setup.includes("ErrorAnalysisPanel"), "SetupPanel sidebar must host ErrorAnalysisPanel");
    assert.ok(setup.includes("سازندهٔ آزمون سفارشی"), "SetupPanel must eliminate duplicate 'آزمون تعاملی' card heading");
    assert.ok(setup.includes("شروع آزمون"), "SetupPanel must surface primary Start CTA above the fold");
  });

  it("2.2 Safety Dialogs: QuizExitDialog, QuizFinishGuardDialog, and QuizHistoryCard clear-mistakes AlertDialog are wired", () => {
    const dialogs = read("src/components/book/games/quiz/quiz-confirm-dialogs.tsx");
    assert.ok(dialogs.includes("QuizExitDialog") && dialogs.includes("QuizFinishGuardDialog"));
    assert.ok(dialogs.includes("پرش به اولین سؤال بی‌پاسخ"));

    const questionCard = read("src/components/book/games/quiz/question-card.tsx");
    assert.ok(questionCard.includes("QuizExitDialog") && questionCard.includes("QuizFinishGuardDialog"));
    assert.ok(questionCard.includes('role="radiogroup"') && questionCard.includes('role="radio"'));
    assert.equal(questionCard.includes("RadioGroupItem"), false, "QuestionCard must remove duplicate RadioGroupItem visual circles");

    const history = read("src/components/book/games/quiz/quiz-history-card.tsx");
    assert.ok(history.includes("AlertDialog") && history.includes("پاک‌کردن دفتر"), "QuizHistoryCard clear mistakes must use AlertDialog");
    assert.equal(history.includes("soft-ping"), false, "Decorative soft-ping dots must be removed");
  });

  it("2.3 Dynamic print book title & Zero-Pill / >=11px / <=200 lines audit across all Phase 2 files", () => {
    const reviewList = read("src/components/book/games/quiz/quiz-review-list.tsx");
    assert.ok(reviewList.includes("useBookData()"), "Print report card footer must use dynamic book title");
    assert.equal(reviewList.includes("پایه دهم — ویژن وان"), false, "Hardcoded Grade 10 print footer must be removed");

    const phase2Files = [
      "src/components/book/quiz-view.tsx",
      "src/components/book/games/quiz/index.tsx",
      "src/components/book/games/quiz/setup-panel.tsx",
      "src/components/book/games/quiz/quiz-confirm-dialogs.tsx",
      "src/components/book/games/quiz/quiz-history-card.tsx",
      "src/components/book/games/quiz/quiz-filter-controls.tsx",
      "src/components/book/games/quiz/question-card.tsx",
      "src/components/book/games/quiz/question-feedback-panel.tsx",
      "src/components/book/games/quiz/live-scorecard.tsx",
      "src/components/book/games/quiz/bonus-card.tsx",
      "src/components/book/games/quiz/quiz-review-list.tsx",
      "src/components/book/ai/error-analysis-panel.tsx",
      "src/lib/quiz-studio-v2-phase2.test.ts",
    ];

    for (const rel of phase2Files) {
      const src = read(rel);
      const lines = src.split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200 lines (${lines})`);
      if (!rel.endsWith(".test.ts")) {
        assert.equal(/@\/components\/ui\/badge/.test(src), false, `${rel} must not import static Badge`);
        assert.equal(/text-\[(?:8|9|10)(?:\.\d+)?px\]/.test(src), false, `${rel} must not use sub-11px font sizes`);
        assert.equal(src.includes("soft-ping"), false, `${rel} must not render decorative soft-ping dots`);
      }
    }
  });
});
