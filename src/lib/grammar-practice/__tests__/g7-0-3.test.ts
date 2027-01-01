import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G7_0_3_TOPIC } from "../topics/g7-0-3";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 32 topics including grade-7:g7-0-1..g7-0-3 while isolating g7-1-1 and other books", () => {
  for (const id of ["g7-0-1", "g7-0-2", "g7-0-3"] as const) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-0-3"), G7_0_3_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 32, `Expected >= 32 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-0-3"));
});

test("g7-0-3 matches 2 verbatim textbook examples, avoids Grade 9 it's contrast, and has zero raw backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-0-3");
  assert.ok(sourceLesson, "Expected g7-0-3 in src/data/grade-7/grammar.ts");
  const examplesBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock && examplesBlock.kind === "examples" && examplesBlock.items);

  const textbookExamples = G7_0_3_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementaryExamples = G7_0_3_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.deepEqual(textbookExamples.map((e) => e.en), examplesBlock.items.map((i) => i.en));
  assert.equal(supplementaryExamples.length, 3);

  const serialized = JSON.stringify(G7_0_3_TOPIC);
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in g7-0-3 topic");
  assert.equal(/\bit's\b/i.test(serialized), false, "Must not leak Grade 9 its/it's contrast into g7-0-3");
});

test("g7-0-3 evaluator covers all 3 error codes, case-insensitive blanks, and safe ambiguous fallback", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) => {
    const item = findPracticeItemById(G7_0_3_TOPIC, id)!;
    return evaluatePracticeAnswer({ item, topicErrorRules: G7_0_3_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });
  };

  assert.equal(ev("g7-0-3-q4", "She / She", 0).errorCode, "g7-0-3-subject-instead-of-possessive");
  assert.equal(ev("g7-0-3-q5", "HER").status, "correct");
  assert.equal(ev("g7-0-3-q5", "she").errorCode, "g7-0-3-subject-instead-of-possessive");
  assert.equal(ev("g7-0-3-q5", "his").errorCode, "g7-0-3-gender-mismatch-he-she");
  assert.equal(ev("g7-0-3-q5", "banana").status, "ambiguous");

  assert.equal(ev("g7-0-3-q6", "HE").status, "correct");
  assert.equal(ev("g7-0-3-q6", "his").errorCode, "g7-0-3-subject-instead-of-possessive");
  assert.equal(ev("g7-0-3-q7", "What is she a nurse?", 0).errorCode, "g7-0-3-what-keeps-answer");
  assert.equal(ev("g7-0-3-q7", "What is he?", 3).errorCode, "g7-0-3-gender-mismatch-he-she");
  assert.equal(ev("g7-0-3-q8", "What is he?").status, "correct");
});

test("full g7-0-3 session covers diagnostic, remediation (pure LTR), 6-step You/Your cycle, 3 formats, and retrieval", () => {
  for (const b of G7_0_3_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(PERSIAN_RE.test(b.choiceEn), false);
    assert.equal(PERSIAN_RE.test(b.exampleEn), false);
  }
  for (const row of G7_0_3_TOPIC.remediation.comparisonRows) {
    assert.equal(PERSIAN_RE.test(row.leftFormulaEn), false);
    assert.equal(PERSIAN_RE.test(row.rightFormulaEn), false);
  }
  assert.ok(G7_0_3_TOPIC.specialCase);
  for (const pair of G7_0_3_TOPIC.specialCase.comparisons) {
    assert.equal(PERSIAN_RE.test(pair.generalEn), false);
    assert.equal(PERSIAN_RE.test(pair.specialEn), false);
  }

  let s = createPracticeSession(G7_0_3_TOPIC);
  s = answerDiagnosticItem(s, "g7-0-3-diag-1", 0);
  s = answerDiagnosticItem(s, "g7-0-3-diag-2", 0);
  s = completeDiagnosticPhase(s);

  // q1..q3 correct
  for (const [raw, idx] of [
    ["Ali: He | Sara: She | a book: It | Ali and I: We", 1],
    ["She", 2],
    ["His", 1],
  ] as const) {
    s = submitPracticeAnswer(s, G7_0_3_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_0_3_TOPIC);
  }

  // q4: 2 consecutive subject-instead-of-possessive errors -> triggers remediation card
  s = submitPracticeAnswer(s, G7_0_3_TOPIC, { rawInput: "She / She", selectedOptionIndex: 0 });
  s = submitPracticeAnswer(s, G7_0_3_TOPIC, { rawInput: "Her / She", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  // 2 reinforcement items + q5..q8
  s = submitPracticeAnswer(s, G7_0_3_TOPIC, { rawInput: "My", selectedOptionIndex: 1 });
  s = advancePracticeQueue(s, G7_0_3_TOPIC);
  s = submitPracticeAnswer(s, G7_0_3_TOPIC, { rawInput: "THEIR" });
  s = advancePracticeQueue(s, G7_0_3_TOPIC);
  s = submitPracticeAnswer(s, G7_0_3_TOPIC, { rawInput: "HER" });
  s = advancePracticeQueue(s, G7_0_3_TOPIC);
  s = submitPracticeAnswer(s, G7_0_3_TOPIC, { rawInput: "HE" });
  s = advancePracticeQueue(s, G7_0_3_TOPIC);
  s = submitPracticeAnswer(s, G7_0_3_TOPIC, { rawInput: "What is she?", selectedOptionIndex: 1 });
  s = advancePracticeQueue(s, G7_0_3_TOPIC);
  s = submitPracticeAnswer(s, G7_0_3_TOPIC, { rawInput: "What is he?" });
  s = advancePracticeQueue(s, G7_0_3_TOPIC);

  // Special case 6-step cycle (You / Your singular & plural)
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_0_3_TOPIC)?.id, "g7-0-3-sc-you-your-singular-plural");
  s = advanceSpecialCaseStep(s, G7_0_3_TOPIC);
  s = advanceSpecialCaseStep(s, G7_0_3_TOPIC);
  s = advanceSpecialCaseStep(s, G7_0_3_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_0_3_TOPIC, { rawInput: "They", selectedOptionIndex: 0 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_0_3_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_0_3_TOPIC, { rawInput: "You", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 6);
  s = submitSpecialCaseAnswer(s, G7_0_3_TOPIC, { rawInput: "Your bags", selectedOptionIndex: 2 });
  s = submitSpecialCaseAnswer(s, G7_0_3_TOPIC, { rawInput: "YOU" });
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_0_3_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-0-3-ret-pair": "They are students. Their teacher is kind.",
      "g7-0-3-ret-what": "What is he? He is a teacher.",
    },
    G7_0_3_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.equal(ret.every((r) => r.checks.every((c) => c.passed)), true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g7-0-3-special-case.ts", 125],
    ["src/lib/grammar-practice/topics/g7-0-3-rules.ts", 145],
    ["src/lib/grammar-practice/topics/g7-0-3-items.ts", 175],
    ["src/lib/grammar-practice/topics/g7-0-3-extra-items.ts", 105],
    ["src/lib/grammar-practice/topics/g7-0-3.ts", 125],
    ["src/lib/grammar-practice/topics/grade-7-topics.ts", 20],
    ["src/lib/grammar-practice/__tests__/g7-0-3.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    assert.ok(content.split("\n").length <= cap, `${rel} exceeded ${cap} lines`);
  }
});
