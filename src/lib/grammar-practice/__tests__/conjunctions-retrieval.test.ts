import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  CONTRAST_SUBORDINATORS_3, CORRELATIVE_PAIRS_6, FANBOYS_7,
  detectAlthoughWithBut, detectCommaAfterFanboys, detectCorrelativeMismatch,
  detectNorWithoutInversion, detectSoForSwap, detectValidConjunctionSentence,
} from "../conjunctions";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const G12_1_4_FIELDS: readonly RetrievalPromptField[] = [
  { id: "sf", labelFa: "so/for", placeholderEn: "", requiredCues: [], targetTense: "g12-1-4-so-for-compound" },
  { id: "nor", labelFa: "nor", placeholderEn: "", requiredCues: [], targetTense: "g12-1-4-nor-inversion" },
  { id: "cya", labelFa: "corr/yet/although", placeholderEn: "", requiredCues: [], targetTense: "g12-1-4-correlative-yet-although" },
];

test("Step 1: conjunctions constants cover 7 FANBOYS, 6 correlative pairs, and 3 contrast subordinators", () => {
  assert.deepEqual(FANBOYS_7, ["for", "and", "nor", "but", "or", "yet", "so"]);
  assert.equal(CORRELATIVE_PAIRS_6.length, 6);
  assert.deepEqual(CONTRAST_SUBORDINATORS_3, ["although", "though", "even though"]);
});

test("Step 1: pure conjunction error detectors catch all 5 upstream error codes without false positives", () => {
  // 1. so vs for direction swap
  assert.ok(detectSoForSwap("My brother was upset, so he had lost all his money."));
  assert.ok(detectSoForSwap("Saeed studied a lot, for he passed the exam."));
  assert.equal(detectSoForSwap("My brother was upset, for he had lost all his money."), null);
  assert.equal(detectSoForSwap("Saeed studied a lot, so he passed the exam."), null);

  // 2. nor without inversion or positive 1st clause
  assert.ok(detectNorWithoutInversion("He doesn't eat cake, nor he eats biscuits."));
  assert.ok(detectNorWithoutInversion("She didn't read the book, nor she watched the movie."));
  assert.ok(detectNorWithoutInversion("He doesn't eat cake, nor eats he biscuits."));
  assert.equal(detectNorWithoutInversion("She read the book, nor did she watch the movie."), "positive-first-clause-before-nor");
  assert.equal(detectNorWithoutInversion("He doesn't eat cake, nor does he eat biscuits."), null);
  assert.equal(detectNorWithoutInversion("Switzerland isn't in the European Union, nor is it a member of NATO."), null);
  assert.equal(detectNorWithoutInversion("I want neither the cheesecake nor the hot chocolate."), null);

  // 3. correlative mismatch
  assert.ok(detectCorrelativeMismatch("I want neither the cheesecake or the hot chocolate."));
  assert.ok(detectCorrelativeMismatch("You can have either tea nor coffee."));
  assert.ok(detectCorrelativeMismatch("She speaks both English or French."));
  assert.ok(detectCorrelativeMismatch("He speaks not only English and also French."));
  assert.equal(detectCorrelativeMismatch("I want neither the cheesecake nor the hot chocolate."), null);
  assert.equal(detectCorrelativeMismatch("I'll eat them both - not only the cheesecake, but also the hot chocolate."), null);

  // 4. comma after FANBOYS
  assert.ok(detectCommaAfterFanboys("He was very hungry so, he ate all the food."));
  assert.ok(detectCommaAfterFanboys("We tried hard but, we missed the train."));
  assert.equal(detectCommaAfterFanboys("He was very hungry, so he ate all the food."), null);

  // 5. although / though / even though + but
  assert.ok(detectAlthoughWithBut("Although it was raining heavily, but we went to the stadium."));
  assert.ok(detectAlthoughWithBut("Even though she was tired, but she finished her homework."));
  assert.equal(detectAlthoughWithBut("Although it was raining heavily, we went to the stadium."), null);
});

test("Step 1: g12-1-4 3-axis retrieval passes accurate compound, nor-inversion, and correlative/yet/although sentences", () => {
  const valid = checkRetrievalSubmission({
    sf: "Saeed studied a lot for the exam, so he passed it.",
    nor: "She didn't read the book, nor did she watch the movie.",
    cya: "Although it was raining heavily, we went to the stadium.",
  }, G12_1_4_FIELDS);
  assert.equal(valid.length, 3);
  for (const r of valid) {
    assert.equal(r.checks.length, 3);
    assert.equal(r.isReady, true, `${r.fieldId} should pass: ${JSON.stringify(r.checks)}`);
  }

  assert.equal(detectValidConjunctionSentence("My brother was upset, for he had lost all his money.", "so-for-compound"), true);
  assert.equal(detectValidConjunctionSentence("Switzerland isn't in the European Union, nor is it a member of NATO.", "nor-inversion"), true);
  assert.equal(detectValidConjunctionSentence("He's ninety-two, yet he still swims regularly.", "correlative-yet-although"), true);
  assert.equal(detectValidConjunctionSentence("I want neither the cheesecake nor the hot chocolate.", "correlative-yet-although"), true);
  assert.equal(detectValidConjunctionSentence("I'll eat both the cheesecake and the hot chocolate.", "correlative-yet-although"), true);
});

test("Step 1: g12-1-4 3-axis retrieval rejects all 5 error modes and keeps g12-1-1..g12-1-3 & Grade 10/11 intact", () => {
  const wrong = checkRetrievalSubmission({
    sf: "My brother was upset, so he had lost all his money.",
    nor: "He doesn't eat cake, nor he eats biscuits.",
    cya: "Although it was raining heavily, but we went to the stadium.",
  }, G12_1_4_FIELDS);
  for (const r of wrong) assert.equal(r.isReady, false, `${r.fieldId} should fail`);

  const commaBad = checkRetrievalSubmission({
    sf: "He was very hungry so, he ate all the food.",
    nor: "She read the book, nor did she watch the movie.",
    cya: "I want neither the cheesecake or the hot chocolate.",
  }, G12_1_4_FIELDS);
  for (const r of commaBad) assert.equal(r.isReady, false, `${r.fieldId} should fail`);

  // سازگاری کامل با g12-1-1..g12-1-3 و پایه‌های دهم و یازدهم
  const legacy = checkRetrievalSubmission({
    g121: "The accident happened last night in Tehran.",
    g122: "Everybody knows the answer, don't they?",
    g123: "Our country is rich in natural resources.",
    g11: "They made us stay inside until the rain stopped.",
  }, [
    { id: "g121", labelFa: "p", placeholderEn: "", requiredCues: [], targetTense: "g12-1-1-intransitive-active" },
    { id: "g122", labelFa: "t", placeholderEn: "", requiredCues: [], targetTense: "g12-1-2-polar-indef" },
    { id: "g123", labelFa: "c", placeholderEn: "", requiredCues: [], targetTense: "g12-1-3-prep-idiom" },
    { id: "g11", labelFa: "i", placeholderEn: "", requiredCues: [], targetTense: "g11-3-3-make-let-help" },
  ]);
  assert.ok(legacy.every((r) => r.isReady));
});

test("Step 1: raw line caps and pure TS isolation hold for all Step 1 files", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}module-types.ts`, 110],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-12.ts`, 35],
    [`${gp}retrieval-checker.ts`, 175],
    [`${gp}conjunctions.ts`, 155],
    [`${gp}retrieval-conjunctions.ts`, 160],
    [`${gp}__tests__/conjunctions-retrieval.test.ts`, 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
