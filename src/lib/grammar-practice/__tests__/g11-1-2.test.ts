import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-11/grammar";
import { QUESTIONS_LESSON_1 } from "../../../data/grade-11/questions-lesson-1";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G11_1_2_TOPIC } from "../topics/g11-1-2";

test("registry resolves all 11 vision-one topics + g11-1-1 + g11-1-2 and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-11", "g11-1-2"), true);
  assert.equal(getGrammarPracticeTopic("grade-11", "g11-1-2"), G11_1_2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 13);
  for (const k of ["vision-one:r1", "vision-one:l4-g3", "grade-11:g11-1-1", "grade-11:g11-1-2"]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("g11-1-2 covers 8 verbatim textbook quiz items, 11 textbook + 2 supplementary examples, and resolves linked IDs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g11-1-2");
  assert.ok(sourceLesson, "Expected g11-1-2 in src/data/grade-11/grammar.ts");
  const sourceText = JSON.stringify(sourceLesson.blocks);
  const textbookEx = G11_1_2_TOPIC.examples.filter((e) => e.origin === "textbook");
  assert.equal(textbookEx.length, 11);
  assert.equal(G11_1_2_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 2);
  for (const ex of textbookEx) {
    assert.ok(sourceText.includes(ex.en), `Textbook example not verbatim in source: ${ex.en}`);
  }

  const normalize = (s: string) => s.replace(/_{3,}/g, "___").trim();
  const allPool = [...G11_1_2_TOPIC.items, ...G11_1_2_TOPIC.reinforcementItems, ...G11_1_2_TOPIC.transferItems];
  const seeds = QUESTIONS_LESSON_1.filter((q) =>
    [
      "apples did you eat", "Gary works a lot", "birds in the sky", "Won't you buy",
      "water in the glass", "wonder how Jack is", "jar holds", "passengers on it now",
    ].some((k) => q.text.includes(k)),
  );
  assert.equal(seeds.length, 8);
  for (const seed of seeds) {
    const match = allPool.find((it) => it.origin === "textbook" && normalize(it.promptEn) === normalize(seed.text));
    assert.ok(match, `Missing verbatim Grade 11 seed: ${seed.text}`);
    assert.deepEqual(match.options, seed.options);
    assert.ok(match.acceptedAnswers.includes(seed.options[seed.answer]));
  }

  assert.equal(G11_1_2_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(G11_1_2_TOPIC.remediation.comparisonRows.length, 4);
  for (const item of G11_1_2_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(G11_1_2_TOPIC, item.transferItemId));
  }
  for (const id of G11_1_2_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(G11_1_2_TOPIC, id));
  }
});

test("all 5 g11-1-2 error codes fire accurately, equivalents pass, spelling stays separate, and q8 accepts with/without period", () => {
  const rules = G11_1_2_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 5);
  const item = (id: string) => findPracticeItemById(G11_1_2_TOPIC, id)!;
  const evalItem = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: item(id), rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(evalItem("g11-1-2-q1", "many / a little", 2).errorCode, "g11-1-2-countable-uncountable-quantifier-swap");
  assert.equal(evalItem("g11-1-2-q6", "much").errorCode, "g11-1-2-much-in-positive-or-a-lot-of-years");
  assert.equal(evalItem("g11-1-2-q6", "a lot").errorCode, "g11-1-2-a-lot-before-noun-or-a-lot-of-without-noun");
  assert.equal(evalItem("g11-1-2-q4", "many", 0).errorCode, "g11-1-2-few-vs-a-few-and-only-very-mismatch");
  assert.equal(evalItem("g11-1-2-ref-2", "have / a lot").errorCode, "g11-1-2-one-of-plural-verb-or-singular-noun");
  assert.equal(evalItem("g11-1-2-ref-2", "has / a lot of").errorCode, "g11-1-2-a-lot-before-noun-or-a-lot-of-without-noun");

  assert.equal(evalItem("g11-1-2-q6", "a lot of").status, "correct");
  assert.equal(evalItem("g11-1-2-q6", "lots of").status, "correct");
  assert.equal(evalItem("g11-1-2-q6", "plenty of").status, "correct");
  assert.equal(evalItem("g11-1-2-q6", "a lott of").status, "spelling-mistake");
  assert.equal(evalItem("g11-1-2-q6", "pleny of").status, "spelling-mistake");
  assert.equal(evalItem("g11-1-2-q8", "One of my best students has many story books.").status, "correct");
  assert.equal(evalItem("g11-1-2-q8", "One of my best students has many story books").status, "correct");
});

test("end-to-end grade-11:g11-1-2 session covers 3-branch/4-row remediation, 3 formats, BOTH 6-step special cases, and 4-trap retrieval", () => {
  let s = completeDiagnosticPhase(
    answerDiagnosticItem(answerDiagnosticItem(createPracticeSession(G11_1_2_TOPIC), "g11-1-2-diag-1", 0), "g11-1-2-diag-2", 0),
  );
  for (const ans of [
    { rawInput: "many / a few", selectedOptionIndex: 0 }, { rawInput: "any", selectedOptionIndex: 2 },
    { rawInput: "a lot of", selectedOptionIndex: 3 }, { rawInput: "a few", selectedOptionIndex: 2 },
    { rawInput: "little", selectedOptionIndex: 3 },
  ]) s = advancePracticeQueue(submitPracticeAnswer(s, G11_1_2_TOPIC, ans), G11_1_2_TOPIC);

  // Q6: 2 consecutive errors -> 3-branch/4-row remediation + 2 reinforcement items
  s = submitPracticeAnswer(s, G11_1_2_TOPIC, { rawInput: "much" });
  assert.equal(s.lastFeedback?.errorCode, "g11-1-2-much-in-positive-or-a-lot-of-years");
  s = submitPracticeAnswer(s, G11_1_2_TOPIC, { rawInput: "much" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g11-1-2-ref-1": { rawInput: "a little", selectedOptionIndex: 3 },
    "g11-1-2-ref-2": { rawInput: "has / a lot" },
    "g11-1-2-q6": { rawInput: "lots of" },
    "g11-1-2-q7": { rawInput: "a little / some", selectedOptionIndex: 0 },
    "g11-1-2-q8": { rawInput: "One of my best students has many story books." },
    "g11-1-2-tr-1": { rawInput: "are / has", selectedOptionIndex: 0 },
    "g11-1-2-tr-2": { rawInput: "a few months", selectedOptionIndex: 1 },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G11_1_2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G11_1_2_TOPIC);
  }

  // Special Case 1: 4 golden keys
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_1_2_TOPIC)?.id, "g11-1-2-sc-four-golden-keys");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_1_2_TOPIC);
  s = submitSpecialCaseAnswer(s, G11_1_2_TOPIC, { rawInput: "a lot of / a few / little / any", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G11_1_2_TOPIC);
  for (const a of [
    { rawInput: "many / a few / little / any", selectedOptionIndex: 0 },
    { rawInput: "a lot / a lot of", selectedOptionIndex: 0 }, { rawInput: "a little / any", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G11_1_2_TOPIC, a);

  // Special Case 2: 12 dual-meaning nouns (p. 28)
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_1_2_TOPIC)?.id, "g11-1-2-sc-dual-meaning-nouns");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_1_2_TOPIC);
  s = submitSpecialCaseAnswer(s, G11_1_2_TOPIC, { rawInput: "much / many", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G11_1_2_TOPIC);
  for (const a of [
    { rawInput: "many / much", selectedOptionIndex: 0 },
    { rawInput: "much / rooms", selectedOptionIndex: 0 }, { rawInput: "paper / papers / hair", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G11_1_2_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G11_1_2_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g11-1-2-ret-one-of": "One of my best students has many books.",
    "g11-1-2-ret-very-little": "Gary has very little time for his family.",
    "g11-1-2-ret-a-lot": "She studies a lot every evening.",
    "g11-1-2-ret-times": "I visited Shiraz many times, but I don't have much time this year.",
  }, G11_1_2_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 4);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 g11-1-2 files strictly obey raw-line ceilings, pure LTR formulas, and zero React/DOM imports", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/g11-1-2-special-case-keys.ts`, 135], [`${gp}topics/g11-1-2-special-case-dual.ts`, 135],
    [`${gp}topics/g11-1-2-rules.ts`, 165], [`${gp}topics/g11-1-2-items.ts`, 185],
    [`${gp}topics/g11-1-2-extra-items.ts`, 115], [`${gp}topics/g11-1-2.ts`, 165],
    [`${gp}topics/grade-11-topics.ts`, 15], [`${gp}registry.ts`, 50],
    [`${gp}__tests__/g11-1-2.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const persianRe = /[\u0600-\u06FF]/;
  for (const b of G11_1_2_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(persianRe.test(b.choiceEn) || persianRe.test(b.exampleEn), false);
  }
  for (const r of G11_1_2_TOPIC.remediation.comparisonRows) {
    assert.equal(persianRe.test(r.leftFormulaEn) || persianRe.test(r.rightFormulaEn), false);
  }
});
