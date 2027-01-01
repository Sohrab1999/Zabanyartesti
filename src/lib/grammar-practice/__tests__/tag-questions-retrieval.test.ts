import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  detectAmntOrIsntForIAm, detectDoubleNegativeWithSemiNeg, detectHaveMainVsAuxTagError,
  detectLetsVsLetUsSwap, detectSingularTagForHumanIndefinite, detectUncontractedNotInTag,
  HUMAN_INDEFINITE_PRONOUNS_8, MENTAL_VERBS_6, NONHUMAN_INDEFINITE_PRONOUNS_4,
  POSITIVE_IMPERATIVE_TAGS_4, SEMI_NEGATIVE_ADVERBS_12,
} from "../tag-questions";
import type { RetrievalPromptField } from "../types";

const FIELDS: readonly RetrievalPromptField[] = [
  { id: "f1", labelFa: "قطبیت و ضمایر خاص", requiredCues: [], placeholderEn: "I am late, aren't I?", targetTense: "g12-1-2-polar-indef" },
  { id: "f2", labelFa: "امری و Let's", requiredCues: [], placeholderEn: "Let's go, shall we?", targetTense: "g12-1-2-imp-lets" },
  { id: "f3", labelFa: "have و افعال ذهنی", requiredCues: [], placeholderEn: "We think it is not possible, is it?", targetTense: "g12-1-2-have-mental" },
];

test("tag-questions lexicon holds exact textbook sets: 12 semi-neg, 8 human, 4 non-human, 6 mental, 4 pos-imp", () => {
  assert.equal(SEMI_NEGATIVE_ADVERBS_12.size, 12);
  for (const w of ["few", "little", "rarely", "barely", "seldom", "nor", "none", "no", "neither", "scarcely", "never", "hardly"]) {
    assert.ok(SEMI_NEGATIVE_ADVERBS_12.has(w), `Missing semi-negative: ${w}`);
  }
  assert.equal(HUMAN_INDEFINITE_PRONOUNS_8.size, 8);
  assert.equal(NONHUMAN_INDEFINITE_PRONOUNS_4.size, 4);
  assert.equal(MENTAL_VERBS_6.size, 6);
  assert.deepEqual([...POSITIVE_IMPERATIVE_TAGS_4], ["won't you", "will you", "would you", "could you"]);
});

test("tag-questions error detectors catch all 6 textbook traps and accept valid sentences", () => {
  assert.ok(detectUncontractedNotInTag("She is a student, is not she?"));
  assert.ok(detectUncontractedNotInTag("will not he?"));
  assert.equal(detectUncontractedNotInTag("She is a student, isn't she?"), null);

  assert.ok(detectAmntOrIsntForIAm("I am a good teacher, amn't I?"));
  assert.ok(detectAmntOrIsntForIAm("I'm late today, isn't I?"));
  assert.equal(detectAmntOrIsntForIAm("I am a good teacher, aren’t I?"), null);

  assert.ok(detectDoubleNegativeWithSemiNeg("Her brother never eats breakfast, doesn't he?"));
  assert.ok(detectDoubleNegativeWithSemiNeg("The old woman could hardly walk, couldn't she?"));
  assert.ok(detectDoubleNegativeWithSemiNeg("Nobody called you last night, didn't they?"));
  assert.equal(detectDoubleNegativeWithSemiNeg("Her brother never eats breakfast, does he?"), null);
  assert.equal(detectDoubleNegativeWithSemiNeg("A few students came early, didn't they?"), null);

  assert.ok(detectSingularTagForHumanIndefinite("Everybody knows the answer, doesn't he?"));
  assert.ok(detectSingularTagForHumanIndefinite("Everybody knows the answer, doesn't they?"));
  assert.equal(detectSingularTagForHumanIndefinite("Everybody knows the answer, don't they?"), null);

  assert.ok(detectHaveMainVsAuxTagError("My sister has to wash the dishes, hasn't she?"));
  assert.ok(detectHaveMainVsAuxTagError("Your brother has a golden watch, hasn't he?"));
  assert.ok(detectHaveMainVsAuxTagError("They have finished the work, don't they?"));
  assert.equal(detectHaveMainVsAuxTagError("My sister has to wash the dishes, doesn't she?"), null);
  assert.equal(detectHaveMainVsAuxTagError("He hasn't arrived at home on time, has he?"), null);
  assert.equal(detectHaveMainVsAuxTagError("I've heard he is not well, is he?"), null);

  assert.ok(detectLetsVsLetUsSwap("Let's play football, will you?"));
  assert.ok(detectLetsVsLetUsSwap("Let us study together, shall we?"));
  assert.ok(detectLetsVsLetUsSwap("Don't speak too fast, won't you?"));
  assert.equal(detectLetsVsLetUsSwap("Let's play football, shall we?"), null);
  assert.equal(detectLetsVsLetUsSwap("Let us study together, will you?"), null);
  assert.equal(detectLetsVsLetUsSwap("Don't speak too fast, will you?"), null);
});

test("retrieval-tag-questions passes valid sentences on all 3 axes and flags traps", () => {
  const passAll = checkRetrievalSubmission(
    {
      f1: "Everybody knows the answer, don’t they?",
      f2: "Open your books, could you?",
      f3: "We think that it is not possible, is it?",
    },
    FIELDS,
  );
  assert.equal(passAll.length, 3);
  for (const fb of passAll) {
    assert.equal(fb.isReady, true, `Expected pass on ${fb.fieldId}: ${JSON.stringify(fb.checks)}`);
    assert.equal(fb.checks.length, 3);
  }

  const altPass = checkRetrievalSubmission(
    {
      f1: "I'm a good teacher, aren't I?",
      f2: "Let's watch a new action movie, shall we?",
      f3: "My sister has to wash the dishes tonight, doesn't she?",
    },
    FIELDS,
  );
  for (const fb of altPass) assert.equal(fb.isReady, true, `Expected alt pass on ${fb.fieldId}`);

  const failAll = checkRetrievalSubmission(
    {
      f1: "Her brother never eats breakfast, doesn't he?",
      f2: "Let's play football in the yard, will you?",
      f3: "My sister has to wash the dishes tonight, hasn't she?",
    },
    FIELDS,
  );
  for (const fb of failAll) assert.equal(fb.isReady, false, `Expected failure on ${fb.fieldId}`);
});

test("g12-1-1 compatibility preserved and Step 1 files obey raw-line caps & pure TS isolation", () => {
  const g12Passive = checkRetrievalSubmission(
    { p1: "The accident happened last night in Tehran." },
    [{ id: "p1", labelFa: "فعل لازم", requiredCues: [], placeholderEn: "...", targetTense: "g12-1-1-intransitive-active" }],
  );
  assert.equal(g12Passive[0]?.isReady, true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types.ts", 35],
    ["src/lib/grammar-practice/module-types.ts", 110],
    ["src/lib/grammar-practice/retrieval-dispatch.ts", 45],
    ["src/lib/grammar-practice/retrieval-grade-12.ts", 35],
    ["src/lib/grammar-practice/retrieval-checker.ts", 175],
    ["src/lib/grammar-practice/tag-questions.ts", 155],
    ["src/lib/grammar-practice/retrieval-tag-questions.ts", 165],
    ["src/lib/grammar-practice/__tests__/tag-questions-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must be pure TS`);
  }
});
