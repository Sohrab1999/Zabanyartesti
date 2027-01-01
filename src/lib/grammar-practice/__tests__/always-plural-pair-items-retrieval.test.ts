import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import {
  analyzePairItemDescription,
  detectABeforePairItemError,
  detectDroppedSOnPairItemError,
  detectSingularVerbOrDetWithPairItemError,
  TEXTBOOK_G7_5_1_PAIR_ITEMS,
} from "../always-plural-pair-items";
import { checkRetrievalSentence } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const GLOVES_FIELD: RetrievalPromptField = {
  id: "g7-5-1-ret-gloves",
  labelFa: "توصیف دستکش‌ها با رنگ و are",
  placeholderEn: "My gloves are brown.",
  requiredCues: [],
  targetTense: "g7-5-1-pair-item-gloves-description",
};

const SANDALS_FIELD: RetrievalPromptField = {
  id: "g7-5-1-ret-sandals",
  labelFa: "توصیف صندل‌ها با رنگ و are",
  placeholderEn: "Those blue sandals are nice.",
  requiredCues: [],
  targetTense: "g7-5-1-pair-item-sandals-description",
};

test("TEXTBOOK_G7_5_1_PAIR_ITEMS matches src/data/grade-7/grammar.ts page 82 items verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-5-1");
  assert.ok(lesson, "g7-5-1 must exist in GRAMMAR_LESSON_LIST");
  const examplesBlock = lesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock && examplesBlock.kind === "examples");
  assert.equal(TEXTBOOK_G7_5_1_PAIR_ITEMS.length, 7);
  assert.deepEqual(
    TEXTBOOK_G7_5_1_PAIR_ITEMS.map((item) => ({ en: item.en, fa: item.fa })),
    examplesBlock.items.map((item) => ({ en: item.en, fa: item.fa })),
  );
});

test("all 3 g7-5-1 error detectors catch pair-item errors without false positives on a pair of or a glass of water", () => {
  // Singular verb / singular demonstrative errors
  assert.equal(detectSingularVerbOrDetWithPairItemError("My trousers is black."), true);
  assert.equal(detectSingularVerbOrDetWithPairItemError("His glasses is on the desk."), true);
  assert.equal(detectSingularVerbOrDetWithPairItemError("This glasses are new."), true);
  assert.equal(detectSingularVerbOrDetWithPairItemError("That shoes are brown."), true);
  assert.equal(detectSingularVerbOrDetWithPairItemError("This black pants are clean."), true);
  assert.equal(detectSingularVerbOrDetWithPairItemError("These trousers are blue."), false);
  assert.equal(detectSingularVerbOrDetWithPairItemError("A pair of shoes is new."), false);
  assert.equal(detectSingularVerbOrDetWithPairItemError("A pair of trousers is on the bed."), false);

  // Article a/an before pair item errors
  assert.equal(detectABeforePairItemError("He is wearing a blue glasses."), true);
  assert.equal(detectABeforePairItemError("I have a trousers."), true);
  assert.equal(detectABeforePairItemError("Wear a glove."), true);
  assert.equal(detectABeforePairItemError("a shoes"), true);
  assert.equal(detectABeforePairItemError("I need a pair of black shoes."), false);
  assert.equal(detectABeforePairItemError("There is a glass of water on the desk."), false);

  // Dropped -s / wrong -ses errors
  assert.equal(detectDroppedSOnPairItemError("My glasse is on the table."), true);
  assert.equal(detectDroppedSOnPairItemError("He has blue pant."), true);
  assert.equal(detectDroppedSOnPairItemError("My shoe are new."), true);
  assert.equal(detectDroppedSOnPairItemError("My shoeses are new."), true);
  assert.equal(detectDroppedSOnPairItemError("Wear your gloveses."), true);
  assert.equal(detectDroppedSOnPairItemError("My glasses are on the table."), false);
  assert.equal(detectDroppedSOnPairItemError("There is a glass of water on the desk."), false);
});

test("g7-5-1 2-part retrieval checker validates gloves and sandals descriptions via grade-7 dispatcher with zero backticks", () => {
  const goodGloves = checkRetrievalSentence("My gloves are brown.", GLOVES_FIELD, "grade-7");
  assert.equal(goodGloves.isReady, true);
  assert.equal(goodGloves.checks.length, 3);
  assert.ok(goodGloves.checks.every((c) => c.passed));

  const goodSandals = checkRetrievalSentence("These blue sandals are nice.", SANDALS_FIELD, "grade-7");
  assert.equal(goodSandals.isReady, true);
  assert.equal(goodSandals.checks.length, 3);
  assert.ok(goodSandals.checks.every((c) => c.passed));

  // Error cases
  const badSingularGlove = checkRetrievalSentence("My glove is brown.", GLOVES_FIELD, "grade-7");
  assert.equal(badSingularGlove.isReady, false);
  assert.equal(badSingularGlove.checks[0]?.passed, false);
  assert.equal(badSingularGlove.checks[2]?.passed, false);

  const badArticleGloves = checkRetrievalSentence("A gloves are black.", GLOVES_FIELD, "grade-7");
  assert.equal(badArticleGloves.isReady, false);
  assert.equal(badArticleGloves.checks[0]?.passed, false);

  const badThisSandals = checkRetrievalSentence("This sandals is blue.", SANDALS_FIELD, "grade-7");
  assert.equal(badThisSandals.isReady, false);
  assert.equal(badThisSandals.checks[2]?.passed, false);

  const noColorSandals = checkRetrievalSentence("Her sandals are new.", SANDALS_FIELD, "grade-7");
  assert.equal(noColorSandals.isReady, false);
  assert.equal(noColorSandals.checks[1]?.passed, false);

  const emptyRes = checkRetrievalSentence("", GLOVES_FIELD, "grade-7");
  assert.equal(emptyRes.isReady, false);

  // Direct analyzer sanity
  assert.deepEqual(analyzePairItemDescription("These black gloves are warm.", "gloves"), {
    hasExactPluralTarget: true,
    hasValidColor: true,
    hasPluralAreAgreement: true,
  });

  // Zero raw backticks in any Persian retrieval feedback
  for (const res of [goodGloves, goodSandals, badSingularGlove, badArticleGloves, badThisSandals, noColorSandals]) {
    for (const c of res.checks) {
      assert.equal(c.labelFa.includes("`"), false, `Backtick in labelFa: ${c.labelFa}`);
      assert.equal(c.feedbackFa.includes("`"), false, `Backtick in feedbackFa: ${c.feedbackFa}`);
    }
  }
});

test("Step 1 files obey strict line caps, pure TS isolation, and locked Grade 7 barrels stay untouched", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types-grade-7-part2.ts`, 35],
    [`${gp}always-plural-pair-items.ts`, 145],
    [`${gp}retrieval-always-plural-pair-items.ts`, 155],
    [`${gp}retrieval-grade-7-part2.ts`, 40],
    [`${gp}__tests__/always-plural-pair-items-retrieval.test.ts`, 165],
    [`${gp}retrieval-target-types-grade-7.ts`, 20],
    [`${gp}retrieval-grade-7.ts`, 35],
    [`${gp}topics/grade-7-topics.ts`, 20],
  ];
  for (const [rel, cap] of caps) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(src, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
