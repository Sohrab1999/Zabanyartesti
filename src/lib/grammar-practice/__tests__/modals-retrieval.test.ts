import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSentence, checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const SHOULD_FIELD: RetrievalPromptField = {
  id: "l4g1-ret-should",
  labelFa: "جملهٔ ۱ — توصیه با should",
  placeholderEn: "You should see a doctor today.",
  requiredCues: ["should"],
  targetTense: "modals-should-advice",
};

const CANT_BE_FIELD: RetrievalPromptField = {
  id: "l4g1-ret-cant-be",
  labelFa: "جملهٔ ۲ — حدس منطقی منفی با can't be",
  placeholderEn: "You can't be hungry right now.",
  requiredCues: ["can't be", "cannot be"],
  targetTense: "modals-cant-deduction",
};

const DID_HAVE_TO_FIELD: RetrievalPromptField = {
  id: "l4g1-ret-did-have-to",
  labelFa: "جملهٔ ۳ — سؤال گذشته با Did ... have to ...?",
  placeholderEn: "Did he have to wake up early yesterday?",
  requiredCues: ["did", "have to"],
  targetTense: "modals-did-have-to",
};

test("modals-should-advice accepts valid advice sentences and catches to, finite be, and -s/-ing inflections", () => {
  for (const good of [
    "You should see a doctor today.",
    "Students should study carefully before the exam.",
    "You should always pass the exam with honesty.",
    "He shouldn't eat too much fast food.",
  ]) {
    const res = checkRetrievalSentence(good, SHOULD_FIELD);
    assert.equal(res.isReady, true, `Expected valid should sentence: ${good}`);
  }

  const withTo = checkRetrievalSentence("You should to study more.", SHOULD_FIELD);
  assert.equal(withTo.isReady, false);
  assert.equal(withTo.checks.find((c) => c.id === "should-base-verb")?.passed, false);

  const finiteBe = checkRetrievalSentence("She should is careful on the road.", SHOULD_FIELD);
  assert.equal(finiteBe.isReady, false);
  assert.equal(finiteBe.checks.find((c) => c.id === "should-base-verb")?.passed, false);

  const inflectedS = checkRetrievalSentence("He should studies harder for math.", SHOULD_FIELD);
  assert.equal(inflectedS.isReady, false);

  const inflectedIng = checkRetrievalSentence("You should going home right now.", SHOULD_FIELD);
  assert.equal(inflectedIng.isReady, false);
});

test("modals-cant-deduction accepts can't/cannot be and flags mustn't be, finite be, and to", () => {
  for (const good of [
    "You can't be hungry right now.",
    "That man cannot be Ali because Ali is in Tabriz.",
    "They can not be tired after ten hours of sleep.",
  ]) {
    const res = checkRetrievalSentence(good, CANT_BE_FIELD);
    assert.equal(res.isReady, true, `Expected valid negative deduction: ${good}`);
  }

  const mustntTrap = checkRetrievalSentence("You mustn't be hungry right now.", CANT_BE_FIELD);
  assert.equal(mustntTrap.isReady, false);
  assert.match(mustntTrap.checks.find((c) => c.id === "cant-be-core")?.feedbackFa ?? "", /can't be/);

  const finiteBeTrap = checkRetrievalSentence("He can't is at home right now.", CANT_BE_FIELD);
  assert.equal(finiteBeTrap.isReady, false);
  assert.equal(finiteBeTrap.checks.find((c) => c.id === "cant-no-bad-inflection")?.passed, false);

  const withToTrap = checkRetrievalSentence("She can't to be late today.", CANT_BE_FIELD);
  assert.equal(withToTrap.isReady, false);
});

test("modals-did-have-to accepts Did ... have to ...? and flags Did ... had to and Had ... to", () => {
  for (const good of [
    "Did he have to wake up early yesterday?",
    "Did your sister have to wash the dishes last night?",
    "Why did they have to stay at home yesterday?",
  ]) {
    const res = checkRetrievalSentence(good, DID_HAVE_TO_FIELD);
    assert.equal(res.isReady, true, `Expected valid Did...have to question: ${good}`);
  }

  const didHadTrap = checkRetrievalSentence("Did he had to wake up early?", DID_HAVE_TO_FIELD);
  assert.equal(didHadTrap.isReady, false);
  assert.match(didHadTrap.checks.find((c) => c.id === "did-have-to-structure")?.feedbackFa ?? "", /have to/);

  const hadSubjectTrap = checkRetrievalSentence("Had he to stay at home yesterday?", DID_HAVE_TO_FIELD);
  assert.equal(hadSubjectTrap.isReady, false);
  assert.match(hadSubjectTrap.checks.find((c) => c.id === "did-have-to-structure")?.feedbackFa ?? "", /Did/);

  const badVerbTrap = checkRetrievalSentence("Did he have to worked late yesterday?", DID_HAVE_TO_FIELD);
  assert.equal(badVerbTrap.isReady, false);
  assert.equal(badVerbTrap.checks.find((c) => c.id === "have-to-base-verb")?.passed, false);
});

test("checkRetrievalSubmission evaluates all 3 l4-g1 prompts together without affecting prior checkers", () => {
  const results = checkRetrievalSubmission(
    {
      "l4g1-ret-should": "You should see a doctor today.",
      "l4g1-ret-cant-be": "You can't be hungry right now.",
      "l4g1-ret-did-have-to": "Did he have to wake up early yesterday?",
    },
    [SHOULD_FIELD, CANT_BE_FIELD, DID_HAVE_TO_FIELD],
  );
  assert.equal(results.length, 3);
  assert.equal(results.every((r) => r.isReady), true);

  // Prior state-action checker stays untouched
  const stativeRes = checkRetrievalSentence("This soup tastes delicious.", {
    id: "prev-stative",
    labelFa: "جملهٔ حالتی",
    placeholderEn: "This soup tastes delicious.",
    requiredCues: ["taste"],
    targetTense: "state-action-stative",
  });
  assert.equal(stativeRes.isReady, true);
});

test("Step 1 l4-g1 retrieval files strictly obey raw-line ceilings and have zero React/DOM imports", () => {
  const checks: Array<[string, number]> = [
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-modals.ts", 175],
    ["src/lib/grammar-practice/retrieval-checker.ts", 185],
    ["src/lib/grammar-practice/__tests__/modals-retrieval.test.ts", 150],
  ];
  for (const [rel, maxLines] of checks) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= maxLines, `${rel} has ${lines} lines (limit ${maxLines})`);
    assert.doesNotMatch(content, /from ["']react["']|window\.|document\./);
  }
});
