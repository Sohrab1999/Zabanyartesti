import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const ONE_OF_FIELD: RetrievalPromptField = {
  id: "g11-1-2-ret-one-of",
  labelFa: "بخش ۱ — جمله با one of + اسم جمع + فعل مفرد",
  placeholderEn: "One of my best students has many books.",
  requiredCues: [],
  targetTense: "g11-1-2-one-of",
};

const VERY_LITTLE_FIELD: RetrievalPromptField = {
  id: "g11-1-2-ret-very-little",
  labelFa: "بخش ۲ — جمله با very little + غیرقابل‌شمارش (بدون not)",
  placeholderEn: "Gary has very little time for his family.",
  requiredCues: [],
  targetTense: "g11-1-2-very-little",
};

const A_LOT_FIELD: RetrievalPromptField = {
  id: "g11-1-2-ret-a-lot",
  labelFa: "بخش ۳ — جمله با قید a lot (بدون of و بدون اسم)",
  placeholderEn: "She studies a lot every evening.",
  requiredCues: [],
  targetTense: "g11-1-2-a-lot-adverb",
};

const TIMES_FIELD: RetrievalPromptField = {
  id: "g11-1-2-ret-times",
  labelFa: "بخش ۴ — تقابل many times (دفعه) و much time (وقت)",
  placeholderEn: "I visited Shiraz many times, but I don't have much time this year.",
  requiredCues: [],
  targetTense: "g11-1-2-times-vs-time",
};

test("g11-1-2-one-of accepts plural noun + singular verb and catches plural verb or singular noun", () => {
  assert.equal(checkRetrievalSentence("One of my best students has many books.", ONE_OF_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("One of the teachers in our school lives nearby.", ONE_OF_FIELD).isReady, true);

  const pluralVerb = checkRetrievalSentence("One of my best students have many books.", ONE_OF_FIELD);
  assert.equal(pluralVerb.isReady, false);
  assert.equal(pluralVerb.checks.find((c) => c.id === "g11-1-2-one-of-verb")?.passed, false);

  const singularNoun = checkRetrievalSentence("One of my best student has a book.", ONE_OF_FIELD);
  assert.equal(singularNoun.isReady, false);
  assert.equal(singularNoun.checks.find((c) => c.id === "g11-1-2-one-of-noun")?.passed, false);
});

test("g11-1-2-very-little accepts uncountable without not and catches very a little, plural noun, and double negative", () => {
  assert.equal(checkRetrievalSentence("Gary has very little time for his family.", VERY_LITTLE_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("We have very little rice at home today.", VERY_LITTLE_FIELD).isReady, true);

  const veryALittle = checkRetrievalSentence("He has very a little time for homework.", VERY_LITTLE_FIELD);
  assert.equal(veryALittle.isReady, false);
  assert.equal(veryALittle.checks.find((c) => c.id === "g11-1-2-very-little-clean")?.passed, false);

  const doubleNeg = checkRetrievalSentence("We don't have very little time today.", VERY_LITTLE_FIELD);
  assert.equal(doubleNeg.isReady, false);
  assert.equal(doubleNeg.checks.find((c) => c.id === "g11-1-2-very-little-clean")?.passed, false);

  const pluralNoun = checkRetrievalSentence("He has very little friends in this city.", VERY_LITTLE_FIELD);
  assert.equal(pluralNoun.isReady, false);
  assert.equal(pluralNoun.checks.find((c) => c.id === "g11-1-2-very-little-clean")?.passed, false);
});

test("g11-1-2-a-lot-adverb accepts verb + a lot and catches a lot of or a lot before noun", () => {
  assert.equal(checkRetrievalSentence("She studies a lot every evening.", A_LOT_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("My father works a lot during the day.", A_LOT_FIELD).isReady, true);

  const withOf = checkRetrievalSentence("She studies a lot of.", A_LOT_FIELD);
  assert.equal(withOf.isReady, false);
  assert.equal(withOf.checks.find((c) => c.id === "g11-1-2-a-lot-clean")?.passed, false);

  const beforeNoun = checkRetrievalSentence("I saw a lot tourists last summer.", A_LOT_FIELD);
  assert.equal(beforeNoun.isReady, false);
  assert.equal(beforeNoun.checks.find((c) => c.id === "g11-1-2-a-lot-clean")?.passed, false);
});

test("g11-1-2-times-vs-time accepts many times + negative/question much time and catches swaps or positive much", () => {
  const ok1 = checkRetrievalSentence(
    "I visited Shiraz many times, but I don't have much time this year.",
    TIMES_FIELD,
  );
  assert.equal(ok1.isReady, true);

  const ok2 = checkRetrievalSentence("I called him many times. How much time do we have?", TIMES_FIELD);
  assert.equal(ok2.isReady, true);

  const swapped = checkRetrievalSentence("I called him much times and have many time.", TIMES_FIELD);
  assert.equal(swapped.isReady, false);
  assert.equal(swapped.checks.find((c) => c.id === "g11-1-2-times-countable")?.passed, false);

  const positiveMuch = checkRetrievalSentence("I went there many times, and I have much time today.", TIMES_FIELD);
  assert.equal(positiveMuch.isReady, false);
  assert.equal(positiveMuch.checks.find((c) => c.id === "g11-1-2-time-uncountable")?.passed, false);
});

test("checkRetrievalSubmission evaluates all 4 g11-1-2 fields and preserves g11-1-1 and Grade 10 dispatch", () => {
  const results = checkRetrievalSubmission(
    {
      "g11-1-2-ret-one-of": "One of my best students has many books.",
      "g11-1-2-ret-very-little": "Gary has very little time for his family.",
      "g11-1-2-ret-a-lot": "She studies a lot every evening.",
      "g11-1-2-ret-times": "I visited Shiraz many times, but I don't have much time this year.",
    },
    [ONE_OF_FIELD, VERY_LITTLE_FIELD, A_LOT_FIELD, TIMES_FIELD],
  );
  assert.equal(results.length, 4);
  assert.ok(results.every((r) => r.isReady));

  // Backward compatibility with g11-1-1 via retrieval-grade-11.ts
  const g11First = checkRetrievalSentence("Mathematics is very useful for students.", {
    id: "g11-1-1-ret-news",
    labelFa: "news / mathematics",
    placeholderEn: "Mathematics is very useful for students.",
    requiredCues: [],
    targetTense: "g11-1-1-news-singular-verb",
  });
  assert.equal(g11First.isReady, true);

  // Backward compatibility with Grade 10 dispatch
  const v1 = checkRetrievalSentence("My sister speaks English well.", {
    id: "l4g3-ret-irregular",
    labelFa: "قید حالت بی‌قاعده",
    placeholderEn: "My sister speaks English well.",
    requiredCues: [],
    targetTense: "adverbs-irregular-manner",
  });
  assert.equal(v1.isReady, true);
});

test("Step 1 g11-1-2 files strictly obey raw-line caps and zero React/DOM imports", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-quantifiers.ts", 165],
    ["src/lib/grammar-practice/retrieval-grade-11.ts", 35],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-checker.ts", 175],
    ["src/lib/grammar-practice/__tests__/quantifiers-retrieval.test.ts", 155],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
