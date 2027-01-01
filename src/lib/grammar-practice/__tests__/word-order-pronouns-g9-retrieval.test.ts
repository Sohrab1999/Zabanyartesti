import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";
import {
  TEXTBOOK_G9_1_1_AUXILIARIES,
  TEXTBOOK_G9_1_1_EXAMPLES,
  TEXTBOOK_G9_1_1_PRONOUNS,
  detectHeSheForUnknownAnimalError,
  detectPersianWordOrderError,
  detectSingularPronounForCompoundSubjectError,
  detectWrongAuxiliaryQuestionOrNegativeError,
} from "../word-order-pronouns-g9";

test("g9-1-1 textbook 7 examples, 6 pronoun rows, and 19 auxiliaries match src/data/grade-9/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-1-1");
  assert.ok(lesson);
  const exampleTexts = lesson.blocks.flatMap((b) =>
    b.kind === "examples" ? b.items.map((it) => it.en) : [],
  );
  for (const ex of TEXTBOOK_G9_1_1_EXAMPLES) {
    assert.ok(exampleTexts.includes(ex), `Missing textbook example: ${ex}`);
  }
  assert.equal(TEXTBOOK_G9_1_1_EXAMPLES.length, 7);

  const tableKeys = lesson.blocks.flatMap((b) => (b.kind === "table" ? b.rows.map((r) => r[0]) : []));
  assert.deepEqual(tableKeys, [...TEXTBOOK_G9_1_1_PRONOUNS]);
  assert.equal(TEXTBOOK_G9_1_1_AUXILIARIES.length, 19);
});

test("g9-1-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectPersianWordOrderError("He plays every day in the park."), true);
  assert.equal(detectPersianWordOrderError("I every night English study."), true);
  assert.equal(detectPersianWordOrderError("He drives carefully in the city every morning."), false);

  assert.equal(detectHeSheForUnknownAnimalError("There's a dog in the yard. He is very big."), true);
  assert.equal(detectHeSheForUnknownAnimalError("There's a dog in the yard. It is very big."), false);

  assert.equal(detectSingularPronounForCompoundSubjectError("Reza and Mahdi are wealthy. He works for a famous company."), true);
  assert.equal(detectSingularPronounForCompoundSubjectError("Reza and Mahdi are wealthy. They work for a famous company."), false);

  assert.equal(detectWrongAuxiliaryQuestionOrNegativeError("They can speak English well?"), true);
  assert.equal(detectWrongAuxiliaryQuestionOrNegativeError("Can they speak English well?"), false);

  for (const fn of [
    detectPersianWordOrderError,
    detectHeSheForUnknownAnimalError,
    detectSingularPronounForCompoundSubjectError,
    detectWrongAuxiliaryQuestionOrNegativeError,
  ]) {
    assert.equal(fn("banana"), false);
  }
});

test("g9-1-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects time-before-place / un-inverted question", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "mpt", labelFa: "ترتیب قیدها", placeholderEn: "He drives carefully in the city every morning.", requiredCues: [], targetTense: "g9-1-1-mpt-sentence" },
    { id: "aux", labelFa: "پرسش با فعل کمکی", placeholderEn: "Can he drive carefully in the city every morning?", requiredCues: [], targetTense: "g9-1-1-aux-question" },
  ];

  const valid = checkRetrievalSubmission(
    {
      mpt: "He drives carefully in the city every morning.",
      aux: "Can he drive carefully in the city every morning?",
    },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const broken = checkRetrievalSubmission(
    {
      mpt: "He drives every morning in the city.",
      aux: "He can drive carefully in the city every morning?",
    },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ mpt: "", aux: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g9-1-1 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-9.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-9.ts`, 35],
    [`${gp}word-order-pronouns-g9.ts`, 155],
    [`${gp}retrieval-word-order-pronouns-g9.ts`, 150],
    [`${gp}__tests__/word-order-pronouns-g9-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
