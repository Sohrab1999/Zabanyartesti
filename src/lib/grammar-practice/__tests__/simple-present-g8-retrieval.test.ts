import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-8/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  TEXTBOOK_G8_2_1_EXAMPLES,
  detectAddingSToPluralVerbError,
  detectMissingSForSingularNameError,
  detectPresentContinuousForHabitError,
  detectUsuallyAfterVerbOrYSpellingError,
} from "../simple-present-g8";
import type { RetrievalPromptField } from "../types";

test("g8-2-1 textbook examples match src/data/grade-8/grammar.ts lines 309-338 verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-2-1");
  assert.ok(lesson);
  const exampleTexts = lesson.blocks.flatMap((b) =>
    b.kind === "examples" ? b.items.map((it) => it.en) : [],
  );
  for (const ex of TEXTBOOK_G8_2_1_EXAMPLES) {
    assert.ok(exampleTexts.includes(ex), `Missing textbook example: ${ex}`);
  }
});

test("g8-2-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectMissingSForSingularNameError("Ali take a shower every day."), true);
  assert.equal(detectMissingSForSingularNameError("A bird fly in the sky."), true);
  assert.equal(detectMissingSForSingularNameError("Ali takes a shower every day."), false);

  assert.equal(detectAddingSToPluralVerbError("Birds flies in the sky."), true);
  assert.equal(detectAddingSToPluralVerbError("Babies cries at night."), true);
  assert.equal(detectAddingSToPluralVerbError("I reads the newspaper."), true);
  assert.equal(detectAddingSToPluralVerbError("Birds fly."), false);
  assert.equal(detectAddingSToPluralVerbError("Babies cry."), false);

  assert.equal(detectPresentContinuousForHabitError("Ali is taking a shower every day."), true);
  assert.equal(detectPresentContinuousForHabitError("Ali takes a shower every day."), false);

  assert.equal(detectUsuallyAfterVerbOrYSpellingError("I read usually the newspaper."), true);
  assert.equal(detectUsuallyAfterVerbOrYSpellingError("Sara studys every evening."), true);
  assert.equal(detectUsuallyAfterVerbOrYSpellingError("I usually read the newspaper."), false);
});

test("g8-2-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and catches habit/agreement/adverb mistakes", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "self", labelFa: "عادت من", placeholderEn: "I usually read books in the morning.", requiredCues: [], targetTense: "g8-2-1-self-habit-usually" },
    { id: "friend", labelFa: "عادت دوست", placeholderEn: "My friend studies English every day.", requiredCues: [], targetTense: "g8-2-1-third-person-habit" },
  ];

  const valid = checkRetrievalSubmission(
    { self: "I usually drink tea in the morning.", friend: "My friend studies English every day." },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const validAlt = checkRetrievalSubmission(
    { self: "I usually read books every day.", friend: "Ali takes a shower every day." },
    fields,
  );
  assert.equal(validAlt.every((r) => r.isReady), true);

  const broken = checkRetrievalSubmission(
    { self: "I read usually books every day.", friend: "My friend study English every day." },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const continuous = checkRetrievalSubmission(
    { self: "I am usually reading books.", friend: "Ali is taking a shower every day." },
    fields,
  );
  assert.equal(continuous.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ self: "", friend: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g8-2-1 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-8.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-8.ts`, 35],
    [`${gp}simple-present-g8.ts`, 155],
    [`${gp}retrieval-simple-present-g8.ts`, 150],
    [`${gp}__tests__/simple-present-g8-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
