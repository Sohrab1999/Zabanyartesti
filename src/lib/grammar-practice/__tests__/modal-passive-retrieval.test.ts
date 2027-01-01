import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  MODAL_VERBS_9,
  detectActiveForPassiveModal,
  detectMissingBeInModalPassive,
  detectV1InsteadOfPpAfterModalBe,
  detectValidModalPassiveSentence,
  detectWrongModalMeaning,
} from "../modal-passive";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const FIELDS: readonly RetrievalPromptField[] = [
  { id: "f-core", labelFa: "محور ۱", placeholderEn: "", requiredCues: [], targetTense: "g12-3-2-core-modal-passive" },
  { id: "f-par", labelFa: "محور ۲", placeholderEn: "", requiredCues: [], targetTense: "g12-3-2-parallel-and-phrasal" },
  { id: "f-hq", labelFa: "محور ۳", placeholderEn: "", requiredCues: [], targetTense: "g12-3-2-have-to-and-neg-question" },
];

test("Step 1: MODAL_VERBS_9 lists all 9 official Block 8 modals and detects all 4 upstream errors", () => {
  assert.equal(MODAL_VERBS_9.length, 9);
  for (const m of ["can", "could", "may", "might", "should", "must", "have to", "has to", "had to"]) {
    assert.ok((MODAL_VERBS_9 as readonly string[]).includes(m));
  }

  assert.ok(detectMissingBeInModalPassive("Some useful information must found in the dictionary."));
  assert.ok(detectMissingBeInModalPassive("The rooms must cleaned and painted today."));
  assert.equal(detectMissingBeInModalPassive("Some useful information can be found in the dictionary."), null);

  assert.ok(detectV1InsteadOfPpAfterModalBe("A new house could be build next to ours."));
  assert.ok(detectV1InsteadOfPpAfterModalBe("More apartments must be built and give to the workers."));
  assert.equal(detectV1InsteadOfPpAfterModalBe("More apartments must be built and given to the workers."), null);

  assert.ok(detectActiveForPassiveModal("Some useful information can find at the beginning of the book."));
  assert.ok(detectActiveForPassiveModal("Something must do about global warming right now."));
  assert.equal(detectActiveForPassiveModal("You really should not watch TV too much."), null);
  assert.equal(detectActiveForPassiveModal("Something should be done about global warming."), null);

  assert.ok(detectWrongModalMeaning("You can not watch TV too much because it has harmful effects."));
  assert.ok(detectWrongModalMeaning("This discussion may be put an end to before something serious happens."));
  assert.equal(detectWrongModalMeaning("This discussion must be put an end to before something serious happens."), null);
});

test("Step 1: detectValidModalPassiveSentence validates all 3 axes accurately", () => {
  assert.equal(detectValidModalPassiveSentence("Something should be done about global warming today.", "core-modal-passive"), true);
  assert.equal(detectValidModalPassiveSentence("Some useful information must found in this book.", "core-modal-passive"), false);

  assert.equal(detectValidModalPassiveSentence("More apartments must be built and given to the workers.", "parallel-and-phrasal"), true);
  assert.equal(detectValidModalPassiveSentence("This discussion must be put an end to immediately.", "parallel-and-phrasal"), true);
  assert.equal(detectValidModalPassiveSentence("More apartments must be built and give to the workers.", "parallel-and-phrasal"), false);

  assert.equal(detectValidModalPassiveSentence("Renewable energy has to be saved for future generations.", "have-to-and-neg-question"), true);
  assert.equal(detectValidModalPassiveSentence("Should the parents be called by the principal today?", "have-to-and-neg-question"), true);
  assert.equal(detectValidModalPassiveSentence("The museum doors mustn't be opened before nine o'clock.", "have-to-and-neg-question"), true);
  assert.equal(detectValidModalPassiveSentence("Renewable energy has to saved for future generations.", "have-to-and-neg-question"), false);
});

test("Step 1: checkRetrievalSubmission passes 3/3 valid g12-3-2 sentences and catches specific flaws", () => {
  const ok = checkRetrievalSubmission({
    "f-core": "Some useful information can be found at the beginning of the book.",
    "f-par": "I believe more apartments must be built and given to the workers.",
    "f-hq": "Should the parents be called by the principal before noon?",
  }, FIELDS);
  assert.equal(ok.length, 3);
  assert.ok(ok.every((r) => r.isReady && r.checks.length === 3 && r.checks.every((c) => c.passed)));

  const bad = checkRetrievalSubmission({
    "f-core": "Some useful information must found in the dictionary today.",
    "f-par": "More apartments must be built and give to the workers.",
    "f-hq": "Renewable energy has to save for future generations soon.",
  }, FIELDS);
  assert.equal(bad[0].isReady, false);
  assert.match(bad[0].checks[0].feedbackFa, /حذف «be»/);
  assert.equal(bad[1].isReady, false);
  assert.match(bad[1].checks[0].feedbackFa, /موازنه|شکل ساده/);
  assert.equal(bad[2].isReady, false);
});

test("Step 1: g12-3-2 analyzer, retrieval, dispatch, and lesson files obey raw-line caps and pure TS", () => {
  const caps: readonly [string, number][] = [
    ["src/data/grade-12/grammar-lesson-3-modal-passive.ts", 145],
    ["src/lib/grammar-practice/retrieval-target-types.ts", 38],
    ["src/lib/grammar-practice/modal-passive.ts", 155],
    ["src/lib/grammar-practice/retrieval-modal-passive.ts", 160],
    ["src/lib/grammar-practice/retrieval-grade-12.ts", 38],
    ["src/lib/grammar-practice/__tests__/modal-passive-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./);
  }
});
