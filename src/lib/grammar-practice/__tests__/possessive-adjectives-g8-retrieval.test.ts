import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-8/grammar";
import {
  TEXTBOOK_G8_3_1_EXAMPLES,
  TEXTBOOK_G8_3_1_TABLE,
  detectChoosingTheirForPluralObjectError,
  detectHisHerGenderSwapError,
  detectStandalonePossessiveAdjError,
  detectSubjectPronounInsteadOfPossessiveError,
} from "../possessive-adjectives-g8";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("g8-3-1 textbook table and 3 examples match src/data/grade-8/grammar.ts lines 466-508 verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-3-1");
  assert.ok(lesson);
  const exampleTexts = lesson.blocks.flatMap((b) =>
    b.kind === "examples" ? b.items.map((it) => it.en) : [],
  );
  for (const ex of TEXTBOOK_G8_3_1_EXAMPLES) {
    assert.ok(exampleTexts.includes(ex), `Missing textbook example: ${ex}`);
  }
  const tableBlock = lesson.blocks.find((b) => b.kind === "table");
  assert.ok(tableBlock && tableBlock.kind === "table");
  assert.equal(tableBlock.rows.length, TEXTBOOK_G8_3_1_TABLE.length);
  TEXTBOOK_G8_3_1_TABLE.forEach(([subj, poss], idx) => {
    assert.equal(tableBlock.rows[idx]?.[0], subj);
    assert.equal(tableBlock.rows[idx]?.[2], poss);
  });
});

test("g8-3-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectSubjectPronounInsteadOfPossessiveError("She pens are on the table."), true);
  assert.equal(detectSubjectPronounInsteadOfPossessiveError("We house is in this street."), true);
  assert.equal(detectSubjectPronounInsteadOfPossessiveError("Her pens are on the table."), false);

  assert.equal(detectChoosingTheirForPluralObjectError("She has two pens. Their pens are on the table."), true);
  assert.equal(detectChoosingTheirForPluralObjectError("They have two pens. Their pens are on the table."), false);

  assert.equal(detectStandalonePossessiveAdjError("This bag is my."), true);
  assert.equal(detectStandalonePossessiveAdjError("It's old mosques are famous."), true);
  assert.equal(detectStandalonePossessiveAdjError("This is my bag."), false);

  assert.equal(detectHisHerGenderSwapError("She has two pens. His pens are red."), true);
  assert.equal(detectHisHerGenderSwapError("He has a bag. Her bag is blue."), true);
  assert.equal(detectHisHerGenderSwapError("He has two books. His books are new."), false);
});

test("g8-3-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects pronoun/their/gender/standalone traps", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "they", labelFa: "مالک جمع", placeholderEn: "They have a house. Their house is big.", requiredCues: [], targetTense: "g8-3-1-they-pair" },
    { id: "he", labelFa: "مالک مفرد با شیء جمع", placeholderEn: "He has two books. His books are new.", requiredCues: [], targetTense: "g8-3-1-he-plural-pair" },
  ];

  const valid = checkRetrievalSubmission(
    { they: "They have a car. Their car is blue.", he: "He has two books. His books are new." },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const broken = checkRetrievalSubmission(
    { they: "They have a car. They car is blue.", he: "He has two books. Their books are new." },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const swapAndStandalone = checkRetrievalSubmission(
    { they: "They have a car. This car is their.", he: "He has two books. Her books are new." },
    fields,
  );
  assert.equal(swapAndStandalone.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ they: "", he: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g8-3-1 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-8.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-8.ts`, 35],
    [`${gp}possessive-adjectives-g8.ts`, 155],
    [`${gp}retrieval-possessive-adjectives-g8.ts`, 150],
    [`${gp}__tests__/possessive-adjectives-g8-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
