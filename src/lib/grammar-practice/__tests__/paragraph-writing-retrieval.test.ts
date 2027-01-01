import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  COHERENCE_TOOLS_5,
  CONCLUDING_SIGNALS,
  PARAGRAPH_PARTS_3,
  PARAGRAPH_QUALITIES_3,
  SUPPORT_TRANSITIONS,
  detectCoherenceOrderError,
  detectDetailOrBroadAsTopic,
  detectNewInfoInConclusion,
  detectUnityViolation,
  detectValidParagraphSentence,
} from "../paragraph-writing";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const checkOne = (sentence: string, targetTense: RetrievalPromptField["targetTense"]) =>
  checkRetrievalSubmission({ f: sentence }, [{ id: "f", labelFa: "f", placeholderEn: "", requiredCues: [], targetTense }])[0]!;

test("Step 1: paragraph-writing exports 3 parts, 3 qualities, 5 coherence tools, and catches all 4 upstream error patterns", () => {
  assert.equal(PARAGRAPH_PARTS_3.length, 3);
  assert.equal(PARAGRAPH_QUALITIES_3.length, 3);
  assert.equal(COHERENCE_TOOLS_5.length, 5);
  assert.ok(CONCLUDING_SIGNALS.includes("all in all"));
  assert.ok(SUPPORT_TRANSITIONS.includes("first of all"));

  // 1. New info in conclusion
  assert.ok(detectNewInfoInConclusion("In conclusion, Tehran also has many old museums and delicious traditional restaurants."));
  assert.equal(detectNewInfoInConclusion("All in all, air pollution, heavy traffic and high cost of living are the reasons that I prefer not to live in Tehran."), null);

  // 2. Detail or overly broad sentence as Topic Sentence
  assert.ok(detectDetailOrBroadAsTopic("For example, a Macedonian coin remains untarnished today."));
  assert.ok(detectDetailOrBroadAsTopic("Tehran is a city."));
  assert.equal(detectDetailOrBroadAsTopic("Gold, a precious metal, is prized for two important features."), null);
  assert.equal(detectDetailOrBroadAsTopic("There are three important qualities necessary in a good boss."), null);

  // 3. Unity violation
  assert.ok(detectUnityViolation("Silver is also used to make spoons and forks in many factories."));
  assert.equal(detectUnityViolation("Another important characteristic of gold is its usefulness to industry and science."), null);

  // 4. Coherence order / parallelism error
  assert.ok(detectCoherenceOrderError("In conclusion, gold is treasured. First of all, gold has a lustrous beauty."));
  assert.ok(detectCoherenceOrderError("In conclusion, gold is treasured not only for its beauty but also because it is useful."));
  assert.equal(detectCoherenceOrderError("In conclusion, gold is treasured not only for its beauty but also for its utility."), null);
});

test("Step 1: detectValidParagraphSentence validates all 3 retrieval axes accurately", () => {
  assert.equal(detectValidParagraphSentence("There are three important qualities necessary in a good boss.", "topic-sentence"), true);
  assert.equal(detectValidParagraphSentence("Gold, a precious metal, is prized for two important features.", "topic-sentence"), true);
  assert.equal(detectValidParagraphSentence("For example, a Macedonian coin remains untarnished today.", "topic-sentence"), false);

  assert.equal(detectValidParagraphSentence("First of all, gold has a lustrous beauty that is resistant to corrosion.", "supporting-coherence"), true);
  assert.equal(detectValidParagraphSentence("In addition, heavy traffic wastes lots of precious time every day.", "supporting-coherence"), true);
  assert.equal(detectValidParagraphSentence("In conclusion, gold is treasured for its beauty and utility.", "supporting-coherence"), false);

  assert.equal(detectValidParagraphSentence("In conclusion, gold is treasured not only for its beauty but also for its utility.", "concluding-sentence"), true);
  assert.equal(detectValidParagraphSentence("Indeed, I would hire a boss with these characteristics for myself.", "concluding-sentence"), true);
  assert.equal(detectValidParagraphSentence("In conclusion, Tehran also has many old museums and delicious traditional restaurants.", "concluding-sentence"), false);
});

test("Step 1: checkRetrievalSubmission routes g12-2-3-* via retrieval-grade-12.ts with 3 checks per axis", () => {
  const tsOk = checkOne("There are three important qualities necessary in a good boss.", "g12-2-3-topic-sentence");
  assert.equal(tsOk.isReady, true);
  assert.equal(tsOk.checks.length, 3);

  const tsBad = checkOne("For example, a Macedonian coin remains untarnished today.", "g12-2-3-topic-sentence");
  assert.equal(tsBad.isReady, false);

  const supOk = checkOne("In addition, heavy traffic wastes lots of our precious time every day.", "g12-2-3-supporting-coherence");
  assert.equal(supOk.isReady, true);

  const supBad = checkOne("All in all, heavy traffic is a major problem in big cities.", "g12-2-3-supporting-coherence");
  assert.equal(supBad.isReady, false);

  const conOk = checkOne("In conclusion, gold is treasured not only for its beauty but also for its utility.", "g12-2-3-concluding-sentence");
  assert.equal(conOk.isReady, true);

  const conBad = checkOne("In conclusion, Tehran also has many old museums and delicious traditional restaurants.", "g12-2-3-concluding-sentence");
  assert.equal(conBad.isReady, false);
});

test("Step 1: g12-2-3 analyzer, retrieval checker, and shared dispatch files stay under line caps and pure TS", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types.ts", 36],
    ["src/lib/grammar-practice/paragraph-writing.ts", 155],
    ["src/lib/grammar-practice/retrieval-paragraph-writing.ts", 160],
    ["src/lib/grammar-practice/retrieval-grade-12.ts", 35],
    ["src/lib/grammar-practice/__tests__/paragraph-writing-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(src, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
