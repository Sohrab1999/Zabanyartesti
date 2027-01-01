import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  ALTERNATIVE_CONDITIONALS_12, CONDITIONAL_TYPES_4, SECOND_CONDITIONAL_MODALS,
  detectHadSingleConfusedWithType3, detectHadntInversion, detectMixedType1Type2Mismatch,
  detectTagOnIfClause, detectUnlessDoubleNegative, detectValidConditionalSentence,
  detectWouldOrWillInIfClause,
} from "../second-conditional";
import type { RetrievalPromptField } from "../types";

const G12_2_2_FIELDS: readonly RetrievalPromptField[] = [
  { id: "sw", labelFa: "second+were", placeholderEn: "", requiredCues: [], targetTense: "g12-2-2-second-were" },
  { id: "it", labelFa: "inversion/type3", placeholderEn: "", requiredCues: [], targetTense: "g12-2-2-inversion-type3" },
  { id: "ut", labelFa: "unless/tag/alt", placeholderEn: "", requiredCues: [], targetTense: "g12-2-2-unless-tag-alt" },
];

test("Step 1: second-conditional constants cover 4 conditional types, 3 modals, and 12 alternative markers", () => {
  assert.deepEqual(CONDITIONAL_TYPES_4, ["zero", "first", "second", "third"]);
  assert.deepEqual(SECOND_CONDITIONAL_MODALS, ["would", "could", "might"]);
  assert.equal(ALTERNATIVE_CONDITIONALS_12.length, 12);
  assert.ok(ALTERNATIVE_CONDITIONALS_12.includes("provided (that)"));
});

test("Step 1: pure conditional detectors catch all 6 upstream error codes without false positives", () => {
  // 1. would/will in if-clause
  assert.ok(detectWouldOrWillInIfClause("If I would have enough money, I would buy a house."));
  assert.ok(detectWouldOrWillInIfClause("If you will study more, you will learn a lot."));
  assert.equal(detectWouldOrWillInIfClause("If I had enough money, I could visit six countries."), null);

  // 2. Single 'had' (Type 2) confused with Type 3 ('would have + P.P.')
  assert.ok(detectHadSingleConfusedWithType3("If I had enough money, I would have visited six countries."));
  assert.ok(detectHadSingleConfusedWithType3("If she had a car, she would have driven to work."));
  assert.equal(detectHadSingleConfusedWithType3("If I had found his address, I would have sent him an invitation."), null);
  assert.equal(detectHadSingleConfusedWithType3("If she had had a car, she would have driven to work."), null);

  // 3. Double negative after unless
  assert.ok(detectUnlessDoubleNegative("You can't buy this car unless you don't have enough money."));
  assert.ok(detectUnlessDoubleNegative("Unless he doesn't hurry, he will miss the bus."));
  assert.equal(detectUnlessDoubleNegative("You can't buy this car unless you have enough money."), null);

  // 4. Mixed Type 1 / Type 2 tense mismatch
  assert.ok(detectMixedType1Type2Mismatch("If I knew his name, I will tell you."));
  assert.ok(detectMixedType1Type2Mismatch("If you study more, you would learn more."));
  assert.equal(detectMixedType1Type2Mismatch("If I knew his name, I would tell you."), null);

  // 5. Contracted Hadn't at start of inverted Type 3
  assert.ok(detectHadntInversion("Hadn't we missed the plane, we would all have been killed."));
  assert.equal(detectHadntInversion("Had we not missed the plane, we would all have been killed."), null);

  // 6. Tag built on if-clause instead of main clause
  assert.ok(detectTagOnIfClause("If people eat too much food, they will get fat, don't they?"));
  assert.ok(detectTagOnIfClause("If you want to see me, come to my office, don't you?"));
  assert.equal(detectTagOnIfClause("If people eat too much food, they will get fat, won't they?"), null);
  assert.equal(detectTagOnIfClause("If you want to see me, come to my office, won't you?"), null);
});

test("Step 1: g12-2-2 3-axis retrieval passes accurate sentences and rejects all 6 error types + question-mark inversion", () => {
  const valid = checkRetrievalSubmission({
    sw: "If I were you, I would tell my parents.",
    it: "Had we not missed the plane, we would all have been killed.",
    ut: "You can't buy this car unless you have enough money.",
  }, G12_2_2_FIELDS);
  assert.equal(valid.length, 3);
  for (const r of valid) {
    assert.equal(r.checks.length, 3);
    assert.equal(r.isReady, true, `${r.fieldId} should pass: ${JSON.stringify(r.checks)}`);
  }

  assert.equal(detectValidConditionalSentence("Were I rich, I might spend all my time traveling.", "inversion-type3"), true);
  assert.equal(detectValidConditionalSentence("Were I rich, I might spend all my time traveling?", "inversion-type3"), false);
  assert.equal(detectValidConditionalSentence("If we had taken a taxi, we wouldn't have missed the train.", "inversion-type3"), true);
  assert.equal(detectValidConditionalSentence("If people eat too much food, they will get fat, won't they?", "unless-tag-alt"), true);
  assert.equal(detectValidConditionalSentence("She can get better provided that she takes some medicine.", "unless-tag-alt"), true);

  const wrong = checkRetrievalSubmission({
    sw: "If I would have money, I would buy a car.",
    it: "Hadn't we missed the plane, we would all have been killed.",
    ut: "You can't buy this car unless you don't have enough money.",
  }, G12_2_2_FIELDS);
  for (const r of wrong) assert.equal(r.isReady, false, `${r.fieldId} should fail`);

  // Backward compatibility with g12-2-1 & g12-1-4
  const legacy = checkRetrievalSubmission({
    g1221: "The man whose house is very big is my uncle.",
    g1214: "She didn't read the book, nor did she watch the movie.",
  }, [
    { id: "g1221", labelFa: "rel", placeholderEn: "", requiredCues: [], targetTense: "g12-2-1-core-possession" },
    { id: "g1214", labelFa: "conj", placeholderEn: "", requiredCues: [], targetTense: "g12-1-4-nor-inversion" },
  ]);
  assert.ok(legacy.every((r) => r.isReady));
});

test("Step 1: raw line caps and pure TS isolation hold for all g12-2-2 Step 1 files", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}module-types.ts`, 110],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-12.ts`, 35],
    [`${gp}retrieval-checker.ts`, 175],
    [`${gp}second-conditional.ts`, 155],
    [`${gp}retrieval-second-conditional.ts`, 160],
    [`${gp}__tests__/second-conditional-retrieval.test.ts`, 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
