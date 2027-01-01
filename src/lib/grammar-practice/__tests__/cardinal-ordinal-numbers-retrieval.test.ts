import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import {
  TEXTBOOK_TWO_DIGIT_EXAMPLES,
  detectAndOrMissingHyphenTwoDigitError,
  detectCardinalInOrdinalContextError,
  detectRegularizedOrdinalError,
  detectTeenTyConfusionError,
} from "../cardinal-ordinal-numbers";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const DATE_FIELD: RetrievalPromptField = {
  id: "g7-3-1-ret-date",
  labelFa: "تاریخ با عدد ترتیبی مرکب",
  placeholderEn: "the thirty-first day",
  requiredCues: [],
  targetTense: "g7-3-1-compound-ordinal-date",
};

const RANK_FIELD: RetrievalPromptField = {
  id: "g7-3-1-ret-rank",
  labelFa: "عبارت رتبه با عدد ترتیبی پایه",
  placeholderEn: "the fifth student",
  requiredCues: [],
  targetTense: "g7-3-1-rank-ordinal-phrase",
};

test("TEXTBOOK_TWO_DIGIT_EXAMPLES matches src/data/grade-7/grammar.ts lines 363-365 verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-3-1");
  assert.ok(lesson, "Expected g7-3-1 lesson in src/data/grade-7/grammar.ts");
  const examplesBlock = lesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock && examplesBlock.kind === "examples");
  assert.equal(examplesBlock.items.length, 3);
  assert.deepEqual(
    TEXTBOOK_TWO_DIGIT_EXAMPLES.map((e) => ({ en: e.en, fa: e.fa })),
    examplesBlock.items.map((e) => ({ en: e.en, fa: e.fa })),
  );
});

test("all 4 g7-3-1 error detectors catch target mistakes accurately with zero false positives", () => {
  assert.equal(detectCardinalInOrdinalContextError("the one day"), true);
  assert.equal(detectCardinalInOrdinalContextError("the three student"), true);
  assert.equal(detectCardinalInOrdinalContextError("the thirty-one day"), true);
  assert.equal(detectCardinalInOrdinalContextError("the thirty-first day"), false);
  assert.equal(detectCardinalInOrdinalContextError("the fifth student"), false);

  assert.equal(detectAndOrMissingHyphenTwoDigitError("twenty and one"), true);
  assert.equal(detectAndOrMissingHyphenTwoDigitError("forty and one"), true);
  assert.equal(detectAndOrMissingHyphenTwoDigitError("twenty three"), true);
  assert.equal(detectAndOrMissingHyphenTwoDigitError("thirty first"), true);
  assert.equal(detectAndOrMissingHyphenTwoDigitError("twenty-one"), false);
  assert.equal(detectAndOrMissingHyphenTwoDigitError("forty-one"), false);
  assert.equal(detectAndOrMissingHyphenTwoDigitError("twenty-first"), false);

  for (const wrong of [
    "oneth", "twoth", "threeth", "fiveth", "fifthth", "twelveth",
    "twenty-twoth", "thirty-threeth", "twentieth-first", "twentieth-two", "thirtieth-third",
  ]) {
    assert.equal(detectRegularizedOrdinalError(wrong), true, `Expected regularized error for "${wrong}"`);
  }
  for (const ok of ["first", "second", "third", "fifth", "twelfth", "twenty-first", "thirty-third"]) {
    assert.equal(detectRegularizedOrdinalError(ok), false, `False positive on "${ok}"`);
  }

  for (const wrong of ["fourty", "fourty-one", "twenteen", "thirteenty", "fifeteen"]) {
    assert.equal(detectTeenTyConfusionError(wrong), true, `Expected teen/ty error for "${wrong}"`);
  }
  for (const ok of ["forty", "forty-one", "fourteen", "fifteen", "twenty", "thirty"]) {
    assert.equal(detectTeenTyConfusionError(ok), false, `False positive on "${ok}"`);
  }
});

test("g7-3-1 2-part retrieval checker routes via grade-7 dispatcher, validates both axes, and emits zero raw backticks", () => {
  const [dateOk, rankOk] = checkRetrievalSubmission(
    { "g7-3-1-ret-date": "the thirty-first day", "g7-3-1-ret-rank": "the fifth student" },
    [DATE_FIELD, RANK_FIELD],
  );
  assert.equal(dateOk.isReady, true);
  assert.equal(dateOk.checks.length, 3);
  assert.equal(dateOk.checks.every((c) => c.passed), true);
  assert.equal(rankOk.isReady, true);
  assert.equal(rankOk.checks.length, 3);
  assert.equal(rankOk.checks.every((c) => c.passed), true);

  const [mayOk, twelfthOk] = checkRetrievalSubmission(
    { "g7-3-1-ret-date": "the twenty-first of May", "g7-3-1-ret-rank": "the twelfth page" },
    [DATE_FIELD, RANK_FIELD],
  );
  assert.equal(mayOk.isReady, true);
  assert.equal(twelfthOk.isReady, true);

  for (const badDate of [
    "the thirty and first day",
    "the thirtieth-first day",
    "the thirty-one day",
    "the thirty-oneth day",
    "",
  ]) {
    const [res] = checkRetrievalSubmission({ "g7-3-1-ret-date": badDate }, [DATE_FIELD]);
    assert.equal(res.isReady, false, `Expected failure for date "${badDate}"`);
    assert.equal(JSON.stringify(res).includes("`"), false);
  }

  for (const badRank of ["the fiveth student", "the five student", "the twelveth page", ""]) {
    const [res] = checkRetrievalSubmission({ "g7-3-1-ret-rank": badRank }, [RANK_FIELD]);
    assert.equal(res.isReady, false, `Expected failure for rank "${badRank}"`);
    assert.equal(JSON.stringify(res).includes("`"), false);
  }
});

test("Step 1 g7-3-1 files obey line caps, pure TS isolation, and locked barrel sizes", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types-grade-7.ts`, 20],
    [`${gp}retrieval-target-types-grade-7-part2.ts`, 30],
    [`${gp}cardinal-ordinal-numbers.ts`, 145],
    [`${gp}retrieval-cardinal-ordinal-numbers.ts`, 155],
    [`${gp}retrieval-grade-7.ts`, 35],
    [`${gp}retrieval-grade-7-part2.ts`, 35],
    [`${gp}__tests__/cardinal-ordinal-numbers-retrieval.test.ts`, 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) {
      assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(content), false);
    }
  }
});
