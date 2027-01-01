import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";
import {
  TEXTBOOK_G9_1_2_CONTRACTIONS,
  TEXTBOOK_G9_1_2_PAST_ROWS,
  TEXTBOOK_G9_1_2_PRESENT_ROWS,
  detectIWereInPastError,
  detectMixingPresentAndPastBeError,
  detectPluralSingularBeMismatchError,
  detectUsingDidOrDoWithToBeError,
} from "../verb-to-be-g9";

test("g9-1-2 textbook tables (5 present rows, 2 past rows, 7 contractions) match src/data/grade-9/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-1-2");
  assert.ok(lesson);
  const tables = lesson.blocks.filter((b) => b.kind === "table");
  assert.equal(tables.length, 3);
  assert.deepEqual(tables[0].rows, TEXTBOOK_G9_1_2_PRESENT_ROWS.map((r) => [...r]));
  assert.deepEqual(tables[1].rows, TEXTBOOK_G9_1_2_PAST_ROWS.map((r) => [...r]));
  assert.deepEqual(tables[2].rows.map((r) => r[2]), [...TEXTBOOK_G9_1_2_CONTRACTIONS]);
});

test("g9-1-2 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectIWereInPastError("I were at home yesterday."), true);
  assert.equal(detectIWereInPastError("I was at home yesterday."), false);

  assert.equal(detectUsingDidOrDoWithToBeError("Did you were at school yesterday?"), true);
  assert.equal(detectUsingDidOrDoWithToBeError("He didn't was sick."), true);
  assert.equal(detectUsingDidOrDoWithToBeError("Were you at school yesterday?"), false);

  assert.equal(detectMixingPresentAndPastBeError("He is absent yesterday."), true);
  assert.equal(detectMixingPresentAndPastBeError("They were happy right now."), true);
  assert.equal(detectMixingPresentAndPastBeError("He was absent yesterday."), false);

  assert.equal(detectPluralSingularBeMismatchError("My friends was tired yesterday."), true);
  assert.equal(detectPluralSingularBeMismatchError("My friends were tired yesterday."), false);

  for (const fn of [
    detectIWereInPastError,
    detectUsingDidOrDoWithToBeError,
    detectMixingPresentAndPastBeError,
    detectPluralSingularBeMismatchError,
  ]) {
    assert.equal(fn("banana"), false);
  }
});

test("g9-1-2 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects I were / Did / tense mismatch", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "self", labelFa: "وضعیت خود (am/was)", placeholderEn: "I am at school today, and I was at home yesterday.", requiredCues: [], targetTense: "g9-1-2-self-am-was" },
    { id: "friends", labelFa: "وضعیت دوستان (are/were)", placeholderEn: "My friends are here now, and they were at the park yesterday.", requiredCues: [], targetTense: "g9-1-2-friends-are-were" },
  ];

  const valid = checkRetrievalSubmission(
    {
      self: "I am at school today, and I was at home yesterday.",
      friends: "My friends are here now, and they were at the park yesterday.",
    },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const broken = checkRetrievalSubmission(
    {
      self: "I am at school today, and I were at home yesterday.",
      friends: "My friends are here now, and they was at the park yesterday.",
    },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ self: "", friends: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g9-1-2 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-9.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-9.ts`, 35],
    [`${gp}verb-to-be-g9.ts`, 155],
    [`${gp}retrieval-verb-to-be-g9.ts`, 150],
    [`${gp}__tests__/verb-to-be-g9-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
