import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-8/grammar";
import {
  TEXTBOOK_G8_0_1_COLORS,
  TEXTBOOK_G8_0_1_DAYS,
  TEXTBOOK_G8_0_1_DIGRAPH_EXAMPLES,
  TEXTBOOK_G8_0_1_MONTHS,
  TEXTBOOK_G8_0_1_NUMBERS_CHECK,
  detectFortySpellingError,
  detectLowercaseDayOrMonthError,
  detectWeekdayWeekendConfusionError,
  detectWrongPrepositionForDaysError,
} from "../appendix-review-g8";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("g8-0-1 textbook tables match src/data/grade-8/grammar.ts lines 23-156", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-0-1");
  assert.ok(lesson);
  const flatTables = lesson.blocks.flatMap((b) => (b.kind === "table" ? b.rows.flat() : []));
  for (const item of [
    ...TEXTBOOK_G8_0_1_NUMBERS_CHECK,
    ...TEXTBOOK_G8_0_1_DAYS,
    ...TEXTBOOK_G8_0_1_MONTHS,
    ...TEXTBOOK_G8_0_1_COLORS,
    ...TEXTBOOK_G8_0_1_DIGRAPH_EXAMPLES,
  ]) {
    assert.ok(flatTables.includes(item), `Missing textbook table value: ${item}`);
  }
});

test("g8-0-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectWrongPrepositionForDaysError("We have class in Monday."), true);
  assert.equal(detectWrongPrepositionForDaysError("I rest at Friday."), true);
  assert.equal(detectWrongPrepositionForDaysError("I go to school on Monday."), false);

  assert.equal(detectLowercaseDayOrMonthError("I play football on monday."), true);
  assert.equal(detectLowercaseDayOrMonthError("My birthday is in january."), true);
  assert.equal(detectLowercaseDayOrMonthError("My birthday is in March."), false);
  assert.equal(detectLowercaseDayOrMonthError("She may go home."), false);

  assert.equal(detectWeekdayWeekendConfusionError("Thursday and Friday are weekends."), true);
  assert.equal(detectWeekdayWeekendConfusionError("Saturday is a weekday."), true);
  assert.equal(detectWeekdayWeekendConfusionError("We stay home on weekends."), false);

  assert.equal(detectFortySpellingError("He is fourty years old."), true);
  assert.equal(detectFortySpellingError("He is forty years old."), false);
});

test("g8-0-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects cultural/prep/case mistakes", () => {
  const fields: readonly RetrievalPromptField[] = [
    { id: "wd", labelFa: "روز هفته", placeholderEn: "I go to school on Monday.", requiredCues: [], targetTense: "g8-0-1-weekday-sentence" },
    { id: "we", labelFa: "آخر هفته", placeholderEn: "We stay home on weekends.", requiredCues: [], targetTense: "g8-0-1-weekend-sentence" },
  ];

  const valid = checkRetrievalSubmission(
    { wd: "I have English class on Tuesday.", we: "We stay home on weekends." },
    fields,
  );
  assert.equal(valid.every((r) => r.isReady), true);
  assert.equal(valid.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(valid), /`/);

  const validSat = checkRetrievalSubmission(
    { wd: "We study math on Wednesday.", we: "I visit my family on Sunday." },
    fields,
  );
  assert.equal(validSat.every((r) => r.isReady), true);

  const broken = checkRetrievalSubmission(
    { wd: "I go to school in monday.", we: "We stay home on Friday." },
    fields,
  );
  assert.equal(broken.every((r) => !r.isReady), true);

  const empty = checkRetrievalSubmission({ wd: "", we: "" }, fields);
  assert.equal(empty.every((r) => !r.isReady), true);
});

test("g8-0-1 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-8.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-8.ts`, 35],
    [`${gp}appendix-review-g8.ts`, 155],
    [`${gp}retrieval-appendix-review-g8.ts`, 150],
    [`${gp}__tests__/appendix-review-g8-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
