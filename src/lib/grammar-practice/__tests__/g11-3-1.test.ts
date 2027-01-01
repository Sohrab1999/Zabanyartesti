import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-11/grammar";
import { QUESTIONS_COMPREHENSIVE } from "../../../data/grade-11/questions-comprehensive";
import { QUESTIONS_LESSON_3 } from "../../../data/grade-11/questions-lesson-3";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G11_3_1_TOPIC } from "../topics/g11-3-1";

test("registry resolves all 18 topics (11 vision-one + 7 grade-11, starting Lesson 3) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-11", "g11-3-1"), true);
  assert.equal(getGrammarPracticeTopic("grade-11", "g11-3-1"), G11_3_1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 18);
  for (const k of ["vision-one:r1", "vision-one:l4-g3", "grade-11:g11-1-1", "grade-11:g11-2-3", "grade-11:g11-3-1"]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("g11-3-1 matches 8 verbatim grammar examples, all 8 authentic source seeds (L49..L68, C43, C53), and linked IDs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g11-3-1");
  assert.ok(sourceLesson, "Expected g11-3-1 in src/data/grade-11/grammar.ts");
  const sourceText = JSON.stringify(sourceLesson.blocks);
  const textbookEx = G11_3_1_TOPIC.examples.filter((e) => e.origin === "textbook");
  assert.equal(textbookEx.length, 8);
  assert.equal(G11_3_1_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 4);
  for (const ex of textbookEx) assert.ok(sourceText.includes(ex.en), `Not verbatim in source: ${ex.en}`);

  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  const allPool = [
    ...G11_3_1_TOPIC.items, ...G11_3_1_TOPIC.reinforcementItems, ...G11_3_1_TOPIC.transferItems,
    ...(G11_3_1_TOPIC.specialCases ?? []).flatMap((sc) => sc.consolidationItems),
  ];
  const mcqSeeds = [
    QUESTIONS_LESSON_3.find((q) => q.text.includes("more than 100 dollars"))!,
    QUESTIONS_LESSON_3.find((q) => q.text.includes("left my watch at your house"))!,
    QUESTIONS_LESSON_3.find((q) => q.text.includes("everything will be fine"))!,
    QUESTIONS_LESSON_3.find((q) => q.text.includes("have a picnic tomorrow"))!,
    QUESTIONS_LESSON_3.find((q) => q.text.includes("air will be clean if people"))!,
    QUESTIONS_LESSON_3.find((q) => q.text.includes("Kate is going to miss the bus"))!,
  ];
  assert.equal(mcqSeeds.filter(Boolean).length, 6);
  for (const seed of mcqSeeds) {
    const match = allPool.find((it) => it.origin === "textbook" && norm(it.promptEn) === norm(seed.text));
    assert.ok(match, `Missing verbatim seed: ${seed.text}`);
    assert.deepEqual(match.options, seed.options);
    assert.ok(match.acceptedAnswers.includes(seed.options[seed.answer]!));
  }
  const c53 = QUESTIONS_COMPREHENSIVE.find((q) => q.text.includes("Ali will get a prize"))!;
  const q3 = findPracticeItemById(G11_3_1_TOPIC, "g11-3-1-q3")!;
  assert.ok(q3.acceptedAnswers.includes(c53.options[c53.answer]!));
  const c43 = QUESTIONS_COMPREHENSIVE.find((q) => q.text.includes("What will you do if you have time?"))!;
  const tr2 = findPracticeItemById(G11_3_1_TOPIC, "g11-3-1-tr-2")!;
  assert.ok(tr2.acceptedAnswers.includes(c43.options[c43.answer]!));

  assert.equal(G11_3_1_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(G11_3_1_TOPIC.remediation.comparisonRows.length, 4);
  for (const item of G11_3_1_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(G11_3_1_TOPIC, item.transferItemId));
  }
  for (const id of G11_3_1_TOPIC.remediation.reinforcementItemIds) assert.ok(findPracticeItemById(G11_3_1_TOPIC, id));
});

test("all 5 g11-3-1 error codes fire accurately, q3/q6 separate spelling typos, and q8 accepts with/without ?", () => {
  const rules = G11_3_1_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 5);
  const evalItem = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G11_3_1_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(evalItem("g11-3-1-q1", "will buy", 2).errorCode, "g11-3-1-will-in-if-clause");
  assert.equal(evalItem("g11-3-1-q4", "had gone", 0).errorCode, "g11-3-1-would-in-main-clause");

  assert.equal(evalItem("g11-3-1-q3", "answers").status, "correct");
  assert.equal(evalItem("g11-3-1-q3", "answer").errorCode, "g11-3-1-missing-third-person-s");
  assert.equal(evalItem("g11-3-1-q3", "will answer").errorCode, "g11-3-1-will-in-if-clause");
  assert.equal(evalItem("g11-3-1-q3", "answrs").status, "spelling-mistake");

  assert.equal(evalItem("g11-3-1-q6", "rains").status, "correct");
  assert.equal(evalItem("g11-3-1-q6", "will rain").errorCode, "g11-3-1-will-in-if-clause");
  assert.equal(evalItem("g11-3-1-q6", "rain").errorCode, "g11-3-1-missing-third-person-s");
  assert.equal(evalItem("g11-3-1-q6", "raims").status, "spelling-mistake");

  assert.equal(evalItem("g11-3-1-q7", "if you study more.").status, "correct");
  assert.equal(evalItem("g11-3-1-q7", "if you study more").status, "correct");
  assert.equal(evalItem("g11-3-1-q7", ", if you study more").errorCode, "g11-3-1-comma-error");

  assert.equal(evalItem("g11-3-1-q8", "Will you stay home if it rains in the afternoon?").status, "correct");
  assert.equal(evalItem("g11-3-1-q8", "Will you stay home if it rains in the afternoon").status, "correct");
  assert.equal(evalItem("g11-3-1-q8", "If it rains in the afternoon will you stay home?").errorCode, "g11-3-1-question-on-if-clause");
});

test("end-to-end grade-11:g11-3-1 session covers diagnostic, remediation, 3 formats, 2 special cases, and 3-part retrieval", () => {
  let s = createPracticeSession(G11_3_1_TOPIC);
  for (const id of ["g11-3-1-diag-1", "g11-3-1-diag-2", "g11-3-1-diag-3"]) s = answerDiagnosticItem(s, id, 0);
  s = completeDiagnosticPhase(s);
  for (const ans of [
    { rawInput: "buy", selectedOptionIndex: 1 }, { rawInput: "find", selectedOptionIndex: 1 },
    { rawInput: "answers" }, { rawInput: "are going", selectedOptionIndex: 3 },
    { rawInput: "there is / I'll call", selectedOptionIndex: 0 },
  ]) s = advancePracticeQueue(submitPracticeAnswer(s, G11_3_1_TOPIC, ans), G11_3_1_TOPIC);

  s = submitPracticeAnswer(s, G11_3_1_TOPIC, { rawInput: "will rain" });
  assert.equal(s.lastFeedback?.errorCode, "g11-3-1-will-in-if-clause");
  s = submitPracticeAnswer(s, G11_3_1_TOPIC, { rawInput: "will rain" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g11-3-1-ref-1": { rawInput: "studies", selectedOptionIndex: 0 },
    "g11-3-1-ref-2": { rawInput: "wins", selectedOptionIndex: 0 },
    "g11-3-1-q6": { rawInput: "rains" },
    "g11-3-1-q7": { rawInput: "if you study more." },
    "g11-3-1-q8": { rawInput: "Will you stay home if it rains in the afternoon?" },
  };
  for (let i = 0; i < 8 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G11_3_1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G11_3_1_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_3_1_TOPIC)?.id, "g11-3-1-sc-main-and-if-variants");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_3_1_TOPIC);
  for (const a of [
    { rawInput: "If you are studying right now, I won't disturb you.", selectedOptionIndex: 0 },
    { rawInput: "answer" }, { rawInput: "have finished" },
  ]) s = submitSpecialCaseAnswer(s, G11_3_1_TOPIC, a);

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_3_1_TOPIC)?.id, "g11-3-1-sc-clause-swap-and-questions");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_3_1_TOPIC);
  s = submitSpecialCaseAnswer(s, G11_3_1_TOPIC, { rawInput: "wrong", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G11_3_1_TOPIC);
  for (const a of [
    { rawInput: "Will you stay home if it rains in the afternoon?", selectedOptionIndex: 0 },
    { rawInput: "stop driving their own cars", selectedOptionIndex: 3 }, { rawInput: "doesn't", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G11_3_1_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G11_3_1_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g11-3-1-ret-basic": "You will learn a lot if you study more.",
    "g11-3-1-ret-main-variants": "If he comes here, tell him that I am not at home.",
    "g11-3-1-ret-if-question": "Will you stay home if it rains in the afternoon?",
  }, G11_3_1_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 g11-3-1 files obey raw-line caps, pure LTR formulas, and zero React/DOM imports", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/g11-3-1-special-case-variants.ts`, 145], [`${gp}topics/g11-3-1-special-case-order-question.ts`, 145],
    [`${gp}topics/g11-3-1-rules.ts`, 165], [`${gp}topics/g11-3-1-items.ts`, 185],
    [`${gp}topics/g11-3-1-extra-items.ts`, 115], [`${gp}topics/g11-3-1.ts`, 165],
    [`${gp}topics/grade-11-topics.ts`, 15], [`${gp}registry.ts`, 50], [`${gp}__tests__/g11-3-1.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const fa = /[\u0600-\u06FF]/;
  for (const b of G11_3_1_TOPIC.remediation.decisionBranches ?? []) assert.equal(fa.test(b.choiceEn) || fa.test(b.exampleEn), false);
  for (const r of G11_3_1_TOPIC.remediation.comparisonRows) assert.equal(fa.test(r.leftFormulaEn) || fa.test(r.rightFormulaEn), false);
});
