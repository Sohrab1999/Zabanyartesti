import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { formatNotebookCategory } from "../components/book/notebook/notebook-types";
import { summarizeQuizBreakdown } from "../components/book/games/quiz/quiz-session-logic";
import type { Question } from "../components/book/games/quiz/types";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

describe("Quiz & Notebook Studio v2 — Phase 3: Analytical ResultView & Notebook v2 Parity", () => {
  it("3.1 formatNotebookCategory localizes English/Persian categories cleanly", () => {
    assert.equal(formatNotebookCategory("grammar"), "گرامر");
    assert.equal(formatNotebookCategory("Grammar"), "گرامر");
    assert.equal(formatNotebookCategory("گرامر"), "گرامر");
    assert.equal(formatNotebookCategory("vocabulary"), "واژگان");
    assert.equal(formatNotebookCategory("vocab"), "واژگان");
    assert.equal(formatNotebookCategory("واژگان"), "واژگان");
    assert.equal(formatNotebookCategory(""), "عمومی");
  });

  it("3.2 ResultView integrates ResultBreakdownCard + Repeat CTA, and QuizReviewList shows all-mode review banner + filter", () => {
    const sampleQs: Question[] = [
      { id: "g1", text: "She ___ home.", options: ["went", "go", "goes", "gone"], answer: 0, category: "grammar", lesson: 1, scope: "درس ۱", level: "آموزشی", explanation: null },
      { id: "g2", text: "They ___ now.", options: ["are", "is", "was", "be"], answer: 0, category: "grammar", lesson: 1, scope: "درس ۱", level: "آموزشی", explanation: null },
      { id: "v1", text: "A ___ bird.", options: ["rare", "big", "hot", "old"], answer: 0, category: "vocabulary", lesson: 2, scope: "درس ۲", level: "متوسط", explanation: null },
    ];
    const summary = summarizeQuizBreakdown(sampleQs, [0, 1, null], 30);
    assert.equal(summary.grammar.accuracyPct, 50);
    assert.equal(summary.vocabulary.accuracyPct, 0);
    assert.equal(summary.unansweredCount, 1);
    assert.equal(summary.avgSecondsPerQuestion, 15);

    const breakdownCard = read("src/components/book/games/quiz/result-breakdown-card.tsx");
    assert.ok(breakdownCard.includes("summarizeQuizBreakdown"));
    assert.ok(breakdownCard.includes("tabular-nums"));

    const resultView = read("src/components/book/games/quiz/result-view.tsx");
    assert.ok(resultView.includes("ResultBreakdownCard"));
    assert.ok(resultView.includes("دور جدید با همین تنظیمات"));

    const reviewList = read("src/components/book/games/quiz/quiz-review-list.tsx");
    assert.equal(reviewList.includes('mode === "normal" && wrongCount > 0'), false, "Review banner must not be restricted to normal mode");
    assert.ok(reviewList.includes("فقط اشتباهات") && reviewList.includes("همهٔ سؤالات"));
  });

  it("3.3 NotebookPracticeView & NotebookView parity: SpeakButton, ClickableEnText, keyboard, /api/attempts, HabitProgressBanner, CSV, bulk resolve, empty CTA", () => {
    const practice = read("src/components/book/notebook/notebook-practice-view.tsx");
    assert.ok(practice.includes("SpeakButton"), "NotebookPracticeView must include SpeakButton");
    assert.ok(practice.includes("ClickableEnText"), "NotebookPracticeView must include ClickableEnText");
    assert.ok(practice.includes("HabitProgressBanner"), "NotebookPracticeView must render HabitProgressBanner on completion");
    assert.ok(practice.includes("keydown") && practice.includes("Escape") && practice.includes("Enter"));
    assert.ok(practice.includes("formatNotebookCategory"));

    const types = read("src/components/book/notebook/notebook-types.ts");
    assert.ok(types.includes("/api/attempts") && types.includes('category: "review"'));

    const view = read("src/components/book/notebook-view.tsx");
    assert.ok(view.includes('onNavigate("quiz")'), "Empty NotebookView must provide Start Quiz CTA");
    assert.ok(view.includes("خروجی CSV"), "NotebookView toolbar must include CSV export");
    assert.ok(view.includes("حل گروهی انتخاب‌شده‌ها"), "Multi-select toolbar must include bulk resolve");

    const router = read("src/components/book/shell/book-tab-router.tsx");
    assert.ok(router.includes("<NotebookView onNavigate={navigate}"), "BookTabRouter must pass onNavigate to NotebookView");
  });

  it("3.4 Zero-Pill, >=11px, Persian category rendering, and <=200 lines audit across all Phase 3 files", () => {
    const phase3Files = [
      "src/components/book/games/quiz/result-breakdown-card.tsx",
      "src/components/book/games/quiz/result-view.tsx",
      "src/components/book/games/quiz/quiz-review-list.tsx",
      "src/components/book/games/quiz/index.tsx",
      "src/components/book/notebook-view.tsx",
      "src/components/book/notebook/notebook-types.ts",
      "src/components/book/notebook/use-notebook.ts",
      "src/components/book/notebook/notebook-practice-view.tsx",
      "src/components/book/notebook/notebook-filter-bar.tsx",
      "src/components/book/notebook/notebook-list-item.tsx",
      "src/components/book/notebook/notebook-inspector.tsx",
      "src/components/book/shell/book-tab-router.tsx",
      "src/lib/quiz-studio-v2-phase3.test.ts",
    ];

    for (const rel of phase3Files) {
      const src = read(rel);
      const lines = src.split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200 raw lines (${lines})`);
      if (!rel.endsWith(".test.ts") && !rel.endsWith("book-tab-router.tsx")) {
        assert.equal(/@\/components\/ui\/badge/.test(src), false, `${rel} must not import static Badge`);
        assert.equal(/text-\[(?:8|9|10)(?:\.\d+)?px\]/.test(src), false, `${rel} must not use sub-11px font sizes`);
        assert.equal(src.includes("soft-ping"), false, `${rel} must not render decorative soft-ping dots`);
        assert.equal(/>\s*\{(?:q|question)\.category\}\s*</.test(src), false, `${rel} must not render raw English category directly`);
      }
    }
  });
});
