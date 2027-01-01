import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const SINCE_FIELD: RetrievalPromptField = {
  id: "g11-2-1-ret-since",
  labelFa: "جملهٔ مرکب با Present Perfect + since + Simple Past",
  placeholderEn: "She has lived in Tabriz since she moved here in 1398.",
  requiredCues: ["since"],
  targetTense: "g11-2-1-since-clause",
};

const CONTRAST_FIELD: RetrievalPromptField = {
  id: "g11-2-1-ret-contrast",
  labelFa: "جملهٔ تقابلی گذشتهٔ ساده (ago/yesterday) و حال کامل (for/so far)",
  placeholderEn: "I bought this book two weeks ago and I have had it for two weeks.",
  requiredCues: ["ago", "for"],
  targetTense: "g11-2-1-past-vs-perfect",
};

const NEG_FOR_FIELD: RetrievalPromptField = {
  id: "g11-2-1-ret-neg-for",
  labelFa: "جملهٔ منفی حال کامل با حفظ الزامی for یا yet",
  placeholderEn: "They haven't visited their uncle for three months.",
  requiredCues: ["haven't", "for"],
  targetTense: "g11-2-1-for-negative",
};

const G11_2_1_FIELDS: readonly RetrievalPromptField[] = [SINCE_FIELD, CONTRAST_FIELD, NEG_FOR_FIELD];

test("g11-2-1-since-clause accepts Present Perfect + since + Simple Past and catches since+Perfect, since+duration, V2, and subject traps", () => {
  assert.equal(checkRetrievalSentence("She has lived in Tabriz since she moved here in 1398.", SINCE_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("She has cleaned the rooms since she got up.", SINCE_FIELD).isReady, true);

  const sincePerfect = checkRetrievalSentence("She has lived in Tabriz since she has moved here.", SINCE_FIELD);
  assert.equal(sincePerfect.isReady, false);
  assert.equal(sincePerfect.checks[1].passed, false);

  assert.equal(checkRetrievalSentence("She has lived in Tabriz since five years.", SINCE_FIELD).isReady, false);

  const v2Trap = checkRetrievalSentence("He has went to school since he moved here.", SINCE_FIELD);
  assert.equal(v2Trap.isReady, false);
  assert.equal(v2Trap.checks[0].passed, false);

  const subjTrap = checkRetrievalSentence("People has worked hard since the factory opened.", SINCE_FIELD);
  assert.equal(subjTrap.isReady, false);
  assert.equal(subjTrap.checks[0].passed, false);
});

test("g11-2-1-past-vs-perfect accepts clean Simple Past + Present Perfect contrast and catches ago+have clash", () => {
  assert.equal(
    checkRetrievalSentence("I bought this book two weeks ago and I have had it for two weeks.", CONTRAST_FIELD).isReady,
    true,
  );
  assert.equal(
    checkRetrievalSentence("He moved to Shiraz last year. He has visited many places so far.", CONTRAST_FIELD).isReady,
    true,
  );

  const agoPerfectClash = checkRetrievalSentence(
    "I have bought this book two weeks ago and I have had it for two weeks.",
    CONTRAST_FIELD,
  );
  assert.equal(agoPerfectClash.isReady, false);
  assert.equal(agoPerfectClash.checks[0].passed, false);
});

test("g11-2-1-for-negative requires kept for or end yet and catches omitted for, already in negative, and past adverbs", () => {
  assert.equal(checkRetrievalSentence("They haven't visited their uncle for three months.", NEG_FOR_FIELD).isReady, true);
  assert.equal(checkRetrievalSentence("I haven't finished my English homework yet.", NEG_FOR_FIELD).isReady, true);

  const omittedFor = checkRetrievalSentence("They haven't visited their uncle three months.", NEG_FOR_FIELD);
  assert.equal(omittedFor.isReady, false);
  assert.equal(omittedFor.checks[1].passed, false);

  const alreadyTrap = checkRetrievalSentence("I haven't finished my English homework already.", NEG_FOR_FIELD);
  assert.equal(alreadyTrap.isReady, false);
  assert.equal(alreadyTrap.checks[1].passed, false);

  const pastAdverbTrap = checkRetrievalSentence("I haven't seen my friend yesterday yet.", NEG_FOR_FIELD);
  assert.equal(pastAdverbTrap.isReady, false);
  assert.equal(pastAdverbTrap.checks[2].passed, false);
});

test("checkRetrievalSubmission evaluates all 3 g11-2-1 fields and preserves Lesson 1 and Grade 10 dispatch", () => {
  const allThree = checkRetrievalSubmission(
    {
      "g11-2-1-ret-since": "She has lived in Tabriz since she moved here in 1398.",
      "g11-2-1-ret-contrast": "I bought this book two weeks ago and I have had it for two weeks.",
      "g11-2-1-ret-neg-for": "They haven't visited their uncle for three months.",
    },
    G11_2_1_FIELDS,
  );
  assert.equal(allThree.every((r) => r.isReady), true);

  const compat = checkRetrievalSubmission(
    {
      c1: "How many cups of coffee do you drink for breakfast?",
      c2: "This fresh soup tastes delicious after a cold day.",
    },
    [
      { id: "c1", labelFa: "g11-1-3", placeholderEn: "", requiredCues: [], targetTense: "g11-1-3-how-many-measure" },
      { id: "c2", labelFa: "v1", placeholderEn: "", requiredCues: [], targetTense: "adverbs-linking-adjective" },
    ],
  );
  assert.equal(compat.every((r) => r.isReady), true);
});

test("Step 1 g11-2-1 files strictly obey raw-line caps and zero React/DOM imports", () => {
  const checks: readonly [string, number][] = [
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-grade-11.ts", 35],
    ["src/lib/grammar-practice/retrieval-present-perfect.ts", 165],
    ["src/lib/grammar-practice/__tests__/present-perfect-retrieval.test.ts", 150],
  ];
  for (const [rel, cap] of checks) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(src, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
