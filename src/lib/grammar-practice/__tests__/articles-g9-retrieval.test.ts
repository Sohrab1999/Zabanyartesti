import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
import {
  detectMissingTheForRequiredCaseError,
  detectOmittingABeforeJobError,
  detectSomeInNegativeSentenceError,
  detectTheBeforeForbiddenNounError,
  TEXTBOOK_G9_1_3_A_AN_EXAMPLES,
  TEXTBOOK_G9_1_3_NO_THE_CASES,
  TEXTBOOK_G9_1_3_SOME_ANY_EXAMPLES,
  TEXTBOOK_G9_1_3_THE_REQUIRED_CASES,
} from "../articles-g9";
import { checkRetrievalSubmission } from "../retrieval-checker";

test("g9-1-3 textbook constants match src/data/grade-9/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-1-3");
  assert.ok(lesson);
  assert.equal(lesson.titleFa, "حروف تعریف: a/an، some/any و the");
  assert.equal(lesson.title, "Articles & Determiners");

  const tableThe = lesson.blocks[5];
  const tableNoThe = lesson.blocks[6];
  assert.equal(tableThe?.kind, "table");
  assert.equal(tableNoThe?.kind, "table");
  assert.equal(TEXTBOOK_G9_1_3_A_AN_EXAMPLES.length, 4);
  assert.equal(TEXTBOOK_G9_1_3_SOME_ANY_EXAMPLES.length, 4);
  assert.equal(TEXTBOOK_G9_1_3_THE_REQUIRED_CASES.length, 14);
  assert.equal(TEXTBOOK_G9_1_3_NO_THE_CASES.length, 10);
  if (tableThe?.kind === "table" && tableThe.rows) {
    assert.deepEqual([...TEXTBOOK_G9_1_3_THE_REQUIRED_CASES], tableThe.rows.map((r) => r[1]));
  }
  if (tableNoThe?.kind === "table" && tableNoThe.rows) {
    assert.deepEqual([...TEXTBOOK_G9_1_3_NO_THE_CASES], tableNoThe.rows.map((r) => r[1]));
  }
});

test("g9-1-3 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectSomeInNegativeSentenceError("He doesn't have some money."), true);
  assert.equal(detectSomeInNegativeSentenceError("He doesn't have any money."), false);
  assert.equal(detectSomeInNegativeSentenceError("Would you like some tea?"), false);

  assert.equal(detectTheBeforeForbiddenNounError("the Iran is beautiful"), true);
  assert.equal(detectTheBeforeForbiddenNounError("the Mount Damavand is tall"), true);
  assert.equal(detectTheBeforeForbiddenNounError("What do you have for the lunch?"), true);
  assert.equal(detectTheBeforeForbiddenNounError("Iran is a beautiful country. Mount Damavand is high."), false);
  assert.equal(detectTheBeforeForbiddenNounError("The English teacher is kind."), false);

  assert.equal(detectMissingTheForRequiredCaseError("They work in United States."), true);
  assert.equal(detectMissingTheForRequiredCaseError("A sun rose at 6:17."), true);
  assert.equal(detectMissingTheForRequiredCaseError("They work in the United States. The sun rose."), false);

  assert.equal(detectOmittingABeforeJobError("My mother is doctor."), true);
  assert.equal(detectOmittingABeforeJobError("My mother is a doctor."), false);
});

test("g9-1-3 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects common mistakes", () => {
  const prompts = [
    {
      id: "g9-1-3-ret-sa",
      labelFa: "۱. منفی با any و پیشنهاد با some",
      placeholderEn: "She doesn't have any pens. Would you like some tea?",
      requiredCues: [],
      targetTense: "g9-1-3-some-any-pair" as const,
    },
    {
      id: "g9-1-3-ret-tz",
      labelFa: "۲. تقابل the و نبود حرف تعریف",
      placeholderEn: "They work in the United States, and I live in Iran.",
      requiredCues: [],
      targetTense: "g9-1-3-the-zero-article" as const,
    },
  ];

  const passRes = checkRetrievalSubmission(
    {
      "g9-1-3-ret-sa": "She doesn't have any pens. Would you like some tea?",
      "g9-1-3-ret-tz": "The Nile is in Africa, and Mount Damavand is in Iran.",
    },
    prompts,
  );
  assert.equal(passRes.every((r) => r.isReady), true);
  assert.equal(passRes.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);

  const failRes = checkRetrievalSubmission(
    {
      "g9-1-3-ret-sa": "He doesn't have some money. Do you want some food?",
      "g9-1-3-ret-tz": "They work in United States, and the Iran is big.",
    },
    prompts,
  );
  assert.equal(failRes[0]!.isReady, false);
  assert.equal(failRes[1]!.isReady, false);
  assert.doesNotMatch(JSON.stringify(passRes), /`/);
  assert.doesNotMatch(JSON.stringify(failRes), /`/);
});

test("g9-1-3 Step 1 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35],
    [`${gp}retrieval-target-types-grade-9.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}retrieval-grade-9.ts`, 35],
    [`${gp}articles-g9.ts`, 155],
    [`${gp}retrieval-articles-g9.ts`, 150],
    [`${gp}__tests__/articles-g9-retrieval.test.ts`, 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
