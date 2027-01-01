import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import {
  analyzeBirthdayMonthSentence,
  analyzeEnglishClassDaySentence,
  detectInOnDayMonthSwapError,
  detectLowercaseDayOrMonthError,
  detectSingularAfterPluralNumberError,
  ENGLISH_AND_PERSIAN_MONTHS,
  ENGLISH_DAYS,
  TEXTBOOK_WHEN_EXAMPLES,
} from "../days-and-months";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

const G7_3_3_FIELDS: readonly RetrievalPromptField[] = [
  {
    id: "g7-3-3-ret-class-day",
    labelFa: "۱. پاسخ دربارهٔ روز کلاس انگلیسی با on و حرف بزرگ:",
    placeholderEn: "We have English class on Monday.",
    requiredCues: [],
    targetTense: "g7-3-3-english-class-day-sentence",
  },
  {
    id: "g7-3-3-ret-birthday-month",
    labelFa: "۲. پاسخ دربارهٔ ماه تولد با in و حرف بزرگ:",
    placeholderEn: "My birthday is in April.",
    requiredCues: [],
    targetTense: "g7-3-3-birthday-month-sentence",
  },
];

test("Step 1: TEXTBOOK_WHEN_EXAMPLES match grammar.ts lines 475-476 verbatim and lists cover all days/months", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-3-3");
  assert.ok(sourceLesson);
  const exBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(exBlock && exBlock.kind === "examples");
  assert.deepEqual(TEXTBOOK_WHEN_EXAMPLES, exBlock.items);
  assert.equal(ENGLISH_DAYS.length, 7);
  assert.equal(ENGLISH_AND_PERSIAN_MONTHS.length, 24);
});

test("Step 1: all 3 g7-3-3 error detectors accurately catch traps without false positives", () => {
  for (const bad of ["in Monday", "in Saturday", "at Friday", "on Bahman", "on April", "on Mehr"]) {
    assert.equal(detectInOnDayMonthSwapError(bad), true, `Should detect in/on swap in "${bad}"`);
  }
  for (const ok of ["on Monday", "on Saturday", "in Bahman", "in April", "in Azar"]) {
    assert.equal(detectInOnDayMonthSwapError(ok), false, `Should accept "${ok}"`);
  }

  for (const bad of ["on monday", "in april", "in bahman", "in mehr", "in may", "saturday is fun"]) {
    assert.equal(detectLowercaseDayOrMonthError(bad), true, `Should detect lowercase day/month in "${bad}"`);
  }
  for (const ok of ["on Monday", "in April", "in Bahman", "in May", "I may go to school on Monday."]) {
    assert.equal(detectLowercaseDayOrMonthError(ok), false, `Should not flag "${ok}"`);
  }

  for (const bad of ["two boy", "ten girl", "three book", "two student", "seven day", "one books", "one teachers"]) {
    assert.equal(detectSingularAfterPluralNumberError(bad), true, `Should detect number-noun error in "${bad}"`);
  }
  for (const ok of ["one book", "one student", "two boys", "ten girls", "three books", "seven days"]) {
    assert.equal(detectSingularAfterPluralNumberError(ok), false, `Should accept "${ok}"`);
  }
});

test("Step 1: 2-axis retrieval checker routes through grade-7 dispatcher and validates both modes", () => {
  const valid = checkRetrievalSubmission(
    {
      "g7-3-3-ret-class-day": "We have English class on Monday.",
      "g7-3-3-ret-birthday-month": "My birthday is in April.",
    },
    G7_3_3_FIELDS,
  );
  assert.equal(valid.length, 2);
  assert.equal(valid.every((r) => r.isReady && r.checks.length === 3), true);

  const validPersianMonth = checkRetrievalSubmission(
    {
      "g7-3-3-ret-class-day": "My English class is on Tuesday.",
      "g7-3-3-ret-birthday-month": "It's in Bahman.",
    },
    G7_3_3_FIELDS,
  );
  assert.equal(validPersianMonth.every((r) => r.isReady), true);

  const badSwap = checkRetrievalSubmission(
    {
      "g7-3-3-ret-class-day": "We have English class in Monday.",
      "g7-3-3-ret-birthday-month": "My birthday is on April.",
    },
    G7_3_3_FIELDS,
  );
  assert.equal(badSwap[0]!.isReady, false);
  assert.equal(badSwap[0]!.checks[0]!.passed, false);
  assert.equal(badSwap[1]!.isReady, false);
  assert.equal(badSwap[1]!.checks[0]!.passed, false);

  const badCase = checkRetrievalSubmission(
    {
      "g7-3-3-ret-class-day": "We have English class on monday.",
      "g7-3-3-ret-birthday-month": "It's in bahman.",
    },
    G7_3_3_FIELDS,
  );
  assert.equal(badCase[0]!.isReady, false);
  assert.equal(badCase[0]!.checks[1]!.passed, false);
  assert.equal(badCase[1]!.isReady, false);
  assert.equal(badCase[1]!.checks[1]!.passed, false);

  assert.equal(analyzeEnglishClassDaySentence("on Monday").hasCompleteClause, false);
  assert.equal(analyzeBirthdayMonthSentence("in April").hasCompleteClause, false);
});

test("Step 1: all g7-3-3 Step 1 files obey strict line caps, pure TS isolation, and zero raw backticks", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types-grade-7.ts", 20],
    ["src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts", 30],
    ["src/lib/grammar-practice/days-and-months.ts", 145],
    ["src/lib/grammar-practice/retrieval-days-and-months.ts", 155],
    ["src/lib/grammar-practice/retrieval-grade-7.ts", 35],
    ["src/lib/grammar-practice/retrieval-grade-7-part2.ts", 35],
    ["src/lib/grammar-practice/__tests__/days-and-months-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const checkerCode = fs.readFileSync(
    path.resolve(process.cwd(), "src/lib/grammar-practice/retrieval-days-and-months.ts"),
    "utf8",
  );
  for (const s of checkerCode.match(/"[^"]*"/g) ?? []) {
    assert.equal(s.includes("`"), false, `No raw backtick allowed in UI string: ${s}`);
  }
});
