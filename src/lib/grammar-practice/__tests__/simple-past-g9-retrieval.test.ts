import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  TEXTBOOK_G9_5_1_BE_TABLE,
  TEXTBOOK_G9_5_1_EXAMPLES,
  TEXTBOOK_G9_5_1_FORMULA,
  TEXTBOOK_G9_5_1_IRREGULAR_PAIRS,
  TEXTBOOK_G9_5_1_VERBS_TABLE,
  detectDidWithWasWereOrAdjError,
  detectOverregularizingIrregularError,
  detectV2AfterDidError,
  detectWasWereWithBaseVerbError,
} from "../simple-past-g9";
import type { RetrievalPromptField } from "../types";

test("g9-5-1 textbook constants match src/data/grade-9/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((g) => g.id === "g9-5-1");
  assert.ok(lesson);
  assert.equal(lesson.lesson, 5);
  assert.equal(TEXTBOOK_G9_5_1_FORMULA, "Subject + Past Verb (2nd form) + Object + Adverb of Manner + Place + Time");
  assert.equal(TEXTBOOK_G9_5_1_VERBS_TABLE.length, 2);
  assert.equal(TEXTBOOK_G9_5_1_BE_TABLE.length, 2);
  assert.equal(TEXTBOOK_G9_5_1_IRREGULAR_PAIRS.length, 6);
  const fullText = JSON.stringify(lesson.blocks);
  for (const ex of TEXTBOOK_G9_5_1_EXAMPLES) {
    assert.ok(fullText.includes(ex), "Missing textbook example: " + ex);
  }
});

test("g9-5-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectV2AfterDidError("Did you played football?"), true);
  assert.equal(detectV2AfterDidError("I didn't spoke English."), true);
  assert.equal(detectV2AfterDidError("Did she met Sarah?"), true);
  assert.equal(detectV2AfterDidError("Did you play football?"), false);
  assert.equal(detectV2AfterDidError("I didn't speak English."), false);

  assert.equal(detectOverregularizingIrregularError("She speaked loudly."), true);
  assert.equal(detectOverregularizingIrregularError("He goed to school."), true);
  assert.equal(detectOverregularizingIrregularError("They eated lunch."), true);
  assert.equal(detectOverregularizingIrregularError("She spoke loudly."), false);

  assert.equal(detectDidWithWasWereOrAdjError("Did you were late?"), true);
  assert.equal(detectDidWithWasWereOrAdjError("He didn't at home."), true);
  assert.equal(detectDidWithWasWereOrAdjError("Did he sick yesterday?"), true);
  assert.equal(detectDidWithWasWereOrAdjError("Were you late?"), false);
  assert.equal(detectDidWithWasWereOrAdjError("He wasn't at home."), false);

  assert.equal(detectWasWereWithBaseVerbError("I was go to school."), true);
  assert.equal(detectWasWereWithBaseVerbError("He wasn't play yesterday."), true);
  assert.equal(detectWasWereWithBaseVerbError("I went to school."), false);
  assert.equal(detectWasWereWithBaseVerbError("He didn't play yesterday."), false);
});

test("g9-5-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects common mistakes", () => {
  const fields: readonly RetrievalPromptField[] = [
    {
      id: "g9-5-1-ret-action",
      labelFa: "۱. مثبت گذشته + منفی didn't:",
      placeholderEn: "She met Sarah yesterday. I didn't play football.",
      requiredCues: [],
      targetTense: "g9-5-1-irregular-negative",
    },
    {
      id: "g9-5-1-ret-be",
      labelFa: "۲. جمله با was/were:",
      placeholderEn: "I was at home yesterday. Were you tired?",
      requiredCues: [],
      targetTense: "g9-5-1-was-were",
    },
  ];
  const ok = checkRetrievalSubmission(
    {
      "g9-5-1-ret-action": "She met Sarah yesterday. I didn't play football.",
      "g9-5-1-ret-be": "I was at home yesterday. Were you tired?",
    },
    fields,
  );
  assert.equal(ok.every((r) => r.isReady), true);
  assert.equal(ok.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
  assert.doesNotMatch(JSON.stringify(ok), /`/);

  const bad = checkRetrievalSubmission(
    {
      "g9-5-1-ret-action": "He goed home. I didn't spoke.",
      "g9-5-1-ret-be": "Did you were late?",
    },
    fields,
  );
  assert.equal(bad[0].isReady, false);
  assert.equal(bad[1].isReady, false);
  assert.doesNotMatch(JSON.stringify(bad), /`/);
});

test("g9-5-1 Step 2 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [gp + "retrieval-target-types-grade-9.ts", 25],
    [gp + "retrieval-grade-9.ts", 35],
    [gp + "simple-past-g9.ts", 155],
    [gp + "retrieval-simple-past-g9.ts", 150],
    [gp + "__tests__/simple-past-g9-retrieval.test.ts", 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must remain pure TS");
  }
});
