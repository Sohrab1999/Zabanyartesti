import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";
import {
  detectBeAgreementError,
  detectItsMissingApostrophe,
  detectSingularAfterMany,
  detectSubjectPronounAfterVerbOrPrep,
  TEXTBOOK_PAGE48_EXAMPLES,
  TEXTBOOK_TO_BE_ROWS,
} from "../verb-to-be";

test("verb-to-be constants match the exact 8-row conjugation table and 4 examples of g7-1-2 in grammar.ts", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-1-2");
  assert.ok(sourceLesson, "Expected g7-1-2 in src/data/grade-7/grammar.ts");

  const tableBlock = sourceLesson.blocks.find((b) => b.kind === "table");
  assert.ok(tableBlock && tableBlock.kind === "table" && tableBlock.rows);
  assert.equal(TEXTBOOK_TO_BE_ROWS.length, 8);
  assert.deepEqual(
    TEXTBOOK_TO_BE_ROWS.map((r) => [r.fullEn, r.contractionEn, r.fa]),
    tableBlock.rows,
  );

  const examplesBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock && examplesBlock.kind === "examples" && examplesBlock.items);
  assert.deepEqual(
    TEXTBOOK_PAGE48_EXAMPLES,
    examplesBlock.items.map((item) => item.en),
  );
});

test("verb-to-be detects all 4 g7-1-2 error patterns accurately without false positives", () => {
  // 1. g7-1-2-be-agreement
  for (const wrong of ["I is a student.", "She are my teacher.", "They is here.", "You is my friend.", "My sister are kind."]) {
    assert.equal(detectBeAgreementError(wrong), true, `Expected agreement error for: ${wrong}`);
  }
  for (const ok of ["I am a student.", "She is my teacher.", "You are my friend.", "My sister is kind.", "We are in class."]) {
    assert.equal(detectBeAgreementError(ok), false, `Unexpected agreement error for: ${ok}`);
  }

  // 2. g7-1-2-its-vs-it-is (erratum guard line 204)
  for (const wrong of ["Its a pen.", "Its my book.", "Its very nice."]) {
    assert.equal(detectItsMissingApostrophe(wrong), true, `Expected Its error for: ${wrong}`);
  }
  for (const ok of ["It's a pen.", "It's my book.", "Its tail is long."]) {
    assert.equal(detectItsMissingApostrophe(ok), false, `Unexpected Its error for: ${ok}`);
  }

  // 3. g7-1-2-subject-pronoun-after-verb-prep
  for (const wrong of ["Tell I your name.", "Let's talk to he.", "Come with she."]) {
    assert.equal(detectSubjectPronounAfterVerbOrPrep(wrong), true, `Expected object-pronoun error for: ${wrong}`);
  }
  for (const ok of ["Tell me your name.", "Let's talk to him.", "Come with her."]) {
    assert.equal(detectSubjectPronounAfterVerbOrPrep(ok), false, `Unexpected object-pronoun error for: ${ok}`);
  }

  // 4. g7-1-2-singular-after-many
  for (const wrong of ["I have many friend.", "We have many good book."]) {
    assert.equal(detectSingularAfterMany(wrong), true, `Expected singular-after-many error for: ${wrong}`);
  }
  for (const ok of ["I have many friends.", "We have many good books.", "There are many people."]) {
    assert.equal(detectSingularAfterMany(ok), false, `Unexpected singular-after-many error for: ${ok}`);
  }
});

test("g7-1-2 2-axis retrieval routes through grade-7 dispatcher, validates both modes, and emits zero raw backticks", () => {
  const fields: readonly RetrievalPromptField[] = [
    {
      id: "g7-1-2-ret-intro",
      labelFa: "۱. معرفی ۳جمله‌ای تازه با فاعل‌های I، My sister و We:",
      placeholderEn: "I am Ali. My sister is Sara. We are students.",
      requiredCues: [],
      targetTense: "g7-1-2-three-sentence-intro",
    },
    {
      id: "g7-1-2-ret-pos",
      labelFa: "۲. جمله با مخفف دقیق to be + قاعدهٔ صفحه ۴۸:",
      placeholderEn: "It's my class. I have many friends here.",
      requiredCues: [],
      targetTense: "g7-1-2-contraction-and-position",
    },
  ];

  // Valid full & contracted forms
  const okFull = checkRetrievalSubmission({
    "g7-1-2-ret-intro": "I am Reza. My sister is a nurse. We are happy.",
    "g7-1-2-ret-pos": "It's my school and we have many books.",
  }, fields);
  assert.equal(okFull.every((r) => r.isReady), true);

  const okContracted = checkRetrievalSubmission({
    "g7-1-2-ret-intro": "I'm Mina. My sister's kind. We're classmates.",
    "g7-1-2-ret-pos": "They're my classmates. Tell me your name.",
  }, fields);
  assert.equal(okContracted.every((r) => r.isReady), true);

  // Error traps: lowercase i, agreement error, Its without apostrophe, many + singular, talk to he, empty
  const bad1 = checkRetrievalSubmission({
    "g7-1-2-ret-intro": "i am Ali. My sister are a student. We is happy.",
    "g7-1-2-ret-pos": "Its a pen and I have many friend.",
  }, fields);
  assert.equal(bad1[0]?.isReady, false);
  assert.equal(bad1[1]?.isReady, false);
  assert.equal(bad1[1]?.checks.find((c) => c.id === "g7-1-2-ret-contraction")?.passed, false);
  assert.equal(bad1[1]?.checks.find((c) => c.id === "g7-1-2-ret-position")?.passed, false);

  const bad2 = checkRetrievalSubmission({
    "g7-1-2-ret-intro": "   ",
    "g7-1-2-ret-pos": "She's here. Let's talk to he.",
  }, fields);
  assert.equal(bad2[0]?.isReady, false);
  assert.equal(bad2[1]?.isReady, false);
  assert.equal(bad2[1]?.checks.find((c) => c.id === "g7-1-2-ret-position")?.passed, false);

  for (const batch of [okFull, okContracted, bad1, bad2]) {
    assert.equal(JSON.stringify(batch).includes("`"), false, "No raw backticks allowed in Persian retrieval copy");
  }
});

test("Step 1 g7-1-2 domain files obey strict line caps and pure TypeScript isolation", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types-grade-7.ts", 22],
    ["src/lib/grammar-practice/verb-to-be.ts", 145],
    ["src/lib/grammar-practice/retrieval-verb-to-be.ts", 155],
    ["src/lib/grammar-practice/retrieval-grade-7.ts", 35],
    ["src/lib/grammar-practice/__tests__/verb-to-be-retrieval.test.ts", 165],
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
