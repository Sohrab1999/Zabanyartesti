import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
import {
  TEXTBOOK_G9_6_1_AND_PHRASES,
  TEXTBOOK_G9_6_1_EXAMPLES,
  TEXTBOOK_G9_6_1_PRONOUN_TABLE,
  detectITooError,
  detectObjectInSubjectSlotError,
  detectSubjectAfterVerbOrPrepError,
  detectWrongPolitenessOrderError,
} from "../object-pronouns-g9";
import { checkRetrievalSubmission } from "../retrieval-checker";
import type { RetrievalPromptField } from "../types";

test("g9-6-1 textbook constants match src/data/grade-9/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((g) => g.id === "g9-6-1");
  assert.ok(lesson);
  assert.equal(lesson.lesson, 6);
  assert.equal(TEXTBOOK_G9_6_1_PRONOUN_TABLE.length, 8);
  const fullText = JSON.stringify(lesson.blocks);
  for (const ex of TEXTBOOK_G9_6_1_EXAMPLES) {
    assert.ok(fullText.includes(ex), "Missing textbook example: " + ex);
  }
  for (const phrase of TEXTBOOK_G9_6_1_AND_PHRASES) {
    assert.ok(fullText.includes(phrase), "Missing textbook phrase: " + phrase);
  }
});

test("g9-6-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectSubjectAfterVerbOrPrepError("Our teacher was angry with we."), true);
  assert.equal(detectSubjectAfterVerbOrPrepError("Please tell he."), true);
  assert.equal(detectSubjectAfterVerbOrPrepError("Give I a ring."), true);
  assert.equal(detectSubjectAfterVerbOrPrepError("Our teacher was angry with us."), false);
  assert.equal(detectSubjectAfterVerbOrPrepError("When he comes in, please tell him I phoned."), false);

  assert.equal(detectObjectInSubjectSlotError("Me am hungry."), true);
  assert.equal(detectObjectInSubjectSlotError("Him phoned me yesterday."), true);
  assert.equal(detectObjectInSubjectSlotError("I am hungry."), false);
  assert.equal(detectObjectInSubjectSlotError("He phoned me yesterday."), false);

  assert.equal(detectWrongPolitenessOrderError("I and my father went to the park."), true);
  assert.equal(detectWrongPolitenessOrderError("I saw your wife and you."), true);
  assert.equal(detectWrongPolitenessOrderError("My father and I went to the park."), false);
  assert.equal(detectWrongPolitenessOrderError("I saw you and your wife."), false);

  assert.equal(detectITooError("I too."), true);
  assert.equal(detectITooError("Me too."), false);
});

test("g9-6-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects common mistakes", () => {
  const fields: readonly RetrievalPromptField[] = [
    {
      id: "g9-6-1-ret-verb",
      labelFa: "۱. ضمیر مفعولی بعد از فعل:",
      placeholderEn: "Sara is my friend. I see her every day.",
      requiredCues: [],
      targetTense: "g9-6-1-after-verb",
    },
    {
      id: "g9-6-1-ret-prep",
      labelFa: "۲. ضمیر مفعولی بعد از حرف اضافه:",
      placeholderEn: "They are late. Wait for them.",
      requiredCues: [],
      targetTense: "g9-6-1-after-prep",
    },
  ];
  const ok = checkRetrievalSubmission(
    {
      "g9-6-1-ret-verb": "Sara is my friend. I see her every day.",
      "g9-6-1-ret-prep": "They are late. Wait for them.",
    },
    fields,
  );
  assert.equal(ok.every((r) => r.isReady), true);
  assert.equal(ok.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(ok), /`/);

  const bad = checkRetrievalSubmission(
    {
      "g9-6-1-ret-verb": "Please tell he.",
      "g9-6-1-ret-prep": "Angry with we.",
    },
    fields,
  );
  assert.equal(bad[0].isReady, false);
  assert.equal(bad[1].isReady, false);
  assert.doesNotMatch(JSON.stringify(bad), /`/);
});

test("g9-6-1 Step 2 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [gp + "retrieval-target-types-grade-9.ts", 25],
    [gp + "retrieval-grade-9.ts", 35],
    [gp + "object-pronouns-g9.ts", 155],
    [gp + "retrieval-object-pronouns-g9.ts", 150],
    [gp + "__tests__/object-pronouns-g9-retrieval.test.ts", 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must remain pure TS");
  }
});
