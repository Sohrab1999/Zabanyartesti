import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  clearMistakes, getMistakeCount, getMistakeEntries,
  parseMistakeEntries, recordMistake, resolveMistakesBulk,
} from "./mistakes-store";
import { finalizeExamAttempt } from "../components/book/games/quiz/quiz-exam-logic";
import { DEFAULT_QUIZ_PREFS, sanitizeQuizPrefs } from "../components/book/games/quiz/quiz-prefs";
import {
  buildReviewMistakesQuery, countUnanswered, findNextUnansweredIndex,
  matchVocabWordForOption, summarizeQuizBreakdown,
} from "../components/book/games/quiz/quiz-session-logic";
import type { Question } from "../components/book/games/quiz/types";
import { formatNotebookCategory } from "../components/book/notebook/notebook-types";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

function listTsFiles(relDir: string): string[] {
  const full = path.join(ROOT, relDir);
  return fs.readdirSync(full)
    .filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"))
    .map((f) => `${relDir}/${f}`);
}

const SAMPLE_QS: Question[] = [
  { id: "q-g1", category: "grammar", lesson: 1, scope: "درس ۱", text: "She ___ yesterday.", options: ["went", "go", "goes", "going"], answer: 0, level: "آموزشی", explanation: null },
  { id: "q-v1", category: "vocabulary", lesson: 1, scope: "درس ۱", text: "An ___ species.", options: ["endangered", "polite", "quiet", "tiny"], answer: 0, level: "متوسط", explanation: null },
  { id: "q-v2", category: "vocabulary", lesson: 2, scope: "درس ۲", text: "Stay ___ in traffic.", options: ["calm", "loud", "fast", "wet"], answer: 0, level: "کنکوری", explanation: null },
];

describe("Quiz & Notebook Studio v2 — Comprehensive Phase 5 Audit", () => {
  it("1. mistakes-store v3 migrates v1/v2 with count=1, tracks repeats, and supports bulk resolve", () => {
    const migrated = parseMistakeEntries(JSON.stringify(["m1", { id: "m2", at: "2026-10-01T00:00:00Z" }, { id: "m3", at: "2026-10-02T00:00:00Z", count: 5 }]));
    assert.deepEqual(migrated.map((e) => [e.id, e.count]), [["m1", 1], ["m2", 1], ["m3", 5]]);

    clearMistakes();
    recordMistake("a1");
    recordMistake("a2");
    recordMistake("a1");
    assert.equal(getMistakeCount(), 2);
    assert.equal(getMistakeEntries().find((e) => e.id === "a1")?.count, 2);
    assert.equal(resolveMistakesBulk(["a1", "a2"]), 2);
    assert.equal(getMistakeCount(), 0);
  });

  it("2. quiz-session-logic: unanswered jump, isolated review query, safe vocab match, and breakdown", () => {
    assert.equal(findNextUnansweredIndex([0, null, 2, null], 0), 1);
    assert.equal(findNextUnansweredIndex([0, null, 2, 1], 3), 1);
    assert.equal(findNextUnansweredIndex([0, 1, 2], 2), -1);
    assert.equal(countUnanswered([0, null, -1, null]), 2);

    const q = new URLSearchParams(buildReviewMistakesQuery("grade10", ["q1", "q2"]));
    assert.equal(q.get("ids"), "q1,q2");
    assert.equal(q.get("book"), "grade10");
    assert.equal(q.get("lesson"), null);
    assert.equal(q.get("level"), null);

    const vocab = [{ word: "in" }, { word: "information" }, { word: "endangered" }];
    assert.equal(matchVocabWordForOption("Information", vocab), "information");
    assert.equal(matchVocabWordForOption("ENDANGERED species", vocab), "endangered");
    assert.equal(matchVocabWordForOption("inside", vocab), null);

    const breakdown = summarizeQuizBreakdown(SAMPLE_QS, [0, 1, null], 30);
    assert.equal(breakdown.grammar.accuracyPct, 100);
    assert.equal(breakdown.vocabulary.accuracyPct, 0);
    assert.equal(breakdown.unansweredCount, 1);
    assert.equal(breakdown.avgSecondsPerQuestion, 15);
  });

  it("3. quiz-prefs sanitizes feedbackMode + filters and formatNotebookCategory localizes labels", () => {
    assert.equal(DEFAULT_QUIZ_PREFS.feedbackMode, "instant");
    assert.equal(sanitizeQuizPrefs({ feedbackMode: "exam", count: 20 }).feedbackMode, "exam");
    assert.equal(sanitizeQuizPrefs({ feedbackMode: "hacked", count: 999 }).feedbackMode, "instant");
    assert.equal(sanitizeQuizPrefs({ feedbackMode: "hacked", count: 999 }).count, DEFAULT_QUIZ_PREFS.count);

    assert.equal(formatNotebookCategory("grammar"), "گرامر");
    assert.equal(formatNotebookCategory("vocabulary"), "واژگان");
  });

  it("4. Phase 4 Exam Simulation Mode: finalizeExamAttempt grades changed answers in batch and triggers mistakes + vocab review", () => {
    const draftAnswers: (number | null)[] = [1, 0, null];
    draftAnswers[0] = 0; // user changes answer on q-g1 before final submit
    draftAnswers[1] = 2; // wrong vocab answer on q-v1

    const resolved: string[] = [];
    const recorded: string[] = [];
    const seeded: string[] = [];
    const res = finalizeExamAttempt(
      SAMPLE_QS,
      draftAnswers,
      [{ word: "endangered" }, { word: "calm" }],
      {
        onResolveMistake: (id) => resolved.push(id),
        onRecordMistake: (id) => recorded.push(id),
        onSeedVocab: (opt) => { if (opt) seeded.push(opt); },
      },
    );

    assert.equal(res.correctCount, 1);
    assert.equal(res.wrongCount, 2);
    assert.equal(res.unansweredCount, 1);
    assert.equal(res.scorePct, 33);
    assert.deepEqual(resolved, ["q-g1"]);
    assert.deepEqual(recorded, ["q-v1", "q-v2"]);
    assert.deepEqual(seeded, ["endangered", "calm"]);
    assert.deepEqual(res.seededVocabWords, ["endangered", "calm"]);

    // Verify Exam Mode UI wiring
    assert.ok(read("src/components/book/games/quiz/quiz-filter-controls.tsx").includes("شبیه‌ساز امتحان (تصحیح در پایان)"));
    assert.ok(read("src/components/book/games/quiz/question-card.tsx").includes("پایان و تصحیح آزمون"));
    assert.ok(read("src/components/book/games/quiz/live-scorecard.tsx").includes("پاسخ‌داده‌شده"));
  });

  it("5. Full Architecture & Design System Audit: <=200 lines, 0 static Badge, 0 <11px fonts, 0 soft-ping, 0 raw category JSX", () => {
    const targets = [
      ...listTsFiles("src/components/book/games/quiz"),
      ...listTsFiles("src/components/book/notebook"),
      "src/components/book/quiz-view.tsx",
      "src/components/book/notebook-view.tsx",
      "src/components/book/ai/error-analysis-panel.tsx",
      "src/lib/mistakes-store.ts",
    ];
    assert.ok(targets.length >= 20, "Audit must scan all quiz & notebook modules");

    for (const rel of targets) {
      const src = read(rel);
      const lines = src.split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200 raw lines (${lines})`);
      assert.equal(/@\/components\/ui\/badge/.test(src), false, `${rel} must not import static Badge`);
      assert.equal(/text-\[(?:8|9|10)(?:\.\d+)?px\]/.test(src), false, `${rel} must not use sub-11px font sizes`);
      assert.equal(src.includes("soft-ping"), false, `${rel} must not contain decorative soft-ping`);
      assert.equal(/>\s*\{(?:q|question)\.category\}\s*</.test(src), false, `${rel} must not render raw English category in Persian UI`);
    }
  });
});
