import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  analyzeCollocPrepCoreSentence,
  analyzeCollocPrepNounGerundSentence,
  detectColloc3BadVerbAfterPrep,
  detectColloc3PersianToTrap,
  detectColloc3ProudToInfinitive,
  detectColloc3SubjectPronounAfterPrep,
} from "../prepositional-colloc";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const VA_FIELD: RetrievalPromptField = {
  id: "colloc-g-3-ret-va",
  labelFa: "۱. فعل/صفت + حرف اضافه",
  placeholderEn: "Success depends on daily practice and her parents are proud of her.",
  requiredCues: [],
  targetTense: "colloc-g-3-verb-adj-prep",
};

const NG_FIELD: RetrievalPromptField = {
  id: "colloc-g-3-ret-ng",
  labelFa: "۲. اسم + حرف اضافه و V-ing",
  placeholderEn: "He is interested in learning how to find a solution to air pollution.",
  requiredCues: [],
  targetTense: "colloc-g-3-noun-prep-gerund",
};

test("prepositional-colloc analyzer recognizes core collocations, noun+prep, V-ing, and all errors", () => {
  assert.deepEqual(analyzeCollocPrepCoreSentence("Success depends on daily practice."), {
    hasVerbAdjPrep: true,
    hasContextWords: true,
    hasNoErrors: true,
  });
  assert.deepEqual(analyzeCollocPrepNounGerundSentence("He is interested in learning about a solution to pollution."), {
    hasNounPrep: true,
    hasPrepGerund: true,
    hasNoErrors: true,
  });
  assert.equal(analyzeCollocPrepNounGerundSentence("We met in the morning to find a solution to it.").hasPrepGerund, false);
  assert.equal(detectColloc3PersianToTrap("Success depends to daily practice."), true);
  assert.equal(detectColloc3PersianToTrap("She is proud to her score."), true);
  assert.equal(detectColloc3BadVerbAfterPrep("He is interested in to learn idioms."), true);
  assert.equal(detectColloc3BadVerbAfterPrep("He is interested in learn idioms."), true);
  assert.equal(detectColloc3SubjectPronounAfterPrep("Her parents are proud of she."), true);
  assert.equal(detectColloc3ProudToInfinitive("She is proud to be here today."), true);
});

test("colloc-g-3 retrieval checker passes 6/6 checks on natural sentences", () => {
  const res = checkRetrievalSubmission(
    {
      "colloc-g-3-ret-va": "Success depends on daily practice and her parents are proud of her.",
      "colloc-g-3-ret-ng": "He is interested in learning how to find a solution to air pollution.",
    },
    [VA_FIELD, NG_FIELD],
  );
  assert.equal(res.every((r) => r.isReady), true);
  assert.equal(res.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("colloc-g-3 retrieval checker gives targeted Persian hints for to-trap, gerund, subject pronoun, and proud to", () => {
  const toTrap = checkRetrievalSubmission(
    { "colloc-g-3-ret-va": "Success depends to daily practice." },
    [VA_FIELD],
  )[0];
  assert.equal(toTrap.isReady, false);
  assert.match(toTrap.checks.find((c) => c.id === "colloc-g-3-va-clean")?.feedbackFa ?? "", /depend on/);

  const badVerb = checkRetrievalSubmission(
    { "colloc-g-3-ret-ng": "She wants a solution to pollution and is interested in learn." },
    [NG_FIELD],
  )[0];
  assert.equal(badVerb.isReady, false);
  assert.match(badVerb.checks.find((c) => c.id === "colloc-g-3-ng-clean")?.feedbackFa ?? "", /V-ing/);

  const subjPron = checkRetrievalSubmission(
    { "colloc-g-3-ret-va": "Her parents are very proud of she." },
    [VA_FIELD],
  )[0];
  assert.equal(subjPron.isReady, false);
  assert.match(subjPron.checks.find((c) => c.id === "colloc-g-3-va-clean")?.feedbackFa ?? "", /مفعولی/);

  const proudTo = checkRetrievalSubmission(
    { "colloc-g-3-ret-va": "Her parents are very proud to be here." },
    [VA_FIELD],
  )[0];
  assert.equal(proudTo.isReady, false);
  assert.match(proudTo.checks.find((c) => c.id === "colloc-g-3-va-clean")?.feedbackFa ?? "", /proud of/);
});

test("colloc-g-3 analyzer and retrieval checker obey line caps and pure TS isolation", () => {
  const files: readonly [string, number][] = [
    ["src/lib/grammar-practice/prepositional-colloc.ts", 155],
    ["src/lib/grammar-practice/retrieval-prepositional-colloc.ts", 150],
    ["src/lib/grammar-practice/retrieval-target-types-supplementary.ts", 25],
    ["src/lib/grammar-practice/retrieval-supplementary.ts", 35],
    ["src/lib/grammar-practice/__tests__/prepositional-colloc-retrieval.test.ts", 170],
  ];
  for (const [rel, cap] of files) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must stay pure TS");
  }
});
