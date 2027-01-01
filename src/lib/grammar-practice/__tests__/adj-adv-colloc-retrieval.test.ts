import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  analyzeCollocAdjNounSentence,
  analyzeCollocAdvAdjSentence,
  detectColloc2AdjInsteadOfAdv,
  detectColloc2LiteralAdjSwap,
  detectColloc2VeryUnidiomatic,
  detectColloc2WrongIntensifier,
} from "../adj-adv-colloc";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const AN_FIELD: RetrievalPromptField = {
  id: "colloc-g-2-ret-an",
  labelFa: "۱. صفت + اسم",
  placeholderEn: "We were caught in heavy traffic on our way home.",
  requiredCues: [],
  targetTense: "colloc-g-2-adj-noun",
};

const AA_FIELD: RetrievalPromptField = {
  id: "colloc-g-2-ret-aa",
  labelFa: "۲. قید + صفت",
  placeholderEn: "It is highly unlikely that smoking is allowed; it is strictly forbidden.",
  requiredCues: [],
  targetTense: "colloc-g-2-adv-adj",
};

test("adj-adv-colloc analyzer recognizes valid collocations and catches all 4 error patterns", () => {
  assert.deepEqual(analyzeCollocAdjNounSentence("We were caught in heavy traffic on our way to the airport."), {
    hasAdjNounColloc: true,
    hasContextWords: true,
    hasNoErrors: true,
  });
  assert.deepEqual(analyzeCollocAdjNounSentence("They walked through the bitter cold and strong wind."), {
    hasAdjNounColloc: true,
    hasContextWords: true,
    hasNoErrors: true,
  });
  assert.deepEqual(analyzeCollocAdvAdjSentence("Parents are deeply concerned about screen time."), {
    hasAdvAdjColloc: true,
    avoidsGenericVery: true,
    hasNoErrors: true,
  });
  assert.equal(detectColloc2LiteralAdjSwap("There was strong rain and big traffic."), true);
  assert.equal(detectColloc2LiteralAdjSwap("The heavy wind broke the branch."), true);
  assert.equal(detectColloc2WrongIntensifier("It is strongly unlikely tomorrow."), true);
  assert.equal(detectColloc2WrongIntensifier("Officials were heavily concerned."), true);
  assert.equal(detectColloc2VeryUnidiomatic("It is very unlikely to happen."), true);
  assert.equal(detectColloc2AdjInsteadOfAdv("Parents are deep concerned about it."), true);
  assert.equal(detectColloc2AdjInsteadOfAdv("Smoking is strict forbidden here."), true);
});

test("colloc-g-2 retrieval checker passes 6/6 checks on natural sentences", () => {
  const res = checkRetrievalSubmission(
    {
      "colloc-g-2-ret-an": "The flight was delayed by heavy rain and strong wind.",
      "colloc-g-2-ret-aa": "It is highly unlikely to open, and entry is strictly forbidden.",
    },
    [AN_FIELD, AA_FIELD],
  );
  assert.equal(res.every((r) => r.isReady), true);
  assert.equal(res.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("colloc-g-2 retrieval checker gives targeted Persian hints for literal swap, missing -ly, and very", () => {
  const literal = checkRetrievalSubmission(
    { "colloc-g-2-ret-an": "There was strong rain on our way home." },
    [AN_FIELD],
  )[0];
  assert.equal(literal.isReady, false);
  assert.equal(literal.checks.find((c) => c.id === "colloc-g-2-an-clean")?.passed, false);
  assert.match(literal.checks.find((c) => c.id === "colloc-g-2-an-clean")?.feedbackFa ?? "", /heavy/);

  const noLy = checkRetrievalSubmission(
    { "colloc-g-2-ret-aa": "Parents are deep concerned about the exam." },
    [AA_FIELD],
  )[0];
  assert.equal(noLy.isReady, false);
  assert.match(noLy.checks.find((c) => c.id === "colloc-g-2-aa-clean")?.feedbackFa ?? "", /-ly/);

  const genericVery = checkRetrievalSubmission(
    { "colloc-g-2-ret-aa": "It is very unlikely that the train arrives on time." },
    [AA_FIELD],
  )[0];
  assert.equal(genericVery.isReady, false);
  assert.equal(genericVery.checks.find((c) => c.id === "colloc-g-2-aa-no-very")?.passed, false);
  assert.match(genericVery.checks.find((c) => c.id === "colloc-g-2-aa-no-very")?.feedbackFa ?? "", /very/);
});

test("colloc-g-2 analyzer and retrieval checker obey line caps and pure TS isolation", () => {
  const files: readonly [string, number][] = [
    ["src/lib/grammar-practice/adj-adv-colloc.ts", 155],
    ["src/lib/grammar-practice/retrieval-adj-adv-colloc.ts", 150],
    ["src/lib/grammar-practice/retrieval-target-types-supplementary.ts", 25],
    ["src/lib/grammar-practice/retrieval-supplementary.ts", 35],
    ["src/lib/grammar-practice/__tests__/adj-adv-colloc-retrieval.test.ts", 170],
  ];
  for (const [rel, cap] of files) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must stay pure TS");
  }
});
