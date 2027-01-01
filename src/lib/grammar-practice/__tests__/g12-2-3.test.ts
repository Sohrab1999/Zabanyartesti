import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-12/grammar";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G12_2_3_TOPIC } from "../topics/g12-2-3";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 27 topics (all 7 static Grade 12 topics g12-1-1..g12-2-3) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-12", "g12-2-3"), true);
  assert.equal(getGrammarPracticeTopic("grade-12", "g12-2-3"), G12_2_3_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 27);
  for (const id of ["g12-1-1", "g12-1-2", "g12-1-3", "g12-1-4", "g12-2-1", "g12-2-2", "g12-2-3"]) {
    assert.ok(keys.includes(`grade-12:${id}`));
  }
});

test("g12-2-3 guards 3 source errata and labels all practice items transparently as supplementary", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g12-2-3");
  assert.ok(sourceLesson, "Expected g12-2-3 in src/data/grade-12/grammar.ts");
  const serialized = JSON.stringify(G12_2_3_TOPIC);
  assert.equal(serialized.includes("Gold a precious metal"), false);
  assert.equal(serialized.includes("problems of metropolitan can"), false);
  assert.equal(serialized.includes("in hurry"), false);
  assert.equal(G12_2_3_TOPIC.items.length, 10);
  for (const item of [...G12_2_3_TOPIC.items, ...G12_2_3_TOPIC.reinforcementItems, ...G12_2_3_TOPIC.transferItems]) {
    assert.equal(item.origin, "supplementary", `${item.id} must be labeled supplementary`);
  }
});

test("g12-2-3 triggers all 4 error codes and accepts valid coherence transition equivalents", () => {
  const rules = G12_2_3_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 4);
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G12_2_3_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(ev("g12-2-3-q4", "In conclusion, Tehran also has many old museums and delicious traditional restaurants.", 1).errorCode, "g12-2-3-new-info-in-conclusion");
  assert.equal(ev("g12-2-3-q1", "For example, a Macedonian coin remains as untarnished today as the day it was minted.", 1).errorCode, "g12-2-3-too-broad-or-detail-as-topic");
  assert.equal(ev("g12-2-3-q6", "First of all, gold has a lustrous beauty that is resistant to corrosion.", 1).errorCode, "g12-2-3-unity-violation-missed");
  assert.equal(ev("g12-2-3-q9", "In conclusion, gold is treasured not only for its beauty but also because it is useful.", 1).errorCode, "g12-2-3-coherence-order-error");

  for (const cue of ["First of all", "First"]) assert.equal(ev("g12-2-3-q5", cue).status, "correct");
  for (const cue of ["All in all", "In conclusion", "To sum up", "In short"]) assert.equal(ev("g12-2-3-q8", cue).status, "correct");
  for (const cue of ["In addition", "Moreover", "Furthermore"]) assert.equal(ev("g12-2-3-tr-2", cue).status, "correct");
  assert.equal(ev("g12-2-3-q2", "Indentation").status, "correct");
  assert.equal(ev("g12-2-3-q2", "Parallelism").errorCode, "g12-2-3-coherence-order-error");
});

test("g12-2-3 full session completes with remediation, both 6-step special cases, 3-axis retrieval, and pure LTR", () => {
  const { decisionBranches = [], comparisonRows } = G12_2_3_TOPIC.remediation;
  assert.equal(decisionBranches.length, 3);
  assert.equal(comparisonRows.length, 4);
  for (const b of decisionBranches) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const r of comparisonRows) assert.equal(PERSIAN_RE.test(r.leftFormulaEn + r.rightFormulaEn), false);
  for (const sc of G12_2_3_TOPIC.specialCases ?? []) {
    for (const c of sc.comparisons) assert.equal(PERSIAN_RE.test(c.generalEn + c.specialEn), false);
  }

  let s = createPracticeSession(G12_2_3_TOPIC);
  s = answerDiagnosticItem(s, "g12-2-3-diag-1", 0);
  s = answerDiagnosticItem(s, "g12-2-3-diag-2", 0);
  s = answerDiagnosticItem(s, "g12-2-3-diag-3", 0);
  s = completeDiagnosticPhase(s);

  const firstFive = [
    { rawInput: "Gold, a precious metal, is prized for two important features.", selectedOptionIndex: 0 },
    { rawInput: "Indentation" },
    { rawInput: "Concluding Sentence (جملهٔ نتیجه‌گیری)", selectedOptionIndex: 0 },
    { rawInput: "All in all, air pollution, heavy traffic and high cost of living are the reasons that I prefer not to live in Tehran.", selectedOptionIndex: 0 },
    { rawInput: "First of all" },
  ];
  for (const ans of firstFive) s = advancePracticeQueue(submitPracticeAnswer(s, G12_2_3_TOPIC, ans), G12_2_3_TOPIC);

  s = submitPracticeAnswer(s, G12_2_3_TOPIC, { rawInput: "First of all, gold has a lustrous beauty that is resistant to corrosion.", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g12-2-3-unity-violation-missed");
  s = submitPracticeAnswer(s, G12_2_3_TOPIC, { rawInput: "Another important characteristic of gold is its usefulness to industry and science.", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g12-2-3-ref-1": { rawInput: "Football is played with eleven players on each team around the world.", selectedOptionIndex: 0 },
    "g12-2-3-ref-2": { rawInput: "In conclusion, gold is useful and diamonds are also mined in South Africa.", selectedOptionIndex: 0 },
    "g12-2-3-q6": { rawInput: "Silver is also used to make spoons and forks in many factories.", selectedOptionIndex: 0 },
    "g12-2-3-q7": { rawInput: "Tehran has many old museums and delicious traditional restaurants for visitors.", selectedOptionIndex: 0 },
    "g12-2-3-q8": { rawInput: "All in all" },
    "g12-2-3-q9": { rawInput: "In conclusion, gold is treasured not only for its beauty but also for its utility.", selectedOptionIndex: 0 },
    "g12-2-3-q10": { rawInput: "There are three important qualities necessary in a good boss. The most important is fairness. The second important quality is leadership. Indeed, I would hire a boss with these characteristics." },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G12_2_3_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G12_2_3_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G12_2_3_TOPIC)?.id, "g12-2-3-sc-topic-pos-thesis");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_2_3_TOPIC);
  s = submitSpecialCaseAnswer(s, G12_2_3_TOPIC, { rawInput: "A Topic Sentence can ONLY appear as the first sentence and never in the middle or end.", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G12_2_3_TOPIC);
  for (const a of [
    { rawInput: "The most common place for a Topic Sentence is the start, though it may also appear in the middle or at the end.", selectedOptionIndex: 0 },
    { rawInput: "At the end of the introductory paragraph", selectedOptionIndex: 0 },
    { rawInput: "Indeed, I would hire a boss with these characteristics for myself.", selectedOptionIndex: 0 },
    { rawInput: "Thesis" },
  ]) s = submitSpecialCaseAnswer(s, G12_2_3_TOPIC, a);

  assert.equal(getActiveSpecialCase(s, G12_2_3_TOPIC)?.id, "g12-2-3-sc-unity-coherence");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_2_3_TOPIC);
  for (const a of [
    { rawInput: "Unity (پیوستگی)", selectedOptionIndex: 0 },
    { rawInput: "Adding a brand-new unrelated topic in the concluding sentence", selectedOptionIndex: 0 },
    { rawInput: "Using concrete examples, facts, and statistics with enough balanced supporting sentences", selectedOptionIndex: 0 },
    { rawInput: "parallelism" },
  ]) s = submitSpecialCaseAnswer(s, G12_2_3_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G12_2_3_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g12-2-3-ret-topic": "There are three important qualities necessary in a good boss.",
    "g12-2-3-ret-support": "First of all, gold has a lustrous beauty that is resistant to corrosion.",
    "g12-2-3-ret-conclude": "In conclusion, gold is treasured not only for its beauty but also for its utility.",
  }, G12_2_3_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));

  const files = [
    "topics/grade-12-topics.ts", "topics/g12-2-3-special-case-topic-pos-thesis.ts",
    "topics/g12-2-3-special-case-unity-coherence.ts", "topics/g12-2-3-rules.ts",
    "topics/g12-2-3-items-core.ts", "topics/g12-2-3-items-advanced.ts",
    "topics/g12-2-3-extra-items.ts", "topics/g12-2-3.ts", "__tests__/g12-2-3.test.ts",
  ];
  for (const f of files) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), "src/lib/grammar-practice", f), "utf8").split("\n").length;
    assert.ok(lines <= 185, `${f} has ${lines} lines (> 185)`);
  }
});
