import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  TEXTBOOK_G7_4_2_EXAMPLES,
  TEXTBOOK_G7_4_2_POSSESSIVE_ROWS,
  detectContractedPositiveShortAnswerError,
  detectNoInversionQuestionError,
  detectNounInShortAnswerError,
  detectPossessiveReversedError,
} from "../to-be-questions-short-answers";
import type { RetrievalPromptField } from "../types";

const RETRIEVAL_FIELDS: readonly RetrievalPromptField[] = [
  {
    id: "g7-4-2-ret-question",
    labelFa: "سؤالی کردن یک جملهٔ تازه با to be",
    placeholderEn: "Is this Ali's brother?",
    requiredCues: [],
    targetTense: "g7-4-2-to-be-question-transform",
  },
  {
    id: "g7-4-2-ret-short-answer",
    labelFa: "نوشتن پاسخ کوتاه مثبت بدون مخفف",
    placeholderEn: "Yes, he is.",
    requiredCues: [],
    targetTense: "g7-4-2-positive-short-answer",
  },
];

test("TEXTBOOK_G7_4_2_EXAMPLES and possessive rows match src/data/grade-7/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((item) => item.id === "g7-4-2");
  assert.ok(lesson, "Expected g7-4-2 in src/data/grade-7/grammar.ts");
  const exBlock = lesson.blocks.find((b) => b.kind === "examples");
  assert.ok(exBlock && exBlock.kind === "examples");
  assert.deepEqual(
    TEXTBOOK_G7_4_2_EXAMPLES,
    exBlock.items.map((item) => ({ en: item.en, fa: item.fa })),
  );
  const tblBlock = lesson.blocks.find((b) => b.kind === "table");
  assert.ok(tblBlock && tblBlock.kind === "table");
  assert.deepEqual(TEXTBOOK_G7_4_2_POSSESSIVE_ROWS, tblBlock.rows);
});

test("all 4 g7-4-2 error detectors identify target mistakes with zero false positives", () => {
  assert.equal(detectNoInversionQuestionError("That is your father?"), true);
  assert.equal(detectNoInversionQuestionError("This is Ali's brother?"), true);
  assert.equal(detectNoInversionQuestionError("Is that your father?"), false);
  assert.equal(detectNoInversionQuestionError("Is this Ali's brother?"), false);

  assert.equal(detectContractedPositiveShortAnswerError("Yes, she's."), true);
  assert.equal(detectContractedPositiveShortAnswerError("Yes, I'm."), true);
  assert.equal(detectContractedPositiveShortAnswerError("Yes, he’s."), true);
  assert.equal(detectContractedPositiveShortAnswerError("he's"), true);
  assert.equal(detectContractedPositiveShortAnswerError("Yes, she is."), false);
  assert.equal(detectContractedPositiveShortAnswerError("No, she isn't."), false);

  assert.equal(detectNounInShortAnswerError("Yes, my mother is."), true);
  assert.equal(detectNounInShortAnswerError("Yes, your father is."), true);
  assert.equal(detectNounInShortAnswerError("Yes, Ali is."), true);
  assert.equal(detectNounInShortAnswerError("Yes, Ali's brother is."), true);
  assert.equal(detectNounInShortAnswerError("Yes, she is."), false);
  assert.equal(detectNounInShortAnswerError("Yes, I am."), false);

  assert.equal(detectPossessiveReversedError("book's Ali"), true);
  assert.equal(detectPossessiveReversedError("Is this brother's Ali?"), true);
  assert.equal(detectPossessiveReversedError("dog's Sara"), true);
  assert.equal(detectPossessiveReversedError("Ali's book"), false);
  assert.equal(detectPossessiveReversedError("Is this Ali's brother?"), false);
});

test("g7-4-2 2-part retrieval checker routes via grade-7 dispatcher and validates both axes", () => {
  const passRes = checkRetrievalSubmission(
    {
      "g7-4-2-ret-question": "Is this Ali's brother?",
      "g7-4-2-ret-short-answer": "Yes, he is.",
    },
    RETRIEVAL_FIELDS,
  );
  assert.equal(passRes.length, 2);
  assert.equal(passRes[0]?.isReady, true);
  assert.equal(passRes[1]?.isReady, true);
  assert.equal(passRes.every((item) => item.checks.every((c) => c.passed)), true);

  const passTypoApostrophe = checkRetrievalSubmission(
    {
      "g7-4-2-ret-question": "Is that Sara’s dog?",
      "g7-4-2-ret-short-answer": "Yes, I am.",
    },
    RETRIEVAL_FIELDS,
  );
  assert.equal(passTypoApostrophe.every((item) => item.isReady), true);

  const badRes = checkRetrievalSubmission(
    {
      "g7-4-2-ret-question": "This is Ali's brother?",
      "g7-4-2-ret-short-answer": "Yes, he's.",
    },
    RETRIEVAL_FIELDS,
  );
  assert.equal(badRes[0]?.isReady, false);
  assert.equal(badRes[1]?.isReady, false);

  const badNounAndReversed = checkRetrievalSubmission(
    {
      "g7-4-2-ret-question": "Is this brother's Ali?",
      "g7-4-2-ret-short-answer": "Yes, my mother is.",
    },
    RETRIEVAL_FIELDS,
  );
  assert.equal(badNounAndReversed[0]?.isReady, false);
  assert.equal(badNounAndReversed[1]?.isReady, false);

  const emptyRes = checkRetrievalSubmission(
    { "g7-4-2-ret-question": "", "g7-4-2-ret-short-answer": "   " },
    RETRIEVAL_FIELDS,
  );
  assert.equal(emptyRes.every((item) => !item.isReady), true);

  const allText = [...passRes, ...badRes, ...badNounAndReversed, ...emptyRes]
    .flatMap((r) => [r.disclaimerFa, ...r.checks.flatMap((c) => [c.labelFa, c.feedbackFa])])
    .join("\n");
  assert.equal(allText.includes("`"), false, "No raw backticks allowed in Persian retrieval feedback");
});

test("Step 1 g7-4-2 files obey line caps, pure TS isolation, and locked barrel sizes", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types-grade-7.ts", 20],
    ["src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts", 30],
    ["src/lib/grammar-practice/to-be-questions-short-answers.ts", 145],
    ["src/lib/grammar-practice/retrieval-to-be-questions-short-answers.ts", 155],
    ["src/lib/grammar-practice/retrieval-grade-7.ts", 35],
    ["src/lib/grammar-practice/retrieval-grade-7-part2.ts", 35],
    ["src/lib/grammar-practice/__tests__/to-be-questions-short-answers-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) {
      assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(content), false, `${rel} must be pure TS`);
    }
  }
});
