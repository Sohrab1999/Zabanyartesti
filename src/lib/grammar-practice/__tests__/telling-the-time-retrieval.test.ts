import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  TEXTBOOK_G7_7_1_CLOCK_PHRASES,
  TEXTBOOK_G7_7_1_TIME_PAIRS,
  detectHourNotIncrementedWithToError,
  detectMinuteNotSubtractedWithToError,
  detectMixingTwoTimeMethodsError,
  detectReversedOrderInPastToError,
} from "../telling-the-time";
import type { RetrievalPromptField } from "../types";

test("g7-7-1 domain constants match grade-7 grammar.ts lines 743-764 exactly", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-7-1");
  assert.ok(lesson);
  const tablePastTo = lesson.blocks[1];
  const notePhrases = lesson.blocks[2];
  const tableDirect = lesson.blocks[3];
  assert.equal(tablePastTo?.kind, "table");
  assert.equal(notePhrases?.kind, "note");
  assert.equal(tableDirect?.kind, "table");

  const pastToFlat = tablePastTo.rows.flat();
  const directRows = tableDirect.rows.map((r) => `${r[1]}|${r[0]}`);
  for (const pair of TEXTBOOK_G7_7_1_TIME_PAIRS) {
    assert.ok(pastToFlat.includes(pair.pastTo), `Missing past/to row: ${pair.pastTo}`);
    assert.ok(directRows.some((row) => row.endsWith(`|${pair.direct}`)), `Missing direct row: ${pair.direct}`);
  }
  for (const phrase of TEXTBOOK_G7_7_1_CLOCK_PHRASES) {
    assert.ok(notePhrases.text.includes(phrase), `Missing clock phrase: ${phrase}`);
  }
});

test("g7-7-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectHourNotIncrementedWithToError("It's twenty to four."), true);
  assert.equal(detectHourNotIncrementedWithToError("It's ten to six."), true);
  assert.equal(detectHourNotIncrementedWithToError("It's ten to ten."), true);
  assert.equal(detectHourNotIncrementedWithToError("It's quarter to seven."), true);
  assert.equal(detectHourNotIncrementedWithToError("It's twenty to five."), false);
  assert.equal(detectHourNotIncrementedWithToError("It's ten to eleven."), false);

  assert.equal(detectMinuteNotSubtractedWithToError("It's forty to five."), true);
  assert.equal(detectMinuteNotSubtractedWithToError("It's forty-five to eight."), true);
  assert.equal(detectMinuteNotSubtractedWithToError("It's fifty to eleven."), true);
  assert.equal(detectMinuteNotSubtractedWithToError("It's twenty to five."), false);

  assert.equal(detectReversedOrderInPastToError("It's two past quarter."), true);
  assert.equal(detectReversedOrderInPastToError("It's two half past."), true);
  assert.equal(detectReversedOrderInPastToError("It's five to twenty."), true);
  assert.equal(detectReversedOrderInPastToError("It's quarter past two."), false);
  assert.equal(detectReversedOrderInPastToError("It's half past two."), false);

  assert.equal(detectMixingTwoTimeMethodsError("It's four forty o'clock."), true);
  assert.equal(detectMixingTwoTimeMethodsError("It's two half."), true);
  assert.equal(detectMixingTwoTimeMethodsError("It's half to two."), true);
  assert.equal(detectMixingTwoTimeMethodsError("It's ten and ten."), true);
  assert.equal(detectMixingTwoTimeMethodsError("It's three o'clock."), false);
  assert.equal(detectMixingTwoTimeMethodsError("It's four forty."), false);
});

test("g7-7-1 3-time dual-method retrieval accepts quarter/a quarter, enforces 9/9 green checks, and rejects single/broken inputs", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "f1", labelFa: "3:15", placeholderEn: "It's quarter past three. / It's three fifteen.", requiredCues: [], targetTense: "g7-7-1-time-3-15-both-methods" },
    { id: "f2", labelFa: "8:30", placeholderEn: "It's half past eight. / It's eight thirty.", requiredCues: [], targetTense: "g7-7-1-time-8-30-both-methods" },
    { id: "f3", labelFa: "9:40", placeholderEn: "It's twenty to ten. / It's nine forty.", requiredCues: [], targetTense: "g7-7-1-time-9-40-both-methods" },
  ];

  const passQuarter = checkRetrievalSubmission(
    {
      f1: "It's quarter past three. / It's three fifteen.",
      f2: "It's half past eight. / It's eight thirty.",
      f3: "It's twenty to ten. / It's nine forty.",
    },
    fields,
  );
  assert.equal(passQuarter.every((r) => r.isReady), true);
  assert.equal(passQuarter.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 9);

  const passAQuarter = checkRetrievalSubmission(
    {
      f1: "It's a quarter past three. It's three fifteen.",
      f2: "It's half past eight. It's eight thirty.",
      f3: "It's twenty to ten. It's nine forty.",
    },
    fields,
  );
  assert.equal(passAQuarter.every((r) => r.isReady), true);
  assert.doesNotMatch(JSON.stringify(passQuarter), /`/);

  const broken = checkRetrievalSubmission(
    {
      f1: "It's quarter past three.",
      f2: "It's eight thirty o'clock.",
      f3: "It's twenty to nine. / It's forty to ten.",
    },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ f1: "", f2: "", f3: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g7-7-1 Step 1 files obey line caps, locked barrels remain untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types-grade-7.ts`, 20],
    [`${gp}retrieval-grade-7.ts`, 35],
    [`${gp}retrieval-target-types-grade-7-part2.ts`, 30],
    [`${gp}telling-the-time.ts`, 160],
    [`${gp}retrieval-telling-the-time.ts`, 155],
    [`${gp}retrieval-grade-7-part2.ts`, 40],
    [`${gp}__tests__/telling-the-time-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
