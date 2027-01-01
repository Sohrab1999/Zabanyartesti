import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-12/grammar";
import { QUESTIONS_COMPREHENSIVE } from "../../../data/grade-12/questions-comprehensive";
import { QUESTIONS_LESSON_3 } from "../../../data/grade-12/questions-lesson-3";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G12_3_1_TOPIC } from "../topics/g12-3-1";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 28 topics (g12-1-1..g12-3-1), mounts lesson 3 in grammar.ts, and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-12", "g12-3-1"), true);
  assert.equal(getGrammarPracticeTopic("grade-12", "g12-3-1"), G12_3_1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 28);
  for (const id of ["g12-1-1", "g12-1-2", "g12-1-3", "g12-1-4", "g12-2-1", "g12-2-2", "g12-2-3", "g12-3-1"]) {
    assert.ok(keys.includes(`grade-12:${id}`));
  }
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g12-3-1");
  assert.ok(sourceLesson && sourceLesson.lesson === 3, "Expected lesson 3 g12-3-1 in GRAMMAR_LESSON_LIST");
});

test("g12-3-1 guards L45 erratum ('her the medicine') and matches 11 authentic Lesson 3 + Shahrivar 1401 MCQs verbatim", () => {
  const serialized = JSON.stringify(G12_3_1_TOPIC);
  assert.equal(serialized.includes("her the medicine"), false);
  assert.equal(G12_3_1_TOPIC.items.length, 10);

  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  const l3Pairs: readonly [string, string][] = [
    ["g12-3-1-q1", "most parts of my book"],
    ["g12-3-1-q2", "They were upset because"],
    ["g12-3-1-q5", "three days ago"],
    ["g12-3-1-q7", "football game to Germany"],
    ["g12-3-1-q8", "no tickets left"],
    ["g12-3-1-q9", "something to have"],
    ["g12-3-1-tr-1", "his dog was lying"],
    ["g12-3-1-tr-2", "before I was told"],
    ["g12-3-1-sc1-c2", "I think your uncle"],
    ["g12-3-1-sc2-c3", "have decided to have a birthday party"],
  ];
  for (const [itemId, needle] of l3Pairs) {
    const src = QUESTIONS_LESSON_3.find((q) => q.text.includes(needle))!;
    const item = findPracticeItemById(G12_3_1_TOPIC, itemId)!;
    assert.equal(norm(item.promptEn), norm(src.text), `${itemId} prompt mismatch`);
    assert.deepEqual(item.options, src.options, `${itemId} options mismatch`);
    assert.ok(item.acceptedAnswers.includes(src.options[src.answer]!), `${itemId} answer mismatch`);
  }
  const compSrc = QUESTIONS_COMPREHENSIVE.find((q) => q.text.includes("Zahra"))!;
  const q3 = findPracticeItemById(G12_3_1_TOPIC, "g12-3-1-q3")!;
  assert.equal(norm(q3.promptEn), norm(compSrc.text));
  assert.deepEqual(q3.options, compSrc.options);
  assert.ok(q3.acceptedAnswers.includes(compSrc.options[compSrc.answer]!));
});

test("g12-3-1 triggers all 4 error codes and accepts valid contracted/spelling equivalents", () => {
  const rules = G12_3_1_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 4);
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G12_3_1_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(ev("g12-3-1-q6", "Before the police had arrived, the thief escaped.", 1).errorCode, "g12-3-1-reversed-before-after");
  assert.equal(ev("g12-3-1-q2", "have not gone", 3).errorCode, "g12-3-1-present-perfect-instead");
  assert.equal(ev("g12-3-1-q7", "had lost", 3).errorCode, "g12-3-1-had-without-past-context");
  assert.equal(ev("g12-3-1-q8", "had sold", 0).errorCode, "g12-3-1-active-vs-passive");

  for (const a of ["had finished", "'d finished"]) assert.equal(ev("g12-3-1-q4", a).status, "correct");
  for (const a of ["hadn't seen", "had not seen"]) assert.equal(ev("g12-3-1-ref-2", a).status, "correct");
  for (const a of ["had been learnt", "had been learned"]) assert.equal(ev("g12-3-1-sc2-c1", a).status, "correct");
});

test("g12-3-1 full session completes with remediation, both 6-step special cases, 3-axis retrieval, and pure LTR", () => {
  const { decisionBranches = [], comparisonRows } = G12_3_1_TOPIC.remediation;
  assert.equal(decisionBranches.length, 3);
  assert.equal(comparisonRows.length, 4);
  for (const b of decisionBranches) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const r of comparisonRows) assert.equal(PERSIAN_RE.test(r.leftFormulaEn + r.rightFormulaEn), false);
  for (const sc of G12_3_1_TOPIC.specialCases ?? []) {
    for (const c of sc.comparisons) assert.equal(PERSIAN_RE.test(c.generalEn + c.specialEn), false);
  }

  let s = createPracticeSession(G12_3_1_TOPIC);
  s = answerDiagnosticItem(s, "g12-3-1-diag-1", 0);
  s = answerDiagnosticItem(s, "g12-3-1-diag-2", 0);
  s = answerDiagnosticItem(s, "g12-3-1-diag-3", 0);
  s = completeDiagnosticPhase(s);

  const firstFive = [
    { rawInput: "called", selectedOptionIndex: 2 },
    { rawInput: "had not gone", selectedOptionIndex: 1 },
    { rawInput: "hadn't played", selectedOptionIndex: 3 },
    { rawInput: "had finished" },
    { rawInput: "wanted / have called", selectedOptionIndex: 2 },
  ];
  for (const ans of firstFive) s = advancePracticeQueue(submitPracticeAnswer(s, G12_3_1_TOPIC, ans), G12_3_1_TOPIC);

  s = submitPracticeAnswer(s, G12_3_1_TOPIC, { rawInput: "Before the police had arrived, the thief escaped.", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g12-3-1-reversed-before-after");
  s = submitPracticeAnswer(s, G12_3_1_TOPIC, { rawInput: "By the time the police had arrived, the thief escaped.", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g12-3-1-ref-1": { rawInput: "arrived" },
    "g12-3-1-ref-2": { rawInput: "hadn't seen" },
    "g12-3-1-q6": { rawInput: "Before the police arrived, the thief had escaped.", selectedOptionIndex: 0 },
    "g12-3-1-q7": { rawInput: "lost", selectedOptionIndex: 2 },
    "g12-3-1-q8": { rawInput: "had been sold", selectedOptionIndex: 2 },
    "g12-3-1-q9": { rawInput: "have just eaten", selectedOptionIndex: 0 },
    "g12-3-1-q10": { rawInput: "Why had the doctor been called before I was told?" },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G12_3_1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G12_3_1_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G12_3_1_TOPIC)?.id, "g12-3-1-sc-since-while");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_3_1_TOPIC);
  s = submitSpecialCaseAnswer(s, G12_3_1_TOPIC, { rawInput: "had lost / lost", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G12_3_1_TOPIC);
  for (const a of [
    { rawInput: "lost / had lost", selectedOptionIndex: 0 },
    { rawInput: "lost" },
    { rawInput: "will lend", selectedOptionIndex: 1 },
    { rawInput: "was watching" },
  ]) s = submitSpecialCaseAnswer(s, G12_3_1_TOPIC, a);

  assert.equal(getActiveSpecialCase(s, G12_3_1_TOPIC)?.id, "g12-3-1-sc-passive-question");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_3_1_TOPIC);
  for (const a of [
    { rawInput: "Why had the bridge been closed before we arrived?", selectedOptionIndex: 0 },
    { rawInput: "had been learnt" },
    { rawInput: "been repaired" },
    { rawInput: "am going to invite", selectedOptionIndex: 2 },
  ]) s = submitSpecialCaseAnswer(s, G12_3_1_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G12_3_1_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g12-3-1-ret-order": "By the time you called me, I had written most parts of my book.",
    "g12-3-1-ret-passive": "Why had the doctor been called before I was told?",
    "g12-3-1-ret-tense": "While he was reading a newspaper, his dog was lying beside him.",
  }, G12_3_1_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));

  const files = [
    "topics/grade-12-topics.ts", "topics/g12-3-1-special-case-since-while.ts",
    "topics/g12-3-1-special-case-passive-question.ts", "topics/g12-3-1-rules.ts",
    "topics/g12-3-1-items-core.ts", "topics/g12-3-1-items-advanced.ts",
    "topics/g12-3-1-extra-items.ts", "topics/g12-3-1.ts", "__tests__/g12-3-1.test.ts",
  ];
  for (const f of files) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), "src/lib/grammar-practice", f), "utf8").split("\n").length;
    assert.ok(lines <= 185, `${f} has ${lines} lines (> 185)`);
  }
});
