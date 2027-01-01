import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const EQUALITY_FIELD: RetrievalPromptField = {
  id: "l2g1-ret-equality",
  labelFa: "جمله ۱ — برابری با as ... as",
  placeholderEn: "Shiraz is as warm as Yazd.",
  requiredCues: [],
  targetTense: "adjectives-equality",
};

const COMP_FIELD: RetrievalPromptField = {
  id: "l2g1-ret-comparative",
  labelFa: "جمله ۲ — برتری با much / a lot",
  placeholderEn: "This train is much faster than the bus.",
  requiredCues: [],
  targetTense: "adjectives-comparative-intensifier",
};

const SUP_FIELD: RetrievalPromptField = {
  id: "l2g1-ret-superlative",
  labelFa: "جمله ۳ — برترین با the",
  placeholderEn: "Mount Damavand is the highest mountain in Iran.",
  requiredCues: [],
  targetTense: "adjectives-superlative",
};

test("adjectives-equality accepts positive as...as, negative not so/as...as, twice as...as, and base -er words like clever", () => {
  const positive = checkRetrievalSentence("My city is as clean as Shiraz.", EQUALITY_FIELD);
  assert.equal(positive.isReady, true);

  const negative = checkRetrievalSentence("Her handwriting is not so bad as his handwriting.", EQUALITY_FIELD);
  assert.equal(negative.isReady, true);

  const twice = checkRetrievalSentence("This room is twice as big as that room.", EQUALITY_FIELD);
  assert.equal(twice.isReady, true);

  const clever = checkRetrievalSentence("Ali is as clever as Reza.", EQUALITY_FIELD);
  assert.equal(clever.isReady, true);
});

test("adjectives-equality flags comparative/superlative inside as...as and so...as without negation", () => {
  const asWorse = checkRetrievalSentence("Her handwriting is not as worse as my handwriting.", EQUALITY_FIELD);
  assert.equal(asWorse.isReady, false);
  assert.equal(asWorse.checks.find((c) => c.id === "adj-equality-base-form")?.passed, false);

  const asCheaper = checkRetrievalSentence("This bike is as cheaper as that bike.", EQUALITY_FIELD);
  assert.equal(asCheaper.isReady, false);
  assert.equal(asCheaper.checks.find((c) => c.id === "adj-equality-base-form")?.passed, false);

  const positiveSo = checkRetrievalSentence("This car is so fast as that car.", EQUALITY_FIELD);
  assert.equal(positiveSo.isReady, false);
  assert.equal(positiveSo.checks.find((c) => c.id === "adj-equality-pattern")?.passed, false);
});

test("adjectives-comparative-intensifier accepts much/a lot/a little/a bit + comparative (regular, irregular, more) + than", () => {
  const muchFaster = checkRetrievalSentence("This train is much faster than the bus.", COMP_FIELD);
  assert.equal(muchFaster.isReady, true);

  const aLotWarmer = checkRetrievalSentence("Shiraz is a lot warmer than Tabriz.", COMP_FIELD);
  assert.equal(aLotWarmer.isReady, true);

  const moreExp = checkRetrievalSentence("Gold is much more expensive than silver.", COMP_FIELD);
  assert.equal(moreExp.isReady, true);

  const irregularLess = checkRetrievalSentence("I had a little less time than my brother.", COMP_FIELD);
  assert.equal(irregularLess.isReady, true);

  const further = checkRetrievalSentence("Mashhad is a bit further than Isfahan.", COMP_FIELD);
  assert.equal(further.isReady, true);
});

test("adjectives-comparative-intensifier flags very + comparative, more + -er double comparative, and elder than", () => {
  const veryCheaper = checkRetrievalSentence("This bike is very cheaper than that car.", COMP_FIELD);
  assert.equal(veryCheaper.isReady, false);
  assert.equal(veryCheaper.checks.find((c) => c.id === "adj-comp-no-forbidden")?.passed, false);

  const doubleComp = checkRetrievalSentence("This bike is much more cheaper than that car.", COMP_FIELD);
  assert.equal(doubleComp.isReady, false);
  assert.equal(doubleComp.checks.find((c) => c.id === "adj-comp-no-forbidden")?.passed, false);

  const elderThan = checkRetrievalSentence("She is a lot elder than her brother.", COMP_FIELD);
  assert.equal(elderThan.isReady, false);
  assert.equal(elderThan.checks.find((c) => c.id === "adj-comp-no-forbidden")?.passed, false);

  const missingIntensifier = checkRetrievalSentence("This train is faster than the bus.", COMP_FIELD);
  assert.equal(missingIntensifier.isReady, false);
  assert.equal(missingIntensifier.checks.find((c) => c.id === "adj-comp-intensifier")?.passed, false);
});

test("adjectives-superlative accepts the + superlative + scope and flags missing the or double superlative", () => {
  const okEst = checkRetrievalSentence("Mount Damavand is the highest mountain in Iran.", SUP_FIELD);
  assert.equal(okEst.isReady, true);

  const okMost = checkRetrievalSentence("Gold is the most expensive metal of all.", SUP_FIELD);
  assert.equal(okMost.isReady, true);

  const okIrregular = checkRetrievalSentence("This is the best hotel in the city.", SUP_FIELD);
  assert.equal(okIrregular.isReady, true);

  const missingThe = checkRetrievalSentence("Mount Damavand is highest mountain in Iran.", SUP_FIELD);
  assert.equal(missingThe.isReady, false);
  assert.equal(missingThe.checks.find((c) => c.id === "adj-sup-the")?.passed, false);

  const doubleSup = checkRetrievalSentence("He is the most tallest boy in our class.", SUP_FIELD);
  assert.equal(doubleSup.isReady, false);
  assert.equal(doubleSup.checks.find((c) => c.id === "adj-sup-no-double")?.passed, false);
});

test("checkRetrievalSubmission evaluates all 3 l2-g1 fields together without breaking prior topics", () => {
  const results = checkRetrievalSubmission(
    {
      "l2g1-ret-equality": "My phone is as useful as your laptop.",
      "l2g1-ret-comparative": "A train is a lot safer than a motorcycle.",
      "l2g1-ret-superlative": "Tehran is the biggest city in Iran.",
    },
    [EQUALITY_FIELD, COMP_FIELD, SUP_FIELD],
  );
  assert.equal(results.length, 3);
  assert.ok(results.every((r) => r.isReady));
});

test("Step 1 l2-g1 files strictly obey roadmap raw-line ceilings and zero React/DOM imports", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-adjectives.ts", 170],
    ["src/lib/grammar-practice/retrieval-checker.ts", 182],
    ["src/lib/grammar-practice/__tests__/adjectives-retrieval.test.ts", 165],
  ];
  for (const [rel, max] of caps) {
    const raw = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = raw.split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (> ${max})`);
    assert.ok(!/from\s+["']react["']/.test(raw), `${rel} must not import React`);
  }
});
