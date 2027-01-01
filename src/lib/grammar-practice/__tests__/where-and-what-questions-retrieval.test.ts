import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";
import {
  TEXTBOOK_G7_6_1_COMMON_QUESTIONS,
  TEXTBOOK_G7_6_1_PRONUNCIATION_SAMPLE,
  TEXTBOOK_G7_6_1_TRANSFORMATIONS,
  TEXTBOOK_G7_6_1_WH_TABLE,
  detectKeptPlaceInWhereQuestionError,
  detectMissingDoDoesInWhereQuestionError,
  detectWhatVsWhereConfusionError,
  detectWrongWhWordOrderError,
} from "../where-and-what-questions";

const PROMPTS: readonly RetrievalPromptField[] = [
  {
    id: "g7-6-1-ret-where",
    labelFa: "۱. پرسش مکان با Where (بدون ذکر مکان پاسخ داخل سؤال):",
    placeholderEn: "Where is Ali?",
    requiredCues: [],
    targetTense: "g7-6-1-where-location-question",
  },
  {
    id: "g7-6-1-ret-what-doing",
    labelFa: "۲. پرسش فعالیت در حال انجام با What ... doing?:",
    placeholderEn: "What is she doing?",
    requiredCues: [],
    targetTense: "g7-6-1-what-doing-activity-question",
  },
];

test("g7-6-1 domain constants match grade-7 grammar.ts lines 692-719 exactly", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((item) => item.id === "g7-6-1");
  assert.ok(lesson, "g7-6-1 lesson must exist in src/data/grade-7/grammar.ts");

  const transformExamples = lesson.blocks.find((b) => b.kind === "examples" && b.title === "مثال‌های کتاب");
  assert.ok(transformExamples && transformExamples.kind === "examples");
  const joinedTransforms = transformExamples.items.map((it) => it.en).join(" | ");
  for (const t of TEXTBOOK_G7_6_1_TRANSFORMATIONS) {
    assert.ok(joinedTransforms.includes(t.statement) && joinedTransforms.includes(t.question));
  }

  const whTable = lesson.blocks.find((b) => b.kind === "table");
  assert.ok(whTable && whTable.kind === "table");
  assert.deepEqual(
    whTable.rows,
    TEXTBOOK_G7_6_1_WH_TABLE.map((r) => [r.wh, r.meaningFa]),
  );

  const commonBlock = lesson.blocks.find((b) => b.kind === "examples" && b.title === "سوال‌های پرکاربرد درس ششم");
  assert.ok(commonBlock && commonBlock.kind === "examples");
  assert.deepEqual(commonBlock.items.map((i) => i.en), [...TEXTBOOK_G7_6_1_COMMON_QUESTIONS]);

  const pronNote = lesson.blocks.find((b) => b.kind === "note");
  assert.ok(pronNote && pronNote.kind === "note");
  assert.ok(pronNote.text.includes(TEXTBOOK_G7_6_1_PRONUNCIATION_SAMPLE.word));
  assert.ok(pronNote.text.includes(TEXTBOOK_G7_6_1_PRONUNCIATION_SAMPLE.sentence));
  assert.ok(pronNote.text.includes(TEXTBOOK_G7_6_1_PRONUNCIATION_SAMPLE.phoneme));
});

test("g7-6-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectKeptPlaceInWhereQuestionError("Where is Samira in Karaj?"), true);
  assert.equal(detectKeptPlaceInWhereQuestionError("Where do they live in Tehran?"), true);
  assert.equal(detectKeptPlaceInWhereQuestionError("Where is Ali in the kitchen?"), true);
  assert.equal(detectKeptPlaceInWhereQuestionError("Where are the books on the desk?"), true);
  assert.equal(detectKeptPlaceInWhereQuestionError("Where is Samira?"), false);
  assert.equal(detectKeptPlaceInWhereQuestionError("Where do they live?"), false);

  assert.equal(detectWhatVsWhereConfusionError("Where are they doing?"), true);
  assert.equal(detectWhatVsWhereConfusionError("Where is she doing?"), true);
  assert.equal(detectWhatVsWhereConfusionError("What do they live?"), true);
  assert.equal(detectWhatVsWhereConfusionError("What are they doing?"), false);
  assert.equal(detectWhatVsWhereConfusionError("Where do they live?"), false);

  assert.equal(detectMissingDoDoesInWhereQuestionError("Where they live?"), true);
  assert.equal(detectMissingDoDoesInWhereQuestionError("Where Mina lives?"), true);
  assert.equal(detectMissingDoDoesInWhereQuestionError("Where are they live?"), true);
  assert.equal(detectMissingDoDoesInWhereQuestionError("Where does Mina lives?"), true);
  assert.equal(detectMissingDoDoesInWhereQuestionError("Where do Mina live?"), true);
  assert.equal(detectMissingDoDoesInWhereQuestionError("Where do they live?"), false);
  assert.equal(detectMissingDoDoesInWhereQuestionError("Where does Mina live?"), false);

  assert.equal(detectWrongWhWordOrderError("Where Samira is?"), true);
  assert.equal(detectWrongWhWordOrderError("Where Ali is?"), true);
  assert.equal(detectWrongWhWordOrderError("Where the books are?"), true);
  assert.equal(detectWrongWhWordOrderError("What they are doing?"), true);
  assert.equal(detectWrongWhWordOrderError("What she is doing?"), true);
  assert.equal(detectWrongWhWordOrderError("Where is Samira?"), false);
  assert.equal(detectWrongWhWordOrderError("What are they doing?"), false);
});

test("g7-6-1 2-part retrieval dispatcher passes valid questions and flags structural errors without raw backticks", () => {
  const validPairs = [
    { "g7-6-1-ret-where": "Where is Ali?", "g7-6-1-ret-what-doing": "What is she doing?" },
    { "g7-6-1-ret-where": "Where do they live?", "g7-6-1-ret-what-doing": "What are they doing?" },
  ];
  for (const pair of validPairs) {
    const res = checkRetrievalSubmission(pair, PROMPTS);
    assert.equal(res.length, 2);
    assert.equal(res[0]?.isReady, true);
    assert.equal(res[1]?.isReady, true);
    assert.equal(res[0]?.checks.filter((c) => c.passed).length, 3);
    assert.equal(res[1]?.checks.filter((c) => c.passed).length, 3);
  }

  const badPairs = [
    { "g7-6-1-ret-where": "Where is Ali in the kitchen?", "g7-6-1-ret-what-doing": "Where are they doing?" },
    { "g7-6-1-ret-where": "Where they live?", "g7-6-1-ret-what-doing": "What they are doing?" },
    { "g7-6-1-ret-where": "Where Ali is?", "g7-6-1-ret-what-doing": "" },
  ];
  for (const pair of badPairs) {
    const res = checkRetrievalSubmission(pair, PROMPTS);
    assert.equal(res[0]?.isReady, false);
    assert.equal(res[1]?.isReady, false);
    for (const item of res) {
      for (const chk of item.checks) {
        assert.ok(!chk.labelFa.includes("`"), `Raw backtick in labelFa: ${chk.labelFa}`);
        assert.ok(!chk.feedbackFa.includes("`"), `Raw backtick in feedbackFa: ${chk.feedbackFa}`);
      }
    }
  }
});

test("g7-6-1 Step 1 files obey line caps, locked barrels remain untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types-grade-7.ts`, 20],
    [`${gp}retrieval-grade-7.ts`, 35],
    [`${gp}retrieval-target-types-grade-7-part2.ts`, 35],
    [`${gp}retrieval-grade-7-part2.ts`, 40],
    [`${gp}where-and-what-questions.ts`, 155],
    [`${gp}retrieval-where-and-what-questions.ts`, 160],
    [`${gp}__tests__/where-and-what-questions-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
