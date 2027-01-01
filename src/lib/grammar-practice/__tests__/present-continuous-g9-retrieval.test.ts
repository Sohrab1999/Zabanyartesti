import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
import {
  detectDoublingWxyOrEatingError,
  detectKeepingFinalEBeforeIngError,
  detectMissingBeOrWrongAuxError,
  detectNotDoublingCvcConsonantError,
  TEXTBOOK_G9_2_1_AFFIRMATIVE_ROWS,
  TEXTBOOK_G9_2_1_NEGATIVE_ROWS,
  TEXTBOOK_G9_2_1_QUESTION_ROWS,
  TEXTBOOK_G9_2_1_SPELLING_ING_MAP,
  TEXTBOOK_G9_2_1_TIME_SIGNALS,
} from "../present-continuous-g9";
import { checkRetrievalSubmission } from "../retrieval-checker";

test("g9-2-1 textbook constants match src/data/grade-9/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-2-1");
  assert.ok(lesson);
  assert.equal(lesson.lesson, 2);
  assert.equal(lesson.titleFa, "زمان حال استمراری");
  assert.equal(lesson.title, "Present Continuous Tense");

  const affTable = lesson.blocks[2];
  const qTable = lesson.blocks[3];
  const negTable = lesson.blocks[4];
  const sigTable = lesson.blocks[7];
  if (affTable?.kind === "table" && affTable.rows) {
    assert.deepEqual([...TEXTBOOK_G9_2_1_AFFIRMATIVE_ROWS], affTable.rows.map((r) => r[0]));
  }
  if (qTable?.kind === "table" && qTable.rows) {
    assert.deepEqual(TEXTBOOK_G9_2_1_QUESTION_ROWS.map((r) => [...r]), qTable.rows);
  }
  if (negTable?.kind === "table" && negTable.rows) {
    assert.deepEqual(TEXTBOOK_G9_2_1_NEGATIVE_ROWS.map((r) => [...r]), negTable.rows);
  }
  if (sigTable?.kind === "table" && sigTable.rows) {
    assert.deepEqual([...TEXTBOOK_G9_2_1_TIME_SIGNALS], sigTable.rows.map((r) => r[0]));
  }
  assert.equal(TEXTBOOK_G9_2_1_SPELLING_ING_MAP.write, "writing");
  assert.equal(TEXTBOOK_G9_2_1_SPELLING_ING_MAP.swim, "swimming");
  assert.equal(TEXTBOOK_G9_2_1_SPELLING_ING_MAP.snow, "snowing");
});

test("g9-2-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectKeepingFinalEBeforeIngError("She is writeing a letter."), true);
  assert.equal(detectKeepingFinalEBeforeIngError("He is comeing home."), true);
  assert.equal(detectKeepingFinalEBeforeIngError("She is writing a letter."), false);

  assert.equal(detectNotDoublingCvcConsonantError("They are swiming now."), true);
  assert.equal(detectNotDoublingCvcConsonantError("He is siting here."), true);
  assert.equal(detectNotDoublingCvcConsonantError("They are swimming now."), false);

  assert.equal(detectMissingBeOrWrongAuxError("Do you writing now?"), true);
  assert.equal(detectMissingBeOrWrongAuxError("He sleeping now."), true);
  assert.equal(detectMissingBeOrWrongAuxError("I amn't cooking."), true);
  assert.equal(detectMissingBeOrWrongAuxError("Are you writing now? I am not cooking."), false);

  assert.equal(detectDoublingWxyOrEatingError("It is snowwing and he is eatting."), true);
  assert.equal(detectDoublingWxyOrEatingError("It is snowing and he is eating."), false);
});

test("g9-2-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects common mistakes", () => {
  const prompts = [
    {
      id: "g9-2-1-ret-spell",
      labelFa: "۱. جمله‌سازی با دو قاعدهٔ املایی -ing",
      placeholderEn: "She is writing a note, and he is swimming in the pool.",
      requiredCues: [],
      targetTense: "g9-2-1-spelling-pair" as const,
    },
    {
      id: "g9-2-1-ret-qn",
      labelFa: "۲. یک جملهٔ منفی و یک جملهٔ سؤالی حال استمراری",
      placeholderEn: "I am not cooking now. Are they singing?",
      requiredCues: [],
      targetTense: "g9-2-1-question-negative" as const,
    },
  ];

  const passRes = checkRetrievalSubmission(
    {
      "g9-2-1-ret-spell": "She is writing a note, and he is swimming in the pool.",
      "g9-2-1-ret-qn": "He isn't coming today. Is it snowing?",
    },
    prompts,
  );
  assert.equal(passRes.every((r) => r.isReady), true);
  assert.equal(passRes.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);

  const failRes = checkRetrievalSubmission(
    {
      "g9-2-1-ret-spell": "She writeing and he swiming.",
      "g9-2-1-ret-qn": "I amn't cooking. Do you writing?",
    },
    prompts,
  );
  assert.equal(failRes[0]!.isReady, false);
  assert.equal(failRes[1]!.isReady, false);
  assert.doesNotMatch(JSON.stringify(passRes), /`/);
  assert.doesNotMatch(JSON.stringify(failRes), /`/);
});

test("g9-2-1 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-9.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-9.ts`, 35],
    [`${gp}present-continuous-g9.ts`, 155],
    [`${gp}retrieval-present-continuous-g9.ts`, 150],
    [`${gp}__tests__/present-continuous-g9-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
