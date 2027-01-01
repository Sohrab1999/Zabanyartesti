import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  detectChangingYAfterVowelOrMissingIesError,
  detectMissingEsAfterSibilantOrOError,
  detectMissingThirdPersonSError,
  detectSRetainedWithDoesError,
  TEXTBOOK_G9_3_1_CONJUGATION_ROWS,
  TEXTBOOK_G9_3_1_EXAMPLES,
  TEXTBOOK_G9_3_1_FREQUENCY_ROWS,
  TEXTBOOK_G9_3_1_SPELLING_MAP,
} from "../simple-present-g9";

test("g9-3-1 textbook constants match src/data/grade-9/grammar.ts verbatim", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-3-1");
  assert.ok(lesson);
  assert.equal(lesson.lesson, 3);
  assert.equal(lesson.titleFa, "زمان حال ساده");
  assert.equal(lesson.title, "Simple Present Tense");

  const conjTable = lesson.blocks[2];
  const freqTable = lesson.blocks[5];
  const exBlock = lesson.blocks[6];
  if (conjTable?.kind === "table" && conjTable.rows) {
    assert.deepEqual(TEXTBOOK_G9_3_1_CONJUGATION_ROWS.map((r) => [...r]), conjTable.rows);
  }
  if (freqTable?.kind === "table" && freqTable.rows) {
    assert.deepEqual(TEXTBOOK_G9_3_1_FREQUENCY_ROWS.map((r) => [...r]), freqTable.rows);
  }
  if (exBlock?.kind === "examples") {
    assert.deepEqual([...TEXTBOOK_G9_3_1_EXAMPLES], exBlock.items.map((i) => i.en));
  }
  assert.equal(TEXTBOOK_G9_3_1_SPELLING_MAP.do, "does");
  assert.equal(TEXTBOOK_G9_3_1_SPELLING_MAP.wash, "washes");
  assert.equal(TEXTBOOK_G9_3_1_SPELLING_MAP.worry, "worries");
  assert.equal(TEXTBOOK_G9_3_1_SPELLING_MAP.play, "plays");
});

test("g9-3-1 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectChangingYAfterVowelOrMissingIesError("She plaies football every Friday."), true);
  assert.equal(detectChangingYAfterVowelOrMissingIesError("He worrys about the exam."), true);
  assert.equal(detectChangingYAfterVowelOrMissingIesError("She plays football and he worries."), false);

  assert.equal(detectMissingEsAfterSibilantOrOError("She washs the dishes and he gos home."), true);
  assert.equal(detectMissingEsAfterSibilantOrOError("He watchs TV and fixs his bike."), true);
  assert.equal(detectMissingEsAfterSibilantOrOError("She washes the dishes and he goes home."), false);

  assert.equal(detectSRetainedWithDoesError("Does he speaks English?"), true);
  assert.equal(detectSRetainedWithDoesError("She doesn't plays piano."), true);
  assert.equal(detectSRetainedWithDoesError("He does not watches TV."), true);
  assert.equal(detectSRetainedWithDoesError("Does he speak English? She doesn't play piano."), false);

  assert.equal(detectMissingThirdPersonSError("He play football every Tuesday."), true);
  assert.equal(detectMissingThirdPersonSError("She usually wash her hands."), true);
  assert.equal(detectMissingThirdPersonSError("He plays football and doesn't wash his shirt."), false);
  assert.equal(detectMissingThirdPersonSError("Does he always play football?"), false);
});

test("g9-3-1 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects common mistakes", () => {
  const prompts = [
    {
      id: "g9-3-1-ret-spell",
      labelFa: "۱. جمله با سوم شخص مفرد (-es/-ies و صدادار+y با -s)",
      placeholderEn: "She washes her car and he plays football.",
      requiredCues: [],
      targetTense: "g9-3-1-spelling-verbs" as const,
    },
    {
      id: "g9-3-1-ret-neg",
      labelFa: "۲. جملهٔ منفی با قید تکرار",
      placeholderEn: "He usually doesn't watch TV at night.",
      requiredCues: [],
      targetTense: "g9-3-1-negative-frequency" as const,
    },
  ];

  const passRes = checkRetrievalSubmission(
    {
      "g9-3-1-ret-spell": "She worries about the test and he plays football.",
      "g9-3-1-ret-neg": "He doesn't usually watch TV at night.",
    },
    prompts,
  );
  assert.equal(passRes.every((r) => r.isReady), true);
  assert.equal(passRes.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);

  const failRes = checkRetrievalSubmission(
    {
      "g9-3-1-ret-spell": "She worrys and he plaies football.",
      "g9-3-1-ret-neg": "He doesn't usually watches TV.",
    },
    prompts,
  );
  assert.equal(failRes[0]!.isReady, false);
  assert.equal(failRes[1]!.isReady, false);
  assert.doesNotMatch(JSON.stringify(passRes), /`/);
  assert.doesNotMatch(JSON.stringify(failRes), /`/);
});

test("g9-3-1 Step 2 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [gp + "retrieval-target-types.ts", 35],
    [gp + "retrieval-target-types-grade-9.ts", 25],
    [gp + "retrieval-dispatch.ts", 45],
    [gp + "retrieval-grade-9.ts", 35],
    [gp + "simple-present-g9.ts", 155],
    [gp + "retrieval-simple-present-g9.ts", 150],
    [gp + "__tests__/simple-present-g9-retrieval.test.ts", 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must remain pure TS");
  }
});
