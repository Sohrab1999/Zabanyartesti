import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import {
  analyzePronounPossessiveRetrieval,
  analyzeWhatJobQaRetrieval,
  detectGenderOrThingMismatch,
  detectSubjectInsteadOfPossessive,
  detectWhatKeepsAnswer,
  POSSESSIVE_ADJECTIVES_G7,
  PRONOUN_TO_POSSESSIVE,
  SUBJECT_PRONOUNS_G7,
  TEXTBOOK_WHAT_EXAMPLES,
} from "../pronouns-possessives";
import { checkGrade7RetrievalSentence } from "../retrieval-grade-7";
import type { RetrievalPromptField } from "../types";

const DISCLAIMER = "تست آفلاین بازیابی پایه هفتم";

const PAIR_FIELD: RetrievalPromptField = {
  id: "g7-0-3-ret-pair",
  labelFa: "۱. جملهٔ ترکیبی ضمیر فاعلی و صفت ملکی:",
  placeholderEn: "They are students. Their teacher is kind.",
  requiredCues: [],
  targetTense: "g7-0-3-pronoun-possessive-pair",
};

const WHAT_FIELD: RetrievalPromptField = {
  id: "g7-0-3-ret-what",
  labelFa: "۲. پرسش و پاسخ شغلی با What:",
  placeholderEn: "What is he? He is a teacher.",
  requiredCues: [],
  targetTense: "g7-0-3-what-job-qa",
};

test("source tables have exact 8 subject pronouns, 8 possessive adjectives, and 2 textbook What examples", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-0-3");
  assert.ok(sourceLesson, "Expected g7-0-3 in src/data/grade-7/grammar.ts");
  const tables = sourceLesson.blocks.filter((b) => b.kind === "table");
  assert.equal(tables.length, 2);
  assert.equal(SUBJECT_PRONOUNS_G7.length, 8);
  assert.equal(POSSESSIVE_ADJECTIVES_G7.length, 8);

  const t0 = tables[0];
  const t1 = tables[1];
  assert.ok(t0 && t0.kind === "table" && t0.rows && t1 && t1.kind === "table" && t1.rows);
  const srcSubj = t0.rows.map((r) => r[0]);
  const srcPoss = t1.rows.map((r) => r[0]);
  assert.deepEqual(SUBJECT_PRONOUNS_G7.map((e) => e.pronoun), srcSubj);
  assert.deepEqual(POSSESSIVE_ADJECTIVES_G7.map((e) => e.possessive), srcPoss);

  for (const entry of POSSESSIVE_ADJECTIVES_G7) {
    assert.equal(PRONOUN_TO_POSSESSIVE[entry.pairedPronoun.toLowerCase()], entry.possessive.toLowerCase());
  }

  const examplesBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock && examplesBlock.kind === "examples" && examplesBlock.items);
  assert.deepEqual(
    examplesBlock.items.map((i) => i.en),
    [TEXTBOOK_WHAT_EXAMPLES.questionEn, TEXTBOOK_WHAT_EXAMPLES.answerEn],
  );
});

test("pure detectors catch subject-instead-of-possessive, gender/thing mismatch, and What keeping job word", () => {
  assert.equal(detectSubjectInsteadOfPossessive("I book is blue."), true);
  assert.equal(detectSubjectInsteadOfPossessive("She name is Mina."), true);
  assert.equal(detectSubjectInsteadOfPossessive("They teacher is kind."), true);
  assert.equal(detectSubjectInsteadOfPossessive("My book is blue. Their teacher is kind."), false);

  assert.equal(detectGenderOrThingMismatch("she", "male"), true);
  assert.equal(detectGenderOrThingMismatch("his", "female"), true);
  assert.equal(detectGenderOrThingMismatch("he", "thing"), true);
  assert.equal(detectGenderOrThingMismatch("they", "plural-you"), true);
  assert.equal(detectGenderOrThingMismatch("he", "male"), false);
  assert.equal(detectGenderOrThingMismatch("you", "plural-you"), false);

  assert.equal(detectWhatKeepsAnswer("What is she a nurse?"), true);
  assert.equal(detectWhatKeepsAnswer("What is he a teacher?"), true);
  assert.equal(detectWhatKeepsAnswer("What is she? She is a nurse."), false);
});

test("g7-0-3 retrieval checker evaluates both axes via Grade 7 dispatcher with zero raw backticks", () => {
  const validPair = checkGrade7RetrievalSentence(
    "They are students. Their teacher is kind.",
    "they are students. their teacher is kind.",
    PAIR_FIELD,
    DISCLAIMER,
  );
  assert.equal(validPair.checks.every((c) => c.passed), true);

  const badPair = checkGrade7RetrievalSentence(
    "They are students. They teacher is kind.",
    "they are students. they teacher is kind.",
    PAIR_FIELD,
    DISCLAIMER,
  );
  assert.equal(badPair.checks[0].passed, true);
  assert.equal(badPair.checks[1].passed, false);
  assert.equal(analyzePronounPossessiveRetrieval("He is a student. Her bag is blue.").hasMatchedPair, false);

  const validWhat = checkGrade7RetrievalSentence(
    "What is he? He is a teacher.",
    "what is he? he is a teacher.",
    WHAT_FIELD,
    DISCLAIMER,
  );
  assert.equal(validWhat.checks.every((c) => c.passed), true);

  const keepsJob = checkGrade7RetrievalSentence(
    "What is she a nurse? She is a nurse.",
    "what is she a nurse? she is a nurse.",
    WHAT_FIELD,
    DISCLAIMER,
  );
  assert.equal(keepsJob.checks[0].passed, false);
  assert.equal(analyzeWhatJobQaRetrieval("What is she?").hasPronounJobAnswer, false);

  const empty = checkGrade7RetrievalSentence("   ", "   ", PAIR_FIELD, DISCLAIMER);
  assert.equal(empty.checks[0].passed, false);

  assert.equal(validPair.isReady, true);
  assert.equal(badPair.isReady, false);
  assert.equal(validWhat.isReady, true);
  assert.equal(keepsJob.isReady, false);
  assert.equal(empty.isReady, false);

  for (const res of [validPair, badPair, validWhat, keepsJob, empty]) {
    assert.equal(res.disclaimerFa.includes("`"), false);
    for (const c of res.checks) {
      assert.equal(c.labelFa.includes("`"), false);
      assert.equal(c.feedbackFa.includes("`"), false);
    }
  }
});

test("Step 1 g7-0-3 domain files obey line caps and pure TypeScript isolation", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/retrieval-target-types-grade-7.ts", 20],
    ["src/lib/grammar-practice/pronouns-possessives.ts", 145],
    ["src/lib/grammar-practice/retrieval-pronouns-possessives.ts", 155],
    ["src/lib/grammar-practice/retrieval-grade-7.ts", 35],
    ["src/lib/grammar-practice/__tests__/pronouns-possessives-retrieval.test.ts", 165],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
