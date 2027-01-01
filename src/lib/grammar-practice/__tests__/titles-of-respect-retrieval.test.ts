import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  CROSS_LESSON_TITLE_EXAMPLES,
  detectMrMrsGenderMismatch,
  detectTitleAfterName,
  detectWomenTitleMismatch,
  TEXTBOOK_TITLE_ROWS,
} from "../titles-of-respect";
import type { RetrievalPromptField } from "../types";

test("titles-of-respect constants match the exact 4-row page 50 table and 2 cross-lesson examples in grammar.ts", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-1-3");
  assert.ok(sourceLesson, "Expected g7-1-3 in src/data/grade-7/grammar.ts");

  const tableBlock = sourceLesson.blocks.find((b) => b.kind === "table");
  assert.ok(tableBlock && tableBlock.kind === "table" && tableBlock.rows);
  assert.equal(TEXTBOOK_TITLE_ROWS.length, 4);
  assert.deepEqual(
    TEXTBOOK_TITLE_ROWS.map((r) => [r.title, r.usageFa]),
    tableBlock.rows,
  );

  const crossLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-2-3");
  assert.ok(crossLesson, "Expected g7-2-3 in src/data/grade-7/grammar.ts");
  const examplesBlock = crossLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock && examplesBlock.kind === "examples" && examplesBlock.items);
  assert.deepEqual(
    CROSS_LESSON_TITLE_EXAMPLES,
    examplesBlock.items.map((item) => item.en),
  );
});

test("titles-of-respect detects all 3 g7-1-3 error patterns accurately without false positives", () => {
  // 1. g7-1-3-mr-mrs-confusion
  for (const wrong of ["He is Mrs. Karimi.", "She is Mr. Kamali.", "He is my teacher Ms. Alavi.", "My father is Mrs. Ahmadi."]) {
    assert.equal(detectMrMrsGenderMismatch(wrong), true, `Expected gender mismatch for: ${wrong}`);
  }
  for (const ok of ["He is Mr. Kamali.", "She is Mrs. Kamali.", "He is Mr. Ali. She is Mrs. Sara.", "Ms. Naderi is our teacher."]) {
    assert.equal(detectMrMrsGenderMismatch(ok), false, `Unexpected gender mismatch for: ${ok}`);
  }

  // 2. g7-1-3-miss-mrs-ms-confusion
  for (const wrong of [
    "Miss Karimi is married.",
    "Mrs. Rezaei is a single teacher.",
    "We do not know if Mrs. Naderi is married.",
  ]) {
    assert.equal(detectWomenTitleMismatch(wrong), true, `Expected women-title mismatch for: ${wrong}`);
  }
  for (const ok of [
    "Mrs. Karimi is married.",
    "Miss Rezaei is a single teacher.",
    "We do not know if Ms. Naderi is married.",
    "Ms. Mohammadi is our new principal.",
  ]) {
    assert.equal(detectWomenTitleMismatch(ok), false, `Unexpected women-title mismatch for: ${ok}`);
  }

  // 3. g7-1-3-title-after-name
  for (const wrong of ["Karimi Mr.", "This is Ahmadi Mr.", "Kamali Mrs. is my teacher.", "Alavi Ms. works here.", "Rezaei Miss."]) {
    assert.equal(detectTitleAfterName(wrong), true, `Expected title-after-name error for: ${wrong}`);
  }
  for (const ok of [
    "He is my teacher Mr. Kamali.",
    "She is my teacher Mrs. Kamali.",
    "Nice to meet you, Mr. Karimi.",
    "This is Mr. Ahmadi and that is Mrs. Karimi.",
    "Dear Ms. Naderi, welcome.",
  ]) {
    assert.equal(detectTitleAfterName(ok), false, `Unexpected title-after-name error for: ${ok}`);
  }
});

test("g7-1-3 2-axis retrieval routes through grade-7 dispatcher, accepts dotted/undotted titles, catches errors, and emits zero backticks", () => {
  const fields: readonly RetrievalPromptField[] = [
    {
      id: "g7-1-3-ret-cards",
      labelFa: "۱. سه کارت معرفی تازه (پزشک آقا با Mr.، خانم متأهل با Mrs. و معلم خانم جدید با Ms.):",
      placeholderEn: "This is Mr. Ahmadi. Mrs. Karimi is married. Ms. Naderi is our new teacher.",
      requiredCues: [],
      targetTense: "g7-1-3-three-intro-cards",
    },
    {
      id: "g7-1-3-ret-pos",
      labelFa: "۲. جملهٔ معرفی با قرار دادن لقب پیش از نام خانوادگی:",
      placeholderEn: "She is my teacher Ms. Kamali.",
      requiredCues: [],
      targetTense: "g7-1-3-title-position-sentence",
    },
  ];

  // Valid dotted & undotted forms
  const okDotted = checkRetrievalSubmission({
    "g7-1-3-ret-cards": "This is Mr. Ahmadi, a doctor. Mrs. Karimi is married. Ms. Naderi is our new teacher.",
    "g7-1-3-ret-pos": "He is my teacher Mr. Kamali.",
  }, fields);
  assert.equal(okDotted.every((r) => r.isReady), true);

  const okUndotted = checkRetrievalSubmission({
    "g7-1-3-ret-cards": "Mr Rezaei is a doctor. Mrs Alavi is married. Ms Mohammadi is a new teacher.",
    "g7-1-3-ret-pos": "She is Miss Rezaei, our English teacher.",
  }, fields);
  assert.equal(okUndotted.every((r) => r.isReady), true);

  // Error traps: missing Ms., Karimi Mr., He is Mrs., empty
  const bad1 = checkRetrievalSubmission({
    "g7-1-3-ret-cards": "This is Mr. Ahmadi. Mrs. Karimi is married. Miss Naderi is our new teacher.",
    "g7-1-3-ret-pos": "This is Karimi Mr.",
  }, fields);
  assert.equal(bad1[0]?.isReady, false);
  assert.equal(bad1[0]?.checks.find((c) => c.id === "g7-1-3-ret-ms")?.passed, false);
  assert.equal(bad1[1]?.isReady, false);
  assert.equal(bad1[1]?.checks.find((c) => c.id === "g7-1-3-ret-title-pos")?.passed, false);

  const bad2 = checkRetrievalSubmission({
    "g7-1-3-ret-cards": "   ",
    "g7-1-3-ret-pos": "He is my teacher Mrs. Kamali.",
  }, fields);
  assert.equal(bad2[0]?.isReady, false);
  assert.equal(bad2[1]?.isReady, false);
  assert.equal(bad2[1]?.checks.find((c) => c.id === "g7-1-3-ret-gender")?.passed, false);

  for (const batch of [okDotted, okUndotted, bad1, bad2]) {
    assert.equal(JSON.stringify(batch).includes("`"), false, "No raw backticks allowed in Persian retrieval copy");
  }
});

test("Step 1 g7-1-3 domain files obey strict line caps and pure TypeScript isolation", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types-grade-7.ts", 22],
    ["src/lib/grammar-practice/titles-of-respect.ts", 145],
    ["src/lib/grammar-practice/retrieval-titles-of-respect.ts", 155],
    ["src/lib/grammar-practice/retrieval-grade-7.ts", 35],
    ["src/lib/grammar-practice/__tests__/titles-of-respect-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) {
      assert.doesNotMatch(content, /from\s+["']react["']|\bwindow\.|\bdocument\./, `${rel} must remain pure TS`);
    }
  }
});
