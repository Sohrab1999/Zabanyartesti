import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const IRREGULAR_FIELD: RetrievalPromptField = {
  id: "l4g3-ret-irregular",
  labelFa: "جملهٔ ۱ — قید حالت بی‌قاعده (well / fast / hard / late)",
  placeholderEn: "My sister speaks English well.",
  requiredCues: [],
  targetTense: "adverbs-irregular-manner",
};

const LINKING_FIELD: RetrievalPromptField = {
  id: "l4g3-ret-linking",
  labelFa: "جملهٔ ۲ — فعل ربطی + صفت (looks / smells / tastes)",
  placeholderEn: "The soup smells delicious today.",
  requiredCues: [],
  targetTense: "adverbs-linking-adjective",
};

test("adverbs-irregular-manner accepts valid irregular adverbs and catches fastly, good, and verb-adverb-object split", () => {
  const ok1 = checkRetrievalSentence("My sister speaks English well.", IRREGULAR_FIELD);
  assert.equal(ok1.isReady, true);

  const ok2 = checkRetrievalSentence("Reza always works hard at school.", IRREGULAR_FIELD);
  assert.equal(ok2.isReady, true);

  const ok3 = checkRetrievalSentence("My brother drives very fast on trips.", IRREGULAR_FIELD);
  assert.equal(ok3.isReady, true);

  const badFastly = checkRetrievalSentence("He drives fastly on the road.", IRREGULAR_FIELD);
  assert.equal(badFastly.isReady, false);
  assert.equal(badFastly.checks.find((c) => c.id === "adv-irregular-clean")?.passed, false);

  const badBetween = checkRetrievalSentence("She speaks well English in class.", IRREGULAR_FIELD);
  assert.equal(badBetween.isReady, false);
  assert.equal(badBetween.checks.find((c) => c.id === "adv-irregular-clean")?.passed, false);

  const badAdj = checkRetrievalSentence("She writes interesting novels good.", IRREGULAR_FIELD);
  assert.equal(badAdj.isReady, false);
  assert.equal(badAdj.checks.find((c) => c.id === "adv-irregular-clean")?.passed, false);

  const onlyAdjBeforeNoun = checkRetrievalSentence("Reza is a hard worker today.", IRREGULAR_FIELD);
  assert.equal(onlyAdjBeforeNoun.isReady, false);
  assert.equal(onlyAdjBeforeNoun.checks.find((c) => c.id === "adv-irregular-cue")?.passed, false);
});

test("adverbs-linking-adjective accepts linking verb + adjective (including friendly) and catches -ly adverb traps", () => {
  const ok1 = checkRetrievalSentence("The soup smells delicious today.", LINKING_FIELD);
  assert.equal(ok1.isReady, true);

  const ok2 = checkRetrievalSentence("Our new neighbor looks very friendly.", LINKING_FIELD);
  assert.equal(ok2.isReady, true);

  const ok3 = checkRetrievalSentence("The students feel happy after class.", LINKING_FIELD);
  assert.equal(ok3.isReady, true);

  const badDeliciously = checkRetrievalSentence("The soup tastes deliciously today.", LINKING_FIELD);
  assert.equal(badDeliciously.isReady, false);
  assert.equal(badDeliciously.checks.find((c) => c.id === "adv-linking-no-ly")?.passed, false);

  const badHappily = checkRetrievalSentence("He looks happily in class today.", LINKING_FIELD);
  assert.equal(badHappily.isReady, false);
  assert.equal(badHappily.checks.find((c) => c.id === "adv-linking-no-ly")?.passed, false);

  const badSmellsWell = checkRetrievalSentence("This fresh bread smells well today.", LINKING_FIELD);
  assert.equal(badSmellsWell.isReady, false);
  assert.equal(badSmellsWell.checks.find((c) => c.id === "adv-linking-no-ly")?.passed, false);
});

test("checkRetrievalSubmission evaluates both l4-g3 sentences together and preserves prior topic dispatch", () => {
  const results = checkRetrievalSubmission(
    {
      "l4g3-ret-irregular": "My sister speaks English well.",
      "l4g3-ret-linking": "The soup smells delicious today.",
    },
    [IRREGULAR_FIELD, LINKING_FIELD],
  );
  assert.equal(results.length, 2);
  assert.ok(results.every((r) => r.isReady));

  // Backward compatibility with prior l4-g2 prepositions dispatch
  const prior = checkRetrievalSentence("My family will visit Mashhad next week.", {
    id: "l4g2-ret-zero",
    labelFa: "عبارت بدون حرف اضافه",
    placeholderEn: "My family will visit Mashhad next week.",
    requiredCues: [],
    targetTense: "prepositions-zero-time",
  });
  assert.equal(prior.isReady, true);
});

test("Step 1 l4-g3 files strictly obey raw-line caps and zero React/DOM imports", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-adverbs.ts", 160],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-checker.ts", 175],
    ["src/lib/grammar-practice/__tests__/adverbs-retrieval.test.ts", 145],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
