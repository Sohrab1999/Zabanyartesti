import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const ORDER_FIELD: RetrievalPromptField = {
  id: "g11-1-3-ret-order",
  labelFa: "بخش ۱ — جمله با «عدد + صفت + اسم جمع» و ترتیب «حالت + مکان + زمان»",
  placeholderEn: "I bought four interesting books happily at the bookstore last week.",
  requiredCues: [],
  targetTense: "g11-1-3-number-adj-word-order",
};

const HOW_MANY_FIELD: RetrievalPromptField = {
  id: "g11-1-3-ret-how-many",
  labelFa: "بخش ۲ — سؤال با How many + واحد شمارش جمع",
  placeholderEn: "How many cups of coffee do you drink for breakfast?",
  requiredCues: [],
  targetTense: "g11-1-3-how-many-measure",
};

test("g11-1-3-number-adj-word-order accepts valid sentences (end or front time) and catches number/hyphen/order/double-neg traps", () => {
  assert.equal(
    checkRetrievalSentence("I bought four interesting books happily at the bookstore last week.", ORDER_FIELD).isReady,
    true,
  );
  assert.equal(
    checkRetrievalSentence("Yesterday I read twenty-five useful books carefully in the library.", ORDER_FIELD).isReady,
    true,
  );

  const pluralHundred = checkRetrievalSentence(
    "We saw three hundreds interesting books happily in the library yesterday.",
    ORDER_FIELD,
  );
  assert.equal(pluralHundred.isReady, false);
  assert.equal(pluralHundred.checks.find((c) => c.id === "g11-1-3-num-adj-plural")?.passed, false);

  const detBetween = checkRetrievalSentence(
    "I bought four these interesting books happily at the bookstore last week.",
    ORDER_FIELD,
  );
  assert.equal(detBetween.isReady, false);
  assert.equal(detBetween.checks.find((c) => c.id === "g11-1-3-num-adj-plural")?.passed, false);

  const missingHyphen = checkRetrievalSentence(
    "She read twenty five interesting books quietly in the library yesterday.",
    ORDER_FIELD,
  );
  assert.equal(missingHyphen.isReady, false);
  assert.equal(missingHyphen.checks.find((c) => c.id === "g11-1-3-num-adj-plural")?.passed, false);

  const extraHyphen = checkRetrievalSentence(
    "She read twenty-five-books quietly in the library yesterday.",
    ORDER_FIELD,
  );
  assert.equal(extraHyphen.isReady, false);
  assert.equal(extraHyphen.checks.find((c) => c.id === "g11-1-3-num-adj-plural")?.passed, false);

  const wrongAdverbOrder = checkRetrievalSentence(
    "I bought four interesting books at the bookstore happily last week.",
    ORDER_FIELD,
  );
  assert.equal(wrongAdverbOrder.isReady, false);
  assert.equal(wrongAdverbOrder.checks.find((c) => c.id === "g11-1-3-adverb-order")?.passed, false);

  const doubleNeg = checkRetrievalSentence(
    "I don't rarely read four interesting books quietly in the library today.",
    ORDER_FIELD,
  );
  assert.equal(doubleNeg.isReady, false);
  assert.equal(doubleNeg.checks.find((c) => c.id === "g11-1-3-clean-sentence")?.passed, false);
});

test("g11-1-3-how-many-measure accepts How many + plural unit + of + uncountable and catches How much/singular/pluralized traps", () => {
  assert.equal(
    checkRetrievalSentence("How many cups of coffee do you drink for breakfast?", HOW_MANY_FIELD).isReady,
    true,
  );
  assert.equal(
    checkRetrievalSentence("How many bottles of milk did you buy yesterday?", HOW_MANY_FIELD).isReady,
    true,
  );

  const howMuchTrap = checkRetrievalSentence("How much cups of coffee do you drink every morning?", HOW_MANY_FIELD);
  assert.equal(howMuchTrap.isReady, false);
  assert.equal(howMuchTrap.checks.find((c) => c.id === "g11-1-3-how-many-unit")?.passed, false);

  const singularUnit = checkRetrievalSentence("How many cup of coffee do you drink for breakfast?", HOW_MANY_FIELD);
  assert.equal(singularUnit.isReady, false);
  assert.equal(singularUnit.checks.find((c) => c.id === "g11-1-3-how-many-unit")?.passed, false);

  const pluralUncount = checkRetrievalSentence("How many cups of coffees do you drink for breakfast?", HOW_MANY_FIELD);
  assert.equal(pluralUncount.isReady, false);
  assert.equal(pluralUncount.checks.find((c) => c.id === "g11-1-3-how-many-unit")?.passed, false);

  const missingAux = checkRetrievalSentence("How many cups of coffee you drink every day?", HOW_MANY_FIELD);
  assert.equal(missingAux.isReady, false);
  assert.equal(missingAux.checks.find((c) => c.id === "g11-1-3-question-verb")?.passed, false);
});

test("checkRetrievalSubmission evaluates both g11-1-3 fields and preserves g11-1-1, g11-1-2, and Grade 10 dispatch", () => {
  const results = checkRetrievalSubmission(
    {
      "g11-1-3-ret-order": "I bought four interesting books happily at the bookstore last week.",
      "g11-1-3-ret-how-many": "How many cups of coffee do you drink for breakfast?",
    },
    [ORDER_FIELD, HOW_MANY_FIELD],
  );
  assert.equal(results.length, 2);
  assert.ok(results.every((r) => r.isReady));

  const g11Two = checkRetrievalSentence("One of my best students has many books.", {
    id: "g11-1-2-ret-one-of",
    labelFa: "one of",
    placeholderEn: "One of my best students has many books.",
    requiredCues: [],
    targetTense: "g11-1-2-one-of",
  });
  assert.equal(g11Two.isReady, true);

  const v1 = checkRetrievalSentence("My sister speaks English well.", {
    id: "l4g3-ret-irregular",
    labelFa: "قید حالت بی‌قاعده",
    placeholderEn: "My sister speaks English well.",
    requiredCues: [],
    targetTense: "adverbs-irregular-manner",
  });
  assert.equal(v1.isReady, true);
});

test("Step 1 g11-1-3 files strictly obey raw-line caps and zero React/DOM imports", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-numbers-word-order.ts", 160],
    ["src/lib/grammar-practice/retrieval-grade-11.ts", 35],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-checker.ts", 175],
    ["src/lib/grammar-practice/__tests__/numbers-word-order-retrieval.test.ts", 150],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
