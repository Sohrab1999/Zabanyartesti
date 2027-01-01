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
import { G12_3_2_TOPIC } from "../topics/g12-3-2";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 29 topics (all 9/9 Grade 12), mounts Lesson 3 g12-3-2, and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-12", "g12-3-2"), true);
  assert.equal(getGrammarPracticeTopic("grade-12", "g12-3-2"), G12_3_2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 29);
  for (const id of ["g12-1-1", "g12-1-2", "g12-1-3", "g12-1-4", "g12-2-1", "g12-2-2", "g12-2-3", "g12-3-1", "g12-3-2"]) {
    assert.ok(keys.includes(`grade-12:${id}`));
  }
  const lesson3 = GRAMMAR_LESSON_LIST.filter((l) => l.lesson === 3).map((l) => l.id);
  assert.deepEqual(lesson3, ["g12-3-1", "g12-3-2"]);
});

test("g12-3-2 guards L56 & L65 errata, fabricates zero proverbs, and matches 7 authentic Lesson 3 + Khordad 1401 MCQs verbatim", () => {
  const serialized = JSON.stringify(G12_3_2_TOPIC);
  assert.equal(serialized.includes("having lessons for another two hours"), false);
  assert.equal(serialized.includes("before leaving the restaurant"), false);
  for (const proverb of ["actions speak louder", "practice makes perfect", "better late than never", "early bird", "out of sight"]) {
    assert.equal(serialized.toLowerCase().includes(proverb), false);
  }

  const allMcqs = [...G12_3_2_TOPIC.items, ...G12_3_2_TOPIC.transferItems].filter((i) => i.format === "mcq");
  const l3ByText = new Map(QUESTIONS_LESSON_3.filter((q) => q.category === "grammar").map((q) => [q.text, q]));
  const compByText = new Map(QUESTIONS_COMPREHENSIVE.filter((q) => q.category === "grammar").map((q) => [q.text, q]));
  const expectedL3 = [
    "Some useful information on how to use this dictionary ________ at the beginning of the book.",
    "You really ________ TV too much because it may have harmful effects on your vision.",
    "I believe that this discussion ________ an end to before something serious happens.",
    "Recently, an experiment________ on bacteria to discover the probable role of harmful bacteria in causing some diseases.",
    "I have heard that a new house ________ next to ours next year.",
    "I believe more apartments must ________ to the workers.",
  ];
  let matched = 0;
  for (const txt of expectedL3) {
    const src = l3ByText.get(txt);
    const item = allMcqs.find((i) => i.promptEn === txt);
    assert.ok(src && item, `Missing L3 MCQ: ${txt}`);
    assert.deepEqual(item.options, src.options);
    assert.equal(item.acceptedAnswers[0], src.options[src.answer]);
    matched += 1;
  }
  const khordadTxt = "A: This summer is really hot and lots of animals are in danger. B: Something ________ about global warming, or some types of animals will die out.";
  const khordadSrc = compByText.get(khordadTxt);
  const khordadItem = allMcqs.find((i) => i.promptEn === khordadTxt);
  assert.ok(khordadSrc && khordadItem);
  assert.deepEqual(khordadItem.options, khordadSrc.options);
  assert.equal(khordadItem.acceptedAnswers[0], khordadSrc.options[khordadSrc.answer]);
  assert.equal(matched + 1, 7);
});

test("g12-3-2 covers all 4 upstream error codes and open contraction equivalents", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) => {
    const item = findPracticeItemById(G12_3_2_TOPIC, id)!;
    return evaluatePracticeAnswer({ item, topicErrorRules: G12_3_2_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });
  };
  assert.equal(ev("g12-3-2-q1", "must found", 1).errorCode, "g12-3-2-missing-be");
  assert.equal(ev("g12-3-2-q8", "be built and give", 1).errorCode, "g12-3-2-v1-instead-of-pp");
  assert.equal(ev("g12-3-2-q2", "must do", 0).errorCode, "g12-3-2-active-for-passive");
  assert.equal(ev("g12-3-2-q7", "can be put", 0).errorCode, "g12-3-2-wrong-modal-meaning");

  for (const a of ["must not be wasted", "mustn't be wasted", "shouldn't be wasted"]) {
    assert.equal(ev("g12-3-2-q5", a).status, "correct");
  }
  for (const a of ["cannot be thrown", "can't be thrown", "can not be thrown"]) {
    assert.equal(ev("g12-3-2-ref-2", a).status, "correct");
  }
});

test("g12-3-2 full session completes with remediation, both 6-step special cases, 3-axis retrieval, and pure LTR", () => {
  const { decisionBranches = [], comparisonRows } = G12_3_2_TOPIC.remediation;
  assert.equal(decisionBranches.length, 3);
  assert.equal(comparisonRows.length, 4);
  for (const b of decisionBranches) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const r of comparisonRows) assert.equal(PERSIAN_RE.test(r.leftFormulaEn + r.rightFormulaEn), false);
  for (const sc of G12_3_2_TOPIC.specialCases ?? []) {
    for (const c of sc.comparisons) assert.equal(PERSIAN_RE.test(c.generalEn + c.specialEn), false);
  }

  let s = createPracticeSession(G12_3_2_TOPIC);
  for (const d of G12_3_2_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  const firstFive = [
    { rawInput: "can be found", selectedOptionIndex: 3 },
    { rawInput: "should be done", selectedOptionIndex: 2 },
    { rawInput: "should not watch", selectedOptionIndex: 2 },
    { rawInput: "should be called" },
    { rawInput: "mustn't be wasted" },
  ];
  for (const ans of firstFive) s = advancePracticeQueue(submitPracticeAnswer(s, G12_3_2_TOPIC, ans), G12_3_2_TOPIC);

  s = submitPracticeAnswer(s, G12_3_2_TOPIC, { rawInput: "The parents should called by the principal.", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g12-3-2-missing-be");
  s = submitPracticeAnswer(s, G12_3_2_TOPIC, { rawInput: "Some useful information must found in this dictionary.", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g12-3-2-ref-1": { rawInput: "can be found" },
    "g12-3-2-ref-2": { rawInput: "can't be thrown" },
    "g12-3-2-q6": { rawInput: "Solar panels can be installed on the roofs of houses.", selectedOptionIndex: 2 },
    "g12-3-2-q7": { rawInput: "must be put", selectedOptionIndex: 1 },
    "g12-3-2-q8": { rawInput: "be built and given", selectedOptionIndex: 0 },
    "g12-3-2-q9": { rawInput: "is going to be built", selectedOptionIndex: 2 },
    "g12-3-2-q10": { rawInput: "More apartments must be built and given to the workers." },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G12_3_2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G12_3_2_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G12_3_2_TOPIC)?.id, "g12-3-2-sc-parallel-phrasal");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_3_2_TOPIC);
  s = submitSpecialCaseAnswer(s, G12_3_2_TOPIC, { rawInput: "The rooms must be cleaned and paint.", selectedOptionIndex: 0 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G12_3_2_TOPIC);
  for (const a of [
    { rawInput: "The rooms must be cleaned and painted.", selectedOptionIndex: 1 },
    { rawInput: "should be collected and recycled" },
    { rawInput: "must be put an end to" },
    { rawInput: "be repaired and reopened", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G12_3_2_TOPIC, a);

  assert.equal(getActiveSpecialCase(s, G12_3_2_TOPIC)?.id, "g12-3-2-sc-have-to-contrast");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_3_2_TOPIC);
  for (const a of [
    { rawInput: "had to be repaired", selectedOptionIndex: 2 },
    { rawInput: "has to be checked" },
    { rawInput: "Should the parents be called" },
    { rawInput: "You should not watch TV too much.", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G12_3_2_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G12_3_2_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g12-3-2-ret-core": "Something should be done about global warming right now.",
    "g12-3-2-ret-parallel": "More apartments must be built and given to the workers.",
    "g12-3-2-ret-haveto": "Should the parents be called by the principal today?",
  }, G12_3_2_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));

  const files = [
    "topics/grade-12-topics.ts", "topics/g12-3-2-special-case-parallel-phrasal.ts",
    "topics/g12-3-2-special-case-have-to-active-contrast.ts", "topics/g12-3-2-rules.ts",
    "topics/g12-3-2-items-core.ts", "topics/g12-3-2-items-advanced.ts",
    "topics/g12-3-2-extra-items.ts", "topics/g12-3-2.ts", "__tests__/g12-3-2.test.ts",
  ];
  for (const f of files) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), "src/lib/grammar-practice", f), "utf8").split("\n").length;
    assert.ok(lines <= 185, `${f} has ${lines} lines (> 185)`);
  }
});
