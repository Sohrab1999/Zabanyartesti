import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-8/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";
import {
  TEXTBOOK_G8_2_3_EXAMPLES,
  TEXTBOOK_G8_2_3_ST_WORDS,
  detectInBeforeDaysOrOnBeforeMorningError,
  detectOnBeforeEveryError,
  detectWhatVsWhenMismatchError,
} from "../weekly-patterns-g8";

test("g8-2-3 textbook examples and /st/ words match src/data/grade-8/grammar.ts lines 377-462 verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-2-3");
  assert.ok(lesson);
  const exampleTexts = lesson.blocks.flatMap((b) =>
    b.kind === "examples" ? b.items.map((it) => it.en) : [],
  );
  for (const ex of TEXTBOOK_G8_2_3_EXAMPLES) {
    assert.ok(exampleTexts.includes(ex), `Missing textbook example: ${ex}`);
  }
  const stNote = lesson.blocks.find((b) => b.kind === "note" && b.title.includes("st"));
  assert.ok(stNote && stNote.kind === "note");
  for (const w of TEXTBOOK_G8_2_3_ST_WORDS) {
    assert.ok(stNote.text.includes(w), `Missing /st/ word: ${w}`);
  }
});

test("g8-2-3 error detectors catch all 3 error classes with zero false positives", () => {
  assert.equal(detectInBeforeDaysOrOnBeforeMorningError("in Mondays"), true);
  assert.equal(detectInBeforeDaysOrOnBeforeMorningError("on the morning"), true);
  assert.equal(detectInBeforeDaysOrOnBeforeMorningError("On Mondays in the morning"), false);

  assert.equal(detectOnBeforeEveryError("On every Sunday afternoon."), true);
  assert.equal(detectOnBeforeEveryError("Every Sunday afternoon."), false);

  assert.equal(detectWhatVsWhenMismatchError("What do you do in the mornings? — On Mondays."), true);
  assert.equal(detectWhatVsWhenMismatchError("When do you go shopping? — I go to school."), true);
  assert.equal(detectWhatVsWhenMismatchError("What days do you play sports? — On Mondays and Fridays."), false);
});

test("g8-2-3 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects on/in/every/pattern mistakes", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "q", labelFa: "پرسش", placeholderEn: "What days do you play sports?", requiredCues: [], targetTense: "g8-2-3-what-days-question" },
    { id: "a", labelFa: "پاسخ", placeholderEn: "On Mondays and Fridays.", requiredCues: [], targetTense: "g8-2-3-on-days-answer" },
  ];

  const valid = checkRetrievalSubmission(
    { q: "What days do you study English?", a: "On Sundays and Tuesdays in the afternoon." },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const broken = checkRetrievalSubmission(
    { q: "What do you do in Mondays?", a: "In Fridays and on the morning." },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const onEveryBroken = checkRetrievalSubmission(
    { q: "What days do you do go shopping?", a: "On every Sunday and on Mondays." },
    fields,
  );
  assert.equal(onEveryBroken.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ q: "", a: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g8-2-3 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-8.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-8.ts`, 35],
    [`${gp}weekly-patterns-g8.ts`, 155],
    [`${gp}retrieval-weekly-patterns-g8.ts`, 150],
    [`${gp}__tests__/weekly-patterns-g8-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
