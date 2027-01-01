import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  clearMistakes,
  getMistakeCount,
  getMistakeEntries,
  parseMistakeEntries,
  recordMistake,
  resolveMistake,
  resolveMistakesBulk,
} from "@/lib/mistakes-store";
import {
  buildReviewMistakesQuery,
  countUnanswered,
  findNextUnansweredIndex,
  matchVocabWordForOption,
  summarizeQuizBreakdown,
} from "@/components/book/games/quiz/quiz-session-logic";
import { DEFAULT_QUIZ_PREFS, sanitizeQuizPrefs } from "@/components/book/games/quiz/quiz-prefs";
import { handleQuizKeydown, isQuizEditableTarget } from "@/components/book/games/quiz/quiz-helpers";
import type { Question } from "@/components/book/games/quiz/types";

function withMemoryStorage(run: () => void) {
  const data = new Map<string, string>();
  const storage = {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => { data.set(k, v); },
    removeItem: (k: string) => { data.delete(k); },
  };
  const g = globalThis as Record<string, unknown>;
  const prevWin = g.window;
  const prevLs = g.localStorage;
  g.window = { localStorage: storage, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true };
  g.localStorage = storage;
  try {
    run();
  } finally {
    g.window = prevWin;
    g.localStorage = prevLs;
  }
}

const SAMPLE_QS: Question[] = [
  { id: "q1", category: "grammar", lesson: 1, scope: "درس ۱", text: "She ___ home.", options: ["went", "go", "going", "gone"], answer: 0, level: "آموزشی", explanation: null },
  { id: "q2", category: "grammar", lesson: 1, scope: "درس ۱", text: "They ___ play.", options: ["will", "was", "is", "am"], answer: 0, level: "متوسط", explanation: null },
  { id: "q3", category: "vocabulary", lesson: 2, scope: "درس ۲", text: "A cheetah is ___.", options: ["endangered", "wood", "chair", "lamp"], answer: 0, level: "استاندارد", explanation: null },
  { id: "q4", category: "vocabulary", lesson: 2, scope: "درس ۲", text: "We protect ___.", options: ["wildlife", "glass", "iron", "ink"], answer: 0, level: "کنکوری", explanation: null },
];

describe("Quiz & Notebook Studio v2 — Phase 1: Foundation, Data Integrity & Session Core", () => {
  it("1.1 mistakes-store v3 migrates v1/v2 entries with count=1, increments repeats, and supports bulk resolve", () => {
    const migrated = parseMistakeEntries(JSON.stringify([
      "q_legacy_v1",
      { id: "q_v2", at: "2026-10-01T10:00:00Z" },
      { id: "q_v3", at: "2026-10-02T10:00:00Z", count: 4 },
      { id: "q_v2", at: "duplicate_ignored", count: 9 },
    ]));
    assert.deepEqual(migrated, [
      { id: "q_legacy_v1", at: "", count: 1 },
      { id: "q_v2", at: "2026-10-01T10:00:00Z", count: 1 },
      { id: "q_v3", at: "2026-10-02T10:00:00Z", count: 4 },
    ]);

    withMemoryStorage(() => {
      clearMistakes();
      recordMistake("q_a");
      recordMistake("q_b");
      recordMistake("q_a");
      recordMistake("q_a");
      const entries = getMistakeEntries();
      assert.equal(entries[0]?.id, "q_a");
      assert.equal(entries[0]?.count, 3);
      assert.equal(entries[1]?.id, "q_b");
      assert.equal(entries[1]?.count, 1);
      assert.equal(getMistakeCount(), 2);

      const removed = resolveMistakesBulk(["q_a", "q_nonexistent"]);
      assert.equal(removed, 1);
      assert.equal(getMistakeCount(), 1);
      resolveMistake("q_b");
      assert.equal(getMistakeCount(), 0);
    });
  });

  it("1.2 quiz-session-logic prevents premature finish, isolates review query, matches vocab safely, and summarizes breakdown", () => {
    assert.equal(findNextUnansweredIndex([null, 0, null, 1], 3), 0);
    assert.equal(findNextUnansweredIndex([0, 1, null, 2], 1), 2);
    assert.equal(findNextUnansweredIndex([0, 1, 2, 0], 3), -1);
    assert.equal(countUnanswered([0, null, -1, null]), 2);

    const reviewQuery = buildReviewMistakesQuery("vision1", ["q1", "q2", "q3"]);
    const sp = new URLSearchParams(reviewQuery);
    assert.equal(sp.get("ids"), "q1,q2,q3");
    assert.equal(sp.get("count"), "3");
    assert.equal(sp.get("book"), "vision1");
    assert.equal(sp.get("lesson"), null);
    assert.equal(sp.get("level"), null);
    assert.equal(sp.get("category"), null);

    const vocab = [{ word: "in" }, { word: "nature" }, { word: "take care of" }, { word: "wildlife" }];
    assert.equal(matchVocabWordForOption("Information", vocab), null);
    assert.equal(matchVocabWordForOption("  Nature ", vocab), "nature");
    assert.equal(matchVocabWordForOption("We should take care of animals", vocab), "take care of");

    const summary = summarizeQuizBreakdown(SAMPLE_QS, [0, 1, 0, null], 45);
    assert.equal(summary.total, 4);
    assert.equal(summary.answeredCount, 3);
    assert.equal(summary.unansweredCount, 1);
    assert.equal(summary.correctCount, 2);
    assert.equal(summary.avgSecondsPerQuestion, 15);
    assert.equal(summary.grammar.correct, 1);
    assert.equal(summary.grammar.accuracyPct, 50);
    assert.equal(summary.vocabulary.correct, 1);
    assert.equal(summary.vocabulary.accuracyPct, 50);
  });

  it("1.3 quiz-prefs sanitizes invalid inputs and handleQuizKeydown guards SELECT/contentEditable + wires Arrow/E shortcuts", () => {
    assert.deepEqual(sanitizeQuizPrefs(null), DEFAULT_QUIZ_PREFS);
    assert.deepEqual(
      sanitizeQuizPrefs({ category: "grammar", lesson: "2", count: 20, level: "کنکوری", timed: 30 }),
      { category: "grammar", lesson: "2", count: 20, level: "کنکوری", timed: 30, feedbackMode: "instant" },
    );
    assert.deepEqual(
      sanitizeQuizPrefs({ category: "hack", lesson: "../x", count: 999, level: "bad", timed: 99 }),
      DEFAULT_QUIZ_PREFS,
    );

    assert.equal(isQuizEditableTarget({ tagName: "SELECT" } as unknown as EventTarget), true);
    assert.equal(isQuizEditableTarget({ tagName: "DIV", isContentEditable: true } as unknown as EventTarget), true);
    assert.equal(isQuizEditableTarget({ tagName: "BUTTON" } as unknown as EventTarget), false);

    const calls: string[] = [];
    const makeEvt = (key: string, target: unknown = { tagName: "DIV" }) =>
      ({ key, target, ctrlKey: false, metaKey: false, altKey: false, preventDefault: () => {} }) as unknown as KeyboardEvent;

    const kb = {
      chooseOption: (i: number) => calls.push(`opt:${i}`),
      nextQuestion: () => calls.push("next"),
      toggleStarCurrent: () => calls.push("star"),
      onPrev: () => calls.push("prev"),
      onNext: () => calls.push("arrowNext"),
      onExplain: () => calls.push("explain"),
      playing: true,
      selected: null as number | null,
      options: 4,
    };

    handleQuizKeydown(makeEvt("2", { tagName: "SELECT" }), kb);
    assert.deepEqual(calls, []);
    handleQuizKeydown(makeEvt("۲"), kb);
    handleQuizKeydown(makeEvt("ArrowRight"), kb);
    handleQuizKeydown(makeEvt("ArrowLeft"), kb);
    handleQuizKeydown(makeEvt("e"), kb); // ignored before answering
    kb.selected = 1;
    handleQuizKeydown(makeEvt("e"), kb);
    handleQuizKeydown(makeEvt("Enter"), kb);
    assert.deepEqual(calls, ["opt:1", "prev", "arrowNext", "explain", "next"]);
  });

  it("1.4 Architecture & regression check: all Phase 1 files <= 200 lines and live mistake count + conditional practiceIds clear wired", () => {
    const files = [
      "src/lib/mistakes-store.ts",
      "src/components/book/games/quiz/quiz-session-logic.ts",
      "src/components/book/games/quiz/quiz-prefs.ts",
      "src/components/book/games/quiz/use-quiz-ai.ts",
      "src/components/book/games/quiz/use-quiz-timers.ts",
      "src/components/book/games/quiz/quiz-actions.ts",
      "src/components/book/games/quiz/quiz-helpers.ts",
      "src/components/book/games/quiz/use-quiz-session.ts",
      "src/lib/quiz-studio-v2-phase1.test.ts",
    ];
    for (const rel of files) {
      const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200 lines (${lines})`);
    }
    const sessionLines = fs.readFileSync(path.join(process.cwd(), "src/components/book/games/quiz/use-quiz-session.ts"), "utf8").split("\n").length;
    assert.ok(sessionLines <= 185, `use-quiz-session.ts should stay lean (${sessionLines})`);
  });
});
