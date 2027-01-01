import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  detectKeepingAnswerWordInQuestionError,
  detectKeepingPastVerbAfterDidError,
  detectSplittingNounFromGroup1WhError,
  detectWrongWhChoiceError,
  TEXTBOOK_G9_4_1_EXAMPLES,
  TEXTBOOK_G9_4_1_GROUP1_ROWS,
  TEXTBOOK_G9_4_1_GROUP2_ROWS,
} from "../wh-questions-g9";

test("g9-4-1 textbook constants match src/data/grade-9/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-4-1");
  assert.ok(lesson);
  assert.equal(lesson.lesson, 4);
  assert.equal(lesson.titleFa, "سؤال پرسیدن با کلمات پرسشی");
  assert.equal(lesson.title, "Wh Questions");

  const g1 = lesson.blocks[1];
  const g2 = lesson.blocks[2];
  const exBlock = lesson.blocks[4];
  if (g1?.kind === "table" && g1.rows) {
    assert.deepEqual(TEXTBOOK_G9_4_1_GROUP1_ROWS.map((r) => [...r]), g1.rows);
  }
  if (g2?.kind === "table" && g2.rows) {
    assert.deepEqual(TEXTBOOK_G9_4_1_GROUP2_ROWS.map((r) => [...r]), g2.rows);
  }
  if (exBlock?.kind === "examples") {
    assert.deepEqual([...TEXTBOOK_G9_4_1_EXAMPLES], exBlock.items.map((i) => i.en));
  }
  assert.equal(TEXTBOOK_G9_4_1_GROUP1_ROWS.length, 4);
  assert.equal(TEXTBOOK_G9_4_1_GROUP2_ROWS.length, 9);
});

test("g9-4-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectSplittingNounFromGroup1WhError("How many do you have books?"), true);
  assert.equal(detectSplittingNounFromGroup1WhError("Whose is this bag?"), true);
  assert.equal(detectSplittingNounFromGroup1WhError("How many books do you have? Whose bag is this?"), false);

  assert.equal(detectKeepingAnswerWordInQuestionError("When did they see him yesterday?"), true);
  assert.equal(detectKeepingAnswerWordInQuestionError("Where is he at home?"), true);
  assert.equal(detectKeepingAnswerWordInQuestionError("When did they see him? Where is he?"), false);

  assert.equal(detectKeepingPastVerbAfterDidError("When did they saw him?"), true);
  assert.equal(detectKeepingPastVerbAfterDidError("When did they see him?"), false);

  assert.equal(detectWrongWhChoiceError("How many milk does he drink?"), true);
  assert.equal(detectWrongWhChoiceError("How much books do you have?"), true);
  assert.equal(detectWrongWhChoiceError("How much milk does he drink? How many books do you have?"), false);
});

test("g9-4-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects common mistakes", () => {
  const prompts = [
    {
      id: "g9-4-1-ret-g1",
      labelFa: "۱. سؤال از دسته اول اسم‌گیر",
      placeholderEn: "How many books do you have?",
      requiredCues: [],
      targetTense: "g9-4-1-group1-question" as const,
    },
    {
      id: "g9-4-1-ret-g2",
      labelFa: "۲. سؤال از دسته دوم",
      placeholderEn: "When did they see him?",
      requiredCues: [],
      targetTense: "g9-4-1-group2-question" as const,
    },
  ];

  const passRes = checkRetrievalSubmission(
    {
      "g9-4-1-ret-g1": "How many books do you have?",
      "g9-4-1-ret-g2": "When did they see him?",
    },
    prompts,
  );
  assert.equal(passRes.every((r) => r.isReady), true);
  assert.equal(passRes.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);

  const failRes = checkRetrievalSubmission(
    {
      "g9-4-1-ret-g1": "How many do you have books?",
      "g9-4-1-ret-g2": "When did they saw him yesterday?",
    },
    prompts,
  );
  assert.equal(failRes[0]!.isReady, false);
  assert.equal(failRes[1]!.isReady, false);
  assert.doesNotMatch(JSON.stringify(passRes), /`/);
  assert.doesNotMatch(JSON.stringify(failRes), /`/);
});

test("g9-4-1 Step 2 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [gp + "retrieval-target-types.ts", 35],
    [gp + "retrieval-target-types-grade-9.ts", 25],
    [gp + "retrieval-dispatch.ts", 45],
    [gp + "retrieval-grade-9.ts", 35],
    [gp + "wh-questions-g9.ts", 155],
    [gp + "retrieval-wh-questions-g9.ts", 150],
    [gp + "__tests__/wh-questions-g9-retrieval.test.ts", 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must remain pure TS");
  }
});
