import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { QUESTIONS_LESSON_2 } from "../../../data/grade-7/questions-lesson-2";
import {
  CROSS_LESSON_DEMONSTRATIVE_EXAMPLES,
  detectDemonstrativeDistanceMismatch,
  detectDemonstrativeNumberMismatch,
  detectThisTheseOrThatThoseConfusion,
  TEXTBOOK_DEMONSTRATIVE_ROWS,
} from "../demonstratives";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("demonstratives constants match the exact 4-row page 55 table and cross-lesson textbook examples", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-2-1");
  assert.ok(sourceLesson, "Expected g7-2-1 in src/data/grade-7/grammar.ts");

  const tableBlock = sourceLesson.blocks.find((b) => b.kind === "table");
  assert.ok(tableBlock && tableBlock.kind === "table" && tableBlock.rows);
  assert.equal(TEXTBOOK_DEMONSTRATIVE_ROWS.length, 4);
  assert.deepEqual(
    TEXTBOOK_DEMONSTRATIVE_ROWS.map((r) => [r.en, r.fa, r.distanceFa]),
    tableBlock.rows,
  );

  const g742 = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-4-2");
  const g742Serialized = JSON.stringify(g742);
  assert.ok(g742Serialized.includes(CROSS_LESSON_DEMONSTRATIVE_EXAMPLES[0]!));
  assert.ok(QUESTIONS_LESSON_2.some((q) => q.options.includes(CROSS_LESSON_DEMONSTRATIVE_EXAMPLES[1]!)));
});

test("demonstratives detects all 3 g7-2-1 error patterns accurately without false positives", () => {
  // 1. g7-2-1-number-mismatch
  for (const wrong of ["This are my friends.", "These book is red.", "That are my pens.", "Those is a tree.", "This am my sister."]) {
    assert.equal(detectDemonstrativeNumberMismatch(wrong), true, `Expected number mismatch for: ${wrong}`);
  }
  for (const ok of ["This is my sister.", "That is your father.", "These are my books here.", "Those boys are my classmates."]) {
    assert.equal(detectDemonstrativeNumberMismatch(ok), false, `Unexpected number mismatch for: ${ok}`);
  }

  // 2. g7-2-1-distance-mismatch
  for (const wrong of ["That is my pen here.", "Those are my books here.", "This is my teacher over there.", "These are my friends in that yard."]) {
    assert.equal(detectDemonstrativeDistanceMismatch(wrong), true, `Expected distance mismatch for: ${wrong}`);
  }
  for (const ok of [
    "This is my pen here.",
    "These are my books here.",
    "That is my teacher over there.",
    "Those are my friends in that yard.",
    "This is my pen here and that is a tree over there.",
  ]) {
    assert.equal(detectDemonstrativeDistanceMismatch(ok), false, `Unexpected distance mismatch for: ${ok}`);
  }

  // 3. g7-2-1-this-these-spelling
  for (const wrong of ["This are my pens here.", "These is my bag.", "That are my books.", "Those is my father."]) {
    assert.equal(detectThisTheseOrThatThoseConfusion(wrong), true, `Expected this/these or that/those confusion for: ${wrong}`);
  }
  for (const ok of ["These are my pens here.", "This is my bag.", "Those are my books.", "That is my father."]) {
    assert.equal(detectThisTheseOrThatThoseConfusion(ok), false, `Unexpected confusion for: ${ok}`);
  }
});

test("g7-2-1 2-axis retrieval routes through grade-7 part2 dispatcher, validates both modes, and emits zero backticks", () => {
  const fields: readonly RetrievalPromptField[] = [
    {
      id: "g7-2-1-ret-class",
      labelFa: "۱. چهار جمله برای ۴ شیء کلاسی تازه (نزدیک/دور × مفرد/جمع):",
      placeholderEn: "This is my pen here. That is a board over there. These are my books here. Those are desks over there.",
      requiredCues: [],
      targetTense: "g7-2-1-classroom-four-objects",
    },
    {
      id: "g7-2-1-ret-plural",
      labelFa: "۲. جملهٔ معرفی فرد یا تبدیل مفرد به جمع با قید فاصله:",
      placeholderEn: "These are my bags here.",
      requiredCues: [],
      targetTense: "g7-2-1-plural-transform-sentence",
    },
  ];

  const ok = checkRetrievalSubmission({
    "g7-2-1-ret-class": "This is my pen here. That is a board over there. These are my books here. Those are desks over there.",
    "g7-2-1-ret-plural": "These are my bags here.",
  }, fields);
  assert.equal(ok.every((r) => r.isReady), true);

  const okIntro = checkRetrievalSubmission({
    "g7-2-1-ret-class": "This book is blue. That ruler is long. These pencils are new. Those chairs are clean.",
    "g7-2-1-ret-plural": "That is our teacher over there.",
  }, fields);
  assert.equal(okIntro.every((r) => r.isReady), true);

  // Missing Those + number mismatch + distance mismatch + empty
  const bad1 = checkRetrievalSubmission({
    "g7-2-1-ret-class": "This is my pen here. That is a board over there. These are my books here.",
    "g7-2-1-ret-plural": "This are my books here.",
  }, fields);
  assert.equal(bad1[0]?.isReady, false);
  assert.equal(bad1[0]?.checks.find((c) => c.id === "g7-2-1-ret-plural-pair")?.passed, false);
  assert.equal(bad1[1]?.isReady, false);
  assert.equal(bad1[1]?.checks.find((c) => c.id === "g7-2-1-ret-dem-number")?.passed, false);

  const bad2 = checkRetrievalSubmission({
    "g7-2-1-ret-class": "   ",
    "g7-2-1-ret-plural": "That is my pen here.",
  }, fields);
  assert.equal(bad2[0]?.isReady, false);
  assert.equal(bad2[1]?.isReady, false);
  assert.equal(bad2[1]?.checks.find((c) => c.id === "g7-2-1-ret-distance")?.passed, false);

  for (const batch of [ok, okIntro, bad1, bad2]) {
    assert.equal(JSON.stringify(batch).includes("`"), false, "No raw backticks allowed in Persian retrieval copy");
  }
});

test("Step 1 g7-2-1 domain files and part2 barrels obey strict line caps and pure TypeScript isolation", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts", 30],
    ["src/lib/grammar-practice/retrieval-target-types-grade-7.ts", 20],
    ["src/lib/grammar-practice/demonstratives.ts", 145],
    ["src/lib/grammar-practice/retrieval-demonstratives.ts", 155],
    ["src/lib/grammar-practice/retrieval-grade-7-part2.ts", 35],
    ["src/lib/grammar-practice/retrieval-grade-7.ts", 35],
    ["src/lib/grammar-practice/__tests__/demonstratives-retrieval.test.ts", 165],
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
