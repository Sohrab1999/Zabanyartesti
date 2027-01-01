import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSentence } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const STATIVE_FIELD: RetrievalPromptField = {
  id: "l3g3-ret-stative",
  labelFa: "جملهٔ اول — فعل دومعنایی در معنای حالتی (زمان ساده)",
  placeholderEn: "This soup tastes delicious.",
  requiredCues: ["has", "have", "tastes", "looks", "think", "smells"],
  targetTense: "state-action-stative",
};

const DYNAMIC_FIELD: RetrievalPromptField = {
  id: "l3g3-ret-dynamic",
  labelFa: "جملهٔ دوم — فعل دومعنایی در معنای کنشی (زمان استمراری)",
  placeholderEn: "The chef is tasting the soup right now.",
  requiredCues: ["now", "right now", "having", "tasting", "looking", "thinking"],
  targetTense: "state-action-dynamic",
};

test("state-action-stative accepts valid dual-verb sentences in simple stative meaning", () => {
  for (const s of [
    "She has a red car.",
    "This soup tastes delicious.",
    "He looks very tired today.",
    "I think this book is useful.",
    "These fresh flowers smell wonderful.",
    "The box weighs five kilograms.",
  ]) {
    const res = checkRetrievalSentence(s, STATIVE_FIELD);
    assert.equal(res.isReady, true, `Expected ready for stative sentence: ${s}`);
    assert.ok(res.checks.every((c) => c.passed));
  }
});

test("state-action-stative flags continuous forms, pure state -ing, missing dual verb, and action-only phrases", () => {
  const contDual = checkRetrievalSentence("She is having a red car.", STATIVE_FIELD);
  assert.equal(contDual.isReady, false);
  assert.equal(contDual.checks.find((c) => c.id === "sa-stative-no-continuous")?.passed, false);

  const pureStateIng = checkRetrievalSentence("They are owning a big house.", STATIVE_FIELD);
  assert.equal(pureStateIng.isReady, false);
  assert.equal(pureStateIng.checks.find((c) => c.id === "sa-stative-no-continuous")?.passed, false);
  assert.match(pureStateIng.checks.find((c) => c.id === "sa-stative-no-continuous")?.feedbackFa ?? "", /owning/);

  const actionPhrase = checkRetrievalSentence("She has lunch every day.", STATIVE_FIELD);
  assert.equal(actionPhrase.isReady, false);
  assert.equal(actionPhrase.checks.find((c) => c.id === "sa-stative-complete-meaning")?.passed, false);

  const noDualVerb = checkRetrievalSentence("She runs in the park.", STATIVE_FIELD);
  assert.equal(noDualVerb.isReady, false);
  assert.equal(noDualVerb.checks.find((c) => c.id === "sa-stative-dual-verb")?.passed, false);
});

test("state-action-dynamic accepts valid dual-verb sentences in continuous action meaning (full and contracted)", () => {
  for (const s of [
    "She is having lunch right now.",
    "The chef is tasting the soup right now.",
    "He is looking at the board now.",
    "I am thinking about my future now.",
    "I’m smelling the flowers at the moment.",
    "They were having dinner at eight.",
  ]) {
    const res = checkRetrievalSentence(s, DYNAMIC_FIELD);
    assert.equal(res.isReady, true, `Expected ready for dynamic sentence: ${s}`);
    assert.ok(res.checks.every((c) => c.passed));
  }
});

test("state-action-dynamic flags pure state verbs in -ing, missing be, simple tense, and missing dynamic cue", () => {
  for (const badPure of [
    "She is needing help right now.",
    "They are owning a big house now.",
    "He is knowing the answer now.",
  ]) {
    const res = checkRetrievalSentence(badPure, DYNAMIC_FIELD);
    assert.equal(res.isReady, false, `Expected failure for pure state -ing: ${badPure}`);
    assert.equal(res.checks.find((c) => c.id === "sa-dynamic-be-dual-ing")?.passed, false);
    assert.equal(res.checks.find((c) => c.id === "sa-dynamic-clean-complete")?.passed, false);
  }

  const missingBe = checkRetrievalSentence("The chef tasting the soup right now.", DYNAMIC_FIELD);
  assert.equal(missingBe.isReady, false);
  assert.match(missingBe.checks.find((c) => c.id === "sa-dynamic-be-dual-ing")?.feedbackFa ?? "", /am \/ is \/ are/);

  const simpleOnly = checkRetrievalSentence("She has lunch right now.", DYNAMIC_FIELD);
  assert.equal(simpleOnly.isReady, false);
  assert.equal(simpleOnly.checks.find((c) => c.id === "sa-dynamic-be-dual-ing")?.passed, false);

  const noCue = checkRetrievalSentence("She is thinking very hard.", DYNAMIC_FIELD);
  assert.equal(noCue.isReady, false);
  assert.equal(noCue.checks.find((c) => c.id === "sa-dynamic-action-cue")?.passed, false);
});

test("prior retrieval checkers stay unaffected by state-action dispatch", () => {
  const ref = checkRetrievalSentence("Let's paint the room ourselves.", {
    id: "ref-lets",
    labelFa: "lets",
    placeholderEn: "",
    requiredCues: ["let's", "ourselves"],
    targetTense: "reflexive-lets-ourselves",
  });
  assert.equal(ref.isReady, true);
});

test("all Step 1 l3-g3 files strictly obey roadmap line ceilings and zero React/DOM imports", () => {
  const specs: Array<[string, number, boolean]> = [
    ["src/lib/grammar-practice/module-types.ts", 120, true],
    ["src/lib/grammar-practice/retrieval-state-action.ts", 175, true],
    ["src/lib/grammar-practice/retrieval-checker.ts", 185, true],
    ["src/lib/grammar-practice/__tests__/state-action-retrieval.test.ts", 150, false],
  ];
  for (const [rel, cap, checkDom] of specs) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (cap ${cap})`);
    assert.equal(/\bfrom\s+["']react["']/.test(content), false, `${rel} imports React`);
    if (checkDom) {
      assert.equal(/\b(window|document)\b/.test(content), false, `${rel} references DOM globals`);
    }
  }
});
