import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const MEASURES_FIELD: RetrievalPromptField = {
  id: "g11-1-1-ret-measures",
  labelFa: "بخش ۱ — ۳ عبارت با واحد شمارش جمع از جدول ۱۸گانهٔ ص ۲۲",
  placeholderEn: "three glasses of milk, two loaves of bread, two pieces of advice",
  requiredCues: [],
  targetTense: "g11-1-1-measure-units",
};

const NEWS_FIELD: RetrievalPromptField = {
  id: "g11-1-1-ret-news",
  labelFa: "بخش ۲ — یک جملهٔ صحیح با news یا mathematics / physics با فعل مفرد",
  placeholderEn: "Sadly, there isn't any good news today.",
  requiredCues: [],
  targetTense: "g11-1-1-news-singular-verb",
};

test("g11-1-1-measure-units accepts 3 distinct plural measure-unit phrases and catches noun/unit traps", () => {
  const ok1 = checkRetrievalSentence(
    "three glasses of milk, two loaves of bread, two pieces of advice",
    MEASURES_FIELD,
  );
  assert.equal(ok1.isReady, true);

  const ok2 = checkRetrievalSentence(
    "2 kilos of meat; 3 bars of soap; 4 bottles of cold water",
    MEASURES_FIELD,
  );
  assert.equal(ok2.isReady, true);

  const badPluralized = checkRetrievalSentence(
    "three glass of milks, two kilo of meats, two piece of advices",
    MEASURES_FIELD,
  );
  assert.equal(badPluralized.isReady, false);
  assert.equal(badPluralized.checks.find((c) => c.id === "g11-1-1-measure-clean")?.passed, false);

  const badSingularUnit = checkRetrievalSentence(
    "three glass of milk, two loaf of bread, two piece of advice",
    MEASURES_FIELD,
  );
  assert.equal(badSingularUnit.isReady, false);
  assert.equal(badSingularUnit.checks.find((c) => c.id === "g11-1-1-measure-clean")?.passed, false);

  const tooFewVariety = checkRetrievalSentence(
    "two glasses of milk, three glasses of water, four glasses of tea",
    MEASURES_FIELD,
  );
  assert.equal(tooFewVariety.isReady, false);
  assert.equal(tooFewVariety.checks.find((c) => c.id === "g11-1-1-measure-variety")?.passed, false);
});

test("g11-1-1-news-singular-verb accepts news/mathematics/physics with singular verbs and catches plural verb or a news", () => {
  const ok1 = checkRetrievalSentence("Sadly, there isn't any good news today.", NEWS_FIELD);
  assert.equal(ok1.isReady, true);

  const ok2 = checkRetrievalSentence("Mathematics is very useful for students.", NEWS_FIELD);
  assert.equal(ok2.isReady, true);

  const ok3 = checkRetrievalSentence("Physics was my favorite subject last year.", NEWS_FIELD);
  assert.equal(ok3.isReady, true);

  const badThereAre = checkRetrievalSentence("There are good news about your son today.", NEWS_FIELD);
  assert.equal(badThereAre.isReady, false);
  assert.equal(badThereAre.checks.find((c) => c.id === "g11-1-1-s-noun-clean")?.passed, false);

  const badPhysicsAre = checkRetrievalSentence("Physics are very difficult for many students.", NEWS_FIELD);
  assert.equal(badPhysicsAre.isReady, false);
  assert.equal(badPhysicsAre.checks.find((c) => c.id === "g11-1-1-s-noun-clean")?.passed, false);

  const badANews = checkRetrievalSentence("I heard a news yesterday and it is good.", NEWS_FIELD);
  assert.equal(badANews.isReady, false);
  assert.equal(badANews.checks.find((c) => c.id === "g11-1-1-s-noun-clean")?.passed, false);
});

test("checkRetrievalSubmission evaluates both g11-1-1 fields together and preserves Grade 10 dispatch", () => {
  const results = checkRetrievalSubmission(
    {
      "g11-1-1-ret-measures": "three glasses of milk, two loaves of bread, two pieces of advice",
      "g11-1-1-ret-news": "Mathematics is very useful for students.",
    },
    [MEASURES_FIELD, NEWS_FIELD],
  );
  assert.equal(results.length, 2);
  assert.ok(results.every((r) => r.isReady));

  // Backward compatibility with Grade 10 l4-g3 adverbs dispatch
  const prior = checkRetrievalSentence("My sister speaks English well.", {
    id: "l4g3-ret-irregular",
    labelFa: "قید حالت بی‌قاعده",
    placeholderEn: "My sister speaks English well.",
    requiredCues: [],
    targetTense: "adverbs-irregular-manner",
  });
  assert.equal(prior.isReady, true);
});

test("Step 1 g11-1-1 files strictly obey raw-line caps and zero React/DOM imports", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-countable-uncountable.ts", 160],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-checker.ts", 175],
    ["src/lib/grammar-practice/__tests__/countable-uncountable-retrieval.test.ts", 145],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
