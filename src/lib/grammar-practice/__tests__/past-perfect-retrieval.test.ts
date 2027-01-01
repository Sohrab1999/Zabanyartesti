import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  AFTER_BECAUSE_CUES,
  BEFORE_BY_THE_TIME_CUES,
  PAST_PERFECT_CUES_8,
  detectHadWithoutPastContext,
  detectPastPerfectPassiveError,
  detectPresentPerfectInPastContext,
  detectReversedBeforeAfter,
  detectValidPastPerfectSentence,
} from "../past-perfect-tense-review";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const checkOne = (sentence: string, targetTense: RetrievalPromptField["targetTense"]) =>
  checkRetrievalSubmission({ f: sentence }, [{ id: "f", labelFa: "f", placeholderEn: "", requiredCues: [], targetTense }])[0]!;

test("Step 1: past-perfect-tense-review exports 8 cues and catches all 4 upstream error patterns", () => {
  assert.equal(PAST_PERFECT_CUES_8.length, 8);
  assert.ok(BEFORE_BY_THE_TIME_CUES.includes("by the time"));
  assert.ok(AFTER_BECAUSE_CUES.includes("because"));

  // 1. Reversed before/after
  assert.ok(detectReversedBeforeAfter("By the time you had called me, I wrote the book."));
  assert.ok(detectReversedBeforeAfter("After he went home, I had arrived."));
  assert.equal(detectReversedBeforeAfter("By the time you called me, I had written most parts of my book."), null);
  assert.equal(detectReversedBeforeAfter("After Ali had finished his homework, he went out to play."), null);

  // 2. Present perfect in past context
  assert.ok(detectPresentPerfectInPastContext("They were upset because I have not gone to see them."));
  assert.equal(detectPresentPerfectInPastContext("They were upset because I had not gone to see them before they left."), null);
  assert.equal(detectPresentPerfectInPastContext("They have won all the other games easily since they lost the game."), null);

  // 3. Had without past context
  assert.ok(detectHadWithoutPastContext("They have won all the games since they had lost to Germany."));
  assert.ok(detectHadWithoutPastContext("No, thanks. I had just eaten a sandwich."));
  assert.equal(detectHadWithoutPastContext("No, thanks. I have just eaten a sandwich."), null);

  // 4. Passive / interrogative passive error
  assert.ok(detectPastPerfectPassiveError("Why had been the doctor called before I was told?"));
  assert.ok(detectPastPerfectPassiveError("By the time I arrived, the tickets had sold."));
  assert.equal(detectPastPerfectPassiveError("By the time I arrived, they had been sold."), null);
  assert.equal(detectPastPerfectPassiveError("Why had the doctor been called before I was told?"), null);
});

test("Step 1: detectValidPastPerfectSentence validates all 3 retrieval axes accurately", () => {
  assert.equal(detectValidPastPerfectSentence("By the time you called me, I had written most parts of my book.", "before-after-order"), true);
  assert.equal(detectValidPastPerfectSentence("After Ali had finished his homework, he went out to play.", "before-after-order"), true);
  assert.equal(detectValidPastPerfectSentence("Before he had arrived, I left the room.", "before-after-order"), false);

  assert.equal(detectValidPastPerfectSentence("French had been learnt carefully before they traveled to France.", "passive-question"), true);
  assert.equal(detectValidPastPerfectSentence("Why had the doctor been called before I was told?", "passive-question"), true);
  assert.equal(detectValidPastPerfectSentence("Why had been the doctor called before I was told?", "passive-question"), false);

  assert.equal(detectValidPastPerfectSentence("They have won all the other games easily since they lost to Germany.", "tense-contrast-since-while"), true);
  assert.equal(detectValidPastPerfectSentence("While he was reading a newspaper, his dog was lying beside him.", "tense-contrast-since-while"), true);
  assert.equal(detectValidPastPerfectSentence("They have won all the games since they had lost to Germany.", "tense-contrast-since-while"), false);
});

test("Step 1: checkRetrievalSubmission routes g12-3-1-* via retrieval-grade-12.ts with 3 checks per axis", () => {
  const baOk = checkOne("By the time you called me, I had written most parts of my book.", "g12-3-1-before-after-order");
  assert.equal(baOk.isReady, true);
  assert.equal(baOk.checks.length, 3);

  const baBad = checkOne("By the time you had called me, I wrote my book.", "g12-3-1-before-after-order");
  assert.equal(baBad.isReady, false);

  const pqOk = checkOne("Why had the doctor been called before I was told?", "g12-3-1-passive-question");
  assert.equal(pqOk.isReady, true);

  const pqBad = checkOne("Why had been the doctor called before I was told?", "g12-3-1-passive-question");
  assert.equal(pqBad.isReady, false);

  const tcOk = checkOne("While he was reading a newspaper, his dog was lying beside him.", "g12-3-1-tense-contrast-since-while");
  assert.equal(tcOk.isReady, true);

  const tcBad = checkOne("No, thanks. I had just eaten a sandwich.", "g12-3-1-tense-contrast-since-while");
  assert.equal(tcBad.isReady, false);
});

test("Step 0 & 1: g12-3-1 lesson, analyzer, retrieval checker, and dispatch files obey line caps and pure TS", () => {
  const caps: readonly [string, number][] = [
    ["src/data/grade-12/grammar-lesson-3-past-perfect.ts", 145],
    ["src/lib/grammar-practice/retrieval-target-types.ts", 37],
    ["src/lib/grammar-practice/past-perfect-tense-review.ts", 155],
    ["src/lib/grammar-practice/retrieval-past-perfect.ts", 160],
    ["src/lib/grammar-practice/retrieval-grade-12.ts", 36],
    ["src/lib/grammar-practice/__tests__/past-perfect-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(src, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
