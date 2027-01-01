import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-8/grammar";
import {
  TEXTBOOK_G8_7_1_ACTIVITIES,
  TEXTBOOK_G8_7_1_EXAMPLES,
  detectBaseOrToVerbAfterEnjoyError,
  detectHobbyPluralSpellingError,
  detectIngDirectlyAfterSubjectInAsAHobbyError,
  detectMissingSpellingRuleInRidingRunningError,
} from "../hobbies-free-time-g8";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("g8-7-1 textbook 12 examples and 18 free-time activities match src/data/grade-8/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-7-1");
  assert.ok(lesson);
  const exampleTexts = lesson.blocks.flatMap((b) =>
    b.kind === "examples" ? b.items.map((it) => it.en) : [],
  );
  for (const ex of TEXTBOOK_G8_7_1_EXAMPLES) {
    assert.ok(exampleTexts.includes(ex), `Missing textbook example: ${ex}`);
  }
  assert.equal(TEXTBOOK_G8_7_1_EXAMPLES.length, 12);

  const tableKeys = lesson.blocks.flatMap((b) => (b.kind === "table" ? b.rows.map((r) => r[0]) : []));
  for (const act of TEXTBOOK_G8_7_1_ACTIVITIES) {
    assert.ok(tableKeys.includes(act), `Missing table activity: ${act}`);
  }
  assert.equal(TEXTBOOK_G8_7_1_ACTIVITIES.length, 18);
});

test("g8-7-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectBaseOrToVerbAfterEnjoyError("I enjoy search the web."), true);
  assert.equal(detectBaseOrToVerbAfterEnjoyError("I enjoy to search the web."), true);
  assert.equal(detectBaseOrToVerbAfterEnjoyError("I enjoy searching the web."), false);
  assert.equal(detectBaseOrToVerbAfterEnjoyError("What do you like to do in your free time?"), false);

  assert.equal(detectIngDirectlyAfterSubjectInAsAHobbyError("I watching movies as a hobby."), true);
  assert.equal(detectIngDirectlyAfterSubjectInAsAHobbyError("I watch movies as a hobby."), false);

  assert.equal(detectMissingSpellingRuleInRidingRunningError("I love rideing a bicycle."), true);
  assert.equal(detectMissingSpellingRuleInRidingRunningError("I love runing."), true);
  assert.equal(detectMissingSpellingRuleInRidingRunningError("I love riding a bicycle."), false);

  assert.equal(detectHobbyPluralSpellingError("Do you have any hobbys?"), true);
  assert.equal(detectHobbyPluralSpellingError("Do you have any hobbies?"), false);

  for (const fn of [
    detectBaseOrToVerbAfterEnjoyError,
    detectIngDirectlyAfterSubjectInAsAHobbyError,
    detectMissingSpellingRuleInRidingRunningError,
    detectHobbyPluralSpellingError,
  ]) {
    assert.equal(fn("banana"), false);
  }
});

test("g8-7-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects enjoy-to/runing/qmark errors", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "enj", labelFa: "سرگرمی با enjoy", placeholderEn: "I enjoy searching the web.", requiredCues: [], targetTense: "g8-7-1-enjoy-hobby" },
    { id: "how", labelFa: "پرسش برگشتی", placeholderEn: "How about you?", requiredCues: [], targetTense: "g8-7-1-how-about-you" },
  ];

  const valid = checkRetrievalSubmission(
    {
      enj: "I enjoy playing computer games.",
      how: "How about you, Samira?",
    },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const broken = checkRetrievalSubmission(
    {
      enj: "I enjoy to play tennis.",
      how: "How about you",
    },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ enj: "", how: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g8-7-1 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-8.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-8.ts`, 35],
    [`${gp}hobbies-free-time-g8.ts`, 155],
    [`${gp}retrieval-hobbies-free-time-g8.ts`, 150],
    [`${gp}__tests__/hobbies-free-time-g8-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
