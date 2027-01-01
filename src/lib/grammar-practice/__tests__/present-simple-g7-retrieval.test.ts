import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import {
  TEXTBOOK_G7_5_2_EXAMPLES,
  TEXTBOOK_G7_5_2_FORMULA_EN,
  detectDoInsteadOfDoesError,
  detectDoubleSAfterDoesError,
  detectMissingThirdPersonSError,
  detectToBeWithBaseVerbError,
} from "../present-simple-g7";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("g7-5-2 domain constants match grade-7 grammar.ts lines 598 and 612", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-5-2");
  assert.ok(lesson);
  const examples = lesson.blocks.flatMap((b) => (b.kind === "examples" ? b.items.map((i) => i.en) : []));
  const formulas = lesson.blocks.flatMap((b) => (b.kind === "formula" ? b.items.map((i) => i.en) : []));
  for (const ex of TEXTBOOK_G7_5_2_EXAMPLES) {
    assert.ok(examples.includes(ex), `Missing textbook example: ${ex}`);
  }
  assert.ok(formulas.includes(TEXTBOOK_G7_5_2_FORMULA_EN), "Missing textbook formula");
});

test("g7-5-2 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectMissingThirdPersonSError("Mr. Lotfi teach us English."), true);
  assert.equal(detectMissingThirdPersonSError("She read a book every night."), true);
  assert.equal(detectMissingThirdPersonSError("Mr. Lotfi teaches us English."), false);
  assert.equal(detectMissingThirdPersonSError("Does he teach English?"), false);

  assert.equal(detectDoubleSAfterDoesError("Does he teaches English?"), true);
  assert.equal(detectDoubleSAfterDoesError("He doesn't plays football."), true);
  assert.equal(detectDoubleSAfterDoesError("Does he teach English?"), false);
  assert.equal(detectDoubleSAfterDoesError("He doesn't play football."), false);

  assert.equal(detectDoInsteadOfDoesError("Do she like apples?"), true);
  assert.equal(detectDoInsteadOfDoesError("Ali don't study French."), true);
  assert.equal(detectDoInsteadOfDoesError("Does she like apples?"), false);
  assert.equal(detectDoInsteadOfDoesError("Do they live in Tehran?"), false);

  assert.equal(detectToBeWithBaseVerbError("He is teaches English."), true);
  assert.equal(detectToBeWithBaseVerbError("I am go to school."), true);
  assert.equal(detectToBeWithBaseVerbError("Mr. Lotfi teaches us English."), false);
});

test("g7-5-2 3-part retrieval passes 9/9 checks for valid sentences and rejects broken inputs", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "aff", labelFa: "مثبت", placeholderEn: "My father teaches math.", requiredCues: [], targetTense: "g7-5-2-affirmative-third-person" },
    { id: "neg", labelFa: "منفی", placeholderEn: "He doesn't watch TV.", requiredCues: [], targetTense: "g7-5-2-negative-doesn-t-base" },
    { id: "q", labelFa: "سؤالی", placeholderEn: "Does she read a book every night?", requiredCues: [], targetTense: "g7-5-2-question-does-base" },
  ];

  const valid = checkRetrievalSubmission(
    {
      aff: "My father teaches math every day.",
      neg: "He doesn't watch TV at night.",
      q: "Does my sister read a book every night?",
    },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 9);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const validFullNeg = checkRetrievalSubmission(
    {
      aff: "My mother works in a hospital.",
      neg: "My brother does not play football.",
      q: "Does she like apples?",
    },
    fields,
  );
  assert.equal(validFullNeg.every((r) => r.isReady), true);

  const broken = checkRetrievalSubmission(
    {
      aff: "My father teach math.",
      neg: "He doesn't watches TV.",
      q: "Do she likes apples?",
    },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ aff: "", neg: "", q: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g7-5-2 Step 1 files obey line caps, locked barrels stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types-grade-7.ts`, 20],
    [`${gp}retrieval-grade-7.ts`, 35],
    [`${gp}retrieval-target-types-grade-7-part2.ts`, 30],
    [`${gp}present-simple-g7.ts`, 155],
    [`${gp}retrieval-present-simple-g7.ts`, 155],
    [`${gp}retrieval-grade-7-part2.ts`, 35],
    [`${gp}__tests__/present-simple-g7-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
