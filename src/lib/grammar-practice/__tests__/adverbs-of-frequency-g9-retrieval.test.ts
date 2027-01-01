import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
import {
  detectAdverbAfterMainVerbError,
  detectAdverbBeforeModalOrAuxError,
  detectAdverbBeforeToBeError,
  detectDoubleNegativeWithNeverError,
  TEXTBOOK_G9_4_2_CLEAN_EXAMPLES,
  TEXTBOOK_G9_4_2_HEADERS,
  TEXTBOOK_G9_4_2_MEANINGS,
} from "../adverbs-of-frequency-g9";
import { checkRetrievalSubmission } from "../retrieval-checker";

test("g9-4-2 textbook constants match src/data/grade-9/grammar.ts and fix OCR typo", () => {
  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-4-2");
  assert.ok(lesson);
  assert.equal(lesson.lesson, 4);
  assert.equal(lesson.titleFa, "قیدهای تکرار و جایگاه آن‌ها");
  assert.equal(lesson.title, "Adverbs of Frequency");

  const table = lesson.blocks[0];
  if (table?.kind === "table" && table.headers && table.rows) {
    assert.deepEqual([...TEXTBOOK_G9_4_2_HEADERS], table.headers);
    assert.deepEqual([...TEXTBOOK_G9_4_2_MEANINGS], table.rows[0]);
  }
  assert.equal(TEXTBOOK_G9_4_2_CLEAN_EXAMPLES.length, 7);
  assert.equal(TEXTBOOK_G9_4_2_CLEAN_EXAMPLES.some((e) => e.includes("break layers")), false);
  assert.equal(TEXTBOOK_G9_4_2_CLEAN_EXAMPLES.includes("We were never tired at break times."), true);
});

test("g9-4-2 error detectors catch all 4 error classes with zero false positives", () => {
  assert.equal(detectAdverbBeforeToBeError("He always is ill."), true);
  assert.equal(detectAdverbBeforeToBeError("We never were tired at break times."), true);
  assert.equal(detectAdverbBeforeToBeError("He is always ill. We were never tired."), false);

  assert.equal(detectAdverbAfterMainVerbError("I watch always TV in the morning."), true);
  assert.equal(detectAdverbAfterMainVerbError("She listens never to music."), true);
  assert.equal(detectAdverbAfterMainVerbError("I always watch TV. She never listens to music."), false);

  assert.equal(detectAdverbBeforeModalOrAuxError("He never can learn English."), true);
  assert.equal(detectAdverbBeforeModalOrAuxError("I always have been tired."), true);
  assert.equal(detectAdverbBeforeModalOrAuxError("He can never learn English. I have always been tired."), false);

  assert.equal(detectDoubleNegativeWithNeverError("She doesn't never listen to music."), true);
  assert.equal(detectDoubleNegativeWithNeverError("He can't never learn English."), true);
  assert.equal(detectDoubleNegativeWithNeverError("She never listens to music. He can never learn English."), false);
});

test("g9-4-2 2-part retrieval passes 6/6 checks via retrieval-dispatch and rejects common mistakes", () => {
  const prompts = [
    {
      id: "g9-4-2-ret-r12",
      labelFa: "۱. قوانین ۱ و ۲ (پیش از فعل اصلی و پس از to be)",
      placeholderEn: "I always watch TV. He is always ill.",
      requiredCues: [],
      targetTense: "g9-4-2-simple-be" as const,
    },
    {
      id: "g9-4-2-ret-r34",
      labelFa: "۲. قوانین ۳ و ۴ (بین کمکی و اصلی + سؤال)",
      placeholderEn: "She will always remember you. Why do you always get up early?",
      requiredCues: [],
      targetTense: "g9-4-2-aux-question" as const,
    },
  ];

  const passRes = checkRetrievalSubmission(
    {
      "g9-4-2-ret-r12": "I always watch TV. He is always ill.",
      "g9-4-2-ret-r34": "She will always remember you. Are you often late?",
    },
    prompts,
  );
  assert.equal(passRes.every((r) => r.isReady), true);
  assert.equal(passRes.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);

  const failRes = checkRetrievalSubmission(
    {
      "g9-4-2-ret-r12": "I watch always TV. He always is ill.",
      "g9-4-2-ret-r34": "He can't never learn English. Do often you go?",
    },
    prompts,
  );
  assert.equal(failRes[0]!.isReady, false);
  assert.equal(failRes[1]!.isReady, false);
  assert.doesNotMatch(JSON.stringify(passRes), /`/);
  assert.doesNotMatch(JSON.stringify(failRes), /`/);
});

test("g9-4-2 Step 2 files obey line caps, root barrel caps stay untouched, and code stays pure TS", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [gp + "retrieval-target-types.ts", 35],
    [gp + "retrieval-target-types-grade-9.ts", 25],
    [gp + "retrieval-dispatch.ts", 45],
    [gp + "retrieval-grade-9.ts", 35],
    [gp + "adverbs-of-frequency-g9.ts", 155],
    [gp + "retrieval-adverbs-of-frequency-g9.ts", 150],
    [gp + "__tests__/adverbs-of-frequency-g9-retrieval.test.ts", 170],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must remain pure TS");
  }
});
