import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-12/grammar";
import { QUESTIONS_COMPREHENSIVE } from "../../../data/grade-12/questions-comprehensive";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G12_1_2_TOPIC } from "../topics/g12-1-2";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 22 topics (11 vision-one + 9 grade-11 + g12-1-1 + g12-1-2) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-12", "g12-1-2"), true);
  assert.equal(getGrammarPracticeTopic("grade-12", "g12-1-2"), G12_1_2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 22);
  assert.ok(keys.includes("grade-12:g12-1-1"));
  assert.ok(keys.includes("grade-12:g12-1-2"));
});

test("g12-1-2 guards line-716 erratum & line-491 typo and matches authentic Khordad/Shahrivar 1401 exam items", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g12-1-2");
  assert.ok(sourceLesson, "Expected g12-1-2 in src/data/grade-12/grammar.ts");
  const serialized = JSON.stringify(G12_1_2_TOPIC);
  assert.equal(serialized.includes("decided not to buy"), false);
  assert.equal(serialized.includes("جملات with"), false);
  assert.equal(G12_1_2_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 3);
  assert.equal(G12_1_2_TOPIC.items.length, 10);

  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  const c42 = QUESTIONS_COMPREHENSIVE.find((q) => q.text.includes("never behaves politely"))!;
  const q4 = findPracticeItemById(G12_1_2_TOPIC, "g12-1-2-q4")!;
  assert.equal(norm(q4.promptEn), norm(c42.text));
  assert.deepEqual(q4.options, c42.options);
  assert.ok(q4.acceptedAnswers.includes(c42.options[c42.answer]!));

  const c28 = QUESTIONS_COMPREHENSIVE.find((q) => q.text.includes("Hamid has not come to school"))!;
  const q9 = findPracticeItemById(G12_1_2_TOPIC, "g12-1-2-q9")!;
  assert.equal(norm(q9.promptEn), norm(c28.text));
  assert.deepEqual(q9.options, c28.options);
  assert.ok(q9.acceptedAnswers.includes(c28.options[c28.answer]!));
});

test("g12-1-2 triggers all 6 error codes, accepts 4 positive-imperative equivalents, curly apostrophes, and soft British guidance", () => {
  const rules = G12_1_2_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 6);
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G12_1_2_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(ev("g12-1-2-q1", "will not he", 1).errorCode, "g12-1-2-uncontracted-not");
  assert.equal(ev("g12-1-2-q3", "amn't I").errorCode, "g12-1-2-amnt-or-isnt-for-i-am");
  assert.equal(ev("g12-1-2-q3", "aren’t I?").status, "correct");
  assert.equal(ev("g12-1-2-q2", "is ther").status, "spelling-mistake");
  assert.equal(ev("g12-1-2-q4", "doesn't she", 1).errorCode, "g12-1-2-double-negative-with-semi-neg");
  assert.equal(ev("g12-1-2-q5", "doesn't he", 1).errorCode, "g12-1-2-singular-for-everybody");
  assert.equal(ev("g12-1-2-q6", "hasn't she", 1).errorCode, "g12-1-2-have-main-vs-aux");
  assert.equal(ev("g12-1-2-q8", "did they / will you", 3).errorCode, "g12-1-2-lets-vs-let-us-swap");

  for (const ans of ["won't you", "won’t you?", "will you", "would you?", "could you"]) {
    assert.equal(ev("g12-1-2-q7", ans).status, "correct", `Expected ${ans} accepted`);
  }
  const britishRes = ev("g12-1-2-ref-2", "hasn't he");
  assert.equal(britishRes.errorCode, "g12-1-2-have-main-vs-aux");
  const haveRule = rules.find((r) => r.code === "g12-1-2-have-main-vs-aux")!;
  assert.ok(haveRule.hints.hint2Fa.includes("بریتانیایی"), "Expected soft British vs Konkoor guidance");
});

test("g12-1-2 full session completes with remediation, both 6-step special cases, 3-axis retrieval, and pure LTR rules", () => {
  const { decisionBranches = [], comparisonRows } = G12_1_2_TOPIC.remediation;
  assert.equal(decisionBranches.length, 3);
  assert.equal(comparisonRows.length, 4);
  for (const b of decisionBranches) {
    assert.equal(PERSIAN_RE.test(b.choiceEn), false);
    assert.equal(PERSIAN_RE.test(b.exampleEn), false);
  }
  for (const r of comparisonRows) {
    assert.equal(PERSIAN_RE.test(r.leftFormulaEn), false);
    assert.equal(PERSIAN_RE.test(r.rightFormulaEn), false);
  }

  let s = createPracticeSession(G12_1_2_TOPIC);
  s = answerDiagnosticItem(s, "g12-1-2-diag-1", 0);
  s = answerDiagnosticItem(s, "g12-1-2-diag-2", 1);
  s = answerDiagnosticItem(s, "g12-1-2-diag-3", 0);
  s = completeDiagnosticPhase(s);

  const firstFive = [
    { rawInput: "won't he", selectedOptionIndex: 0 },
    { rawInput: "is there" },
    { rawInput: "aren't I" },
    { rawInput: "does she", selectedOptionIndex: 0 },
    { rawInput: "don't they", selectedOptionIndex: 0 },
  ];
  for (const ans of firstFive) s = advancePracticeQueue(submitPracticeAnswer(s, G12_1_2_TOPIC, ans), G12_1_2_TOPIC);

  s = submitPracticeAnswer(s, G12_1_2_TOPIC, { rawInput: "hasn't she", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g12-1-2-have-main-vs-aux");
  s = submitPracticeAnswer(s, G12_1_2_TOPIC, { rawInput: "has she", selectedOptionIndex: 3 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g12-1-2-ref-1": { rawInput: "does he / isn't it", selectedOptionIndex: 0 },
    "g12-1-2-ref-2": { rawInput: "doesn't he" },
    "g12-1-2-q6": { rawInput: "doesn't she", selectedOptionIndex: 0 },
    "g12-1-2-q7": { rawInput: "could you" },
    "g12-1-2-q8": { rawInput: "did they / shall we", selectedOptionIndex: 0 },
    "g12-1-2-q9": { rawInput: "is he", selectedOptionIndex: 3 },
    "g12-1-2-q10": { rawInput: "The old woman could hardly walk at the park, could she?" },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G12_1_2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G12_1_2_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G12_1_2_TOPIC)?.id, "g12-1-2-sc-polar-indef");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_1_2_TOPIC);
  s = submitSpecialCaseAnswer(s, G12_1_2_TOPIC, { rawInput: "amn't I / didn't he / isn't it", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G12_1_2_TOPIC);
  for (const a of [
    { rawInput: "aren't I / did they / isn't it", selectedOptionIndex: 0 },
    { rawInput: "did they", selectedOptionIndex: 0 },
    { rawInput: "am I" },
    { rawInput: "wasn't there / didn't they", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G12_1_2_TOPIC, a);

  assert.equal(getActiveSpecialCase(s, G12_1_2_TOPIC)?.id, "g12-1-2-sc-imp-have-mental");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_1_2_TOPIC);
  for (const a of [
    { rawInput: "isn't she / hasn't he / doesn't he", selectedOptionIndex: 0 },
    { rawInput: "shall we" },
    { rawInput: "will you" },
    { rawInput: "isn't he / is it", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G12_1_2_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G12_1_2_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g12-1-2-ret-polar": "Everybody knows the answer, don't they?",
    "g12-1-2-ret-imp": "Let's play football in the yard, shall we?",
    "g12-1-2-ret-have-mental": "We think that it is not possible, is it?",
  }, G12_1_2_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));

  const files = [
    "topics/grade-12-topics.ts", "topics/g12-1-2-special-case-polar-indef.ts",
    "topics/g12-1-2-special-case-imp-have-mental.ts", "topics/g12-1-2-rules.ts",
    "topics/g12-1-2-items-core.ts", "topics/g12-1-2-items-advanced.ts",
    "topics/g12-1-2-extra-items.ts", "topics/g12-1-2.ts", "__tests__/g12-1-2.test.ts",
  ];
  for (const f of files) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), "src/lib/grammar-practice", f), "utf8").split("\n").length;
    assert.ok(lines <= 185, `${f} has ${lines} lines (> 185)`);
  }
});
