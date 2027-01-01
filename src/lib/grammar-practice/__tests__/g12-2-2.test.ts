import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-12/grammar";
import { QUESTIONS_LESSON_2 } from "../../../data/grade-12/questions-lesson-2";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G12_2_2_TOPIC } from "../topics/g12-2-2";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 26 topics (g12-1-1..g12-2-2) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-12", "g12-2-2"), true);
  assert.equal(getGrammarPracticeTopic("grade-12", "g12-2-2"), G12_2_2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 26);
  for (const id of ["g12-1-1", "g12-1-2", "g12-1-3", "g12-1-4", "g12-2-1", "g12-2-2"]) {
    assert.ok(keys.includes(`grade-12:${id}`));
  }
});

test("g12-2-2 guards 2 source errata (خوایه & stray comma before if) and matches 7 authentic Lesson 2 MCQs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g12-2-2");
  assert.ok(sourceLesson, "Expected g12-2-2 in src/data/grade-12/grammar.ts");
  const serialized = JSON.stringify(G12_2_2_TOPIC);
  assert.equal(serialized.includes("خوایه"), false);
  assert.equal(serialized.includes("job, if I had"), false);
  assert.equal(G12_2_2_TOPIC.items.length, 10);

  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  const authenticPairs: readonly [string, string][] = [
    ["g12-2-2-q1", "If they were here"],
    ["g12-2-2-q2", "new toy car"],
    ["g12-2-2-q3", "enough apples"],
    ["g12-2-2-q5", "You are always tired"],
    ["g12-2-2-ref-2", "marry him"],
    ["g12-2-2-tr-1", "Ali and Reza"],
    ["g12-2-2-tr-2", "If the weather"],
  ];
  for (const [itemId, needle] of authenticPairs) {
    const src = QUESTIONS_LESSON_2.find((q) => q.text.includes(needle))!;
    const item = findPracticeItemById(G12_2_2_TOPIC, itemId)!;
    assert.equal(norm(item.promptEn), norm(src.text), `${itemId} prompt mismatch`);
    assert.deepEqual(item.options, src.options, `${itemId} options mismatch`);
    assert.ok(item.acceptedAnswers.includes(src.options[src.answer]!), `${itemId} answer mismatch`);
  }
});

test("g12-2-2 triggers all 6 error codes and accepts open modal equivalents (would/could/might)", () => {
  const rules = G12_2_2_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 6);
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G12_2_2_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(ev("g12-2-2-q2", "would buy", 2).errorCode, "g12-2-2-would-in-if-clause");
  assert.equal(ev("g12-2-2-q6", "would have visited", 1).errorCode, "g12-2-2-had-single-confused-with-type3");
  assert.equal(ev("g12-2-2-q9", "You can't buy this car unless you don't have enough money.", 2).errorCode, "g12-2-2-unless-double-negative");
  assert.equal(ev("g12-2-2-q1", "will borrow", 2).errorCode, "g12-2-2-mixed-type1-type2-mismatch");
  assert.equal(ev("g12-2-2-sc1-c2", "Hadn't").errorCode, "g12-2-2-hadnt-inversion");
  assert.equal(ev("g12-2-2-q8", "don't").errorCode, "g12-2-2-tag-on-if-clause");

  for (const modal of ["would", "could", "might"]) assert.equal(ev("g12-2-2-sc2-c1", modal).status, "correct");
  assert.equal(ev("g12-2-2-sc2-c1", "would have").errorCode, "g12-2-2-had-single-confused-with-type3");
  assert.equal(ev("g12-2-2-q4", "were").status, "correct");
  assert.equal(ev("g12-2-2-q4", "was").errorCode, "g12-2-2-hadnt-inversion");
});

test("g12-2-2 full session completes with remediation, both 6-step special cases, 3-axis retrieval, and pure LTR", () => {
  const { decisionBranches = [], comparisonRows } = G12_2_2_TOPIC.remediation;
  assert.equal(decisionBranches.length, 3);
  assert.equal(comparisonRows.length, 4);
  for (const b of decisionBranches) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const r of comparisonRows) assert.equal(PERSIAN_RE.test(r.leftFormulaEn + r.rightFormulaEn), false);
  for (const sc of G12_2_2_TOPIC.specialCases ?? []) {
    for (const c of sc.comparisons) assert.equal(PERSIAN_RE.test(c.generalEn + c.specialEn), false);
  }

  let s = createPracticeSession(G12_2_2_TOPIC);
  s = answerDiagnosticItem(s, "g12-2-2-diag-1", 0);
  s = answerDiagnosticItem(s, "g12-2-2-diag-2", 1);
  s = answerDiagnosticItem(s, "g12-2-2-diag-3", 0);
  s = completeDiagnosticPhase(s);

  const firstFive = [
    { rawInput: "would borrow", selectedOptionIndex: 0 },
    { rawInput: "bought", selectedOptionIndex: 1 },
    { rawInput: "could bake", selectedOptionIndex: 0 },
    { rawInput: "were" },
    { rawInput: "didn’t go", selectedOptionIndex: 1 },
  ];
  for (const ans of firstFive) s = advancePracticeQueue(submitPracticeAnswer(s, G12_2_2_TOPIC, ans), G12_2_2_TOPIC);

  s = submitPracticeAnswer(s, G12_2_2_TOPIC, { rawInput: "would have visited", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g12-2-2-had-single-confused-with-type3");
  s = submitPracticeAnswer(s, G12_2_2_TOPIC, { rawInput: "could have visited", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g12-2-2-ref-1": { rawInput: "would / would have", selectedOptionIndex: 0 },
    "g12-2-2-ref-2": { rawInput: "asked / say", selectedOptionIndex: 3 },
    "g12-2-2-q6": { rawInput: "could visit", selectedOptionIndex: 0 },
    "g12-2-2-q7": { rawInput: "unless" },
    "g12-2-2-q8": { rawInput: "won't" },
    "g12-2-2-q9": { rawInput: "She can get better provided that she takes some medicine.", selectedOptionIndex: 0 },
    "g12-2-2-q10": { rawInput: "Had we not missed the plane, we would all have been killed in the crash." },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G12_2_2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G12_2_2_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G12_2_2_TOPIC)?.id, "g12-2-2-sc-were-had-inversion");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_2_2_TOPIC);
  s = submitSpecialCaseAnswer(s, G12_2_2_TOPIC, { rawInput: "Were he here, he would help us.", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G12_2_2_TOPIC);
  for (const a of [
    { rawInput: "Hadn't she studied hard, she would have failed.", selectedOptionIndex: 0 },
    { rawInput: "Were" },
    { rawInput: "Had" },
    { rawInput: "Were I rich, I might spend all my time traveling.", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G12_2_2_TOPIC, a);

  assert.equal(getActiveSpecialCase(s, G12_2_2_TOPIC)?.id, "g12-2-2-sc-unless-tag-had-trap");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_2_2_TOPIC);
  for (const a of [
    { rawInput: "have / won't they", selectedOptionIndex: 0 },
    { rawInput: "would" },
    { rawInput: "Unless" },
    { rawInput: "would have / turns", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G12_2_2_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G12_2_2_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g12-2-2-ret-second": "If I were you, I would tell my parents.",
    "g12-2-2-ret-inv3": "Had we not missed the plane, we would all have been killed.",
    "g12-2-2-ret-uta": "You can't buy this car unless you have enough money.",
  }, G12_2_2_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));

  const files = [
    "topics/grade-12-topics.ts", "topics/g12-2-2-special-case-were-had-inversion.ts",
    "topics/g12-2-2-special-case-unless-tag-had-trap.ts", "topics/g12-2-2-rules.ts",
    "topics/g12-2-2-items-core.ts", "topics/g12-2-2-items-advanced.ts",
    "topics/g12-2-2-extra-items.ts", "topics/g12-2-2.ts", "__tests__/g12-2-2.test.ts",
  ];
  for (const f of files) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), "src/lib/grammar-practice", f), "utf8").split("\n").length;
    assert.ok(lines <= 185, `${f} has ${lines} lines (> 185)`);
  }
});
