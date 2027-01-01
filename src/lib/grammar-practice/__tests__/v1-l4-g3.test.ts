import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/vision-one/grammar";
import { GRAMMAR_LESSONS } from "../../../data/vision-one/questions-grammar-lessons";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { V1_L4_G3_TOPIC } from "../topics/v1-l4-g3";

test("registry resolves all 11 vision-one topics (r1..l4-g3) and keeps collocations:colloc-g-1 isolated", () => {
  assert.equal(hasGrammarPracticeTopic("vision-one", "l4-g3"), true);
  assert.equal(getGrammarPracticeTopic("vision-one", "l4-g3"), V1_L4_G3_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  for (const k of [
    "vision-one:r1", "vision-one:r2", "vision-one:l1-g1", "vision-one:l1-g2", "vision-one:l2-g1",
    "vision-one:l3-g1", "vision-one:l3-g2", "vision-one:l3-g3", "vision-one:l4-g1", "vision-one:l4-g2", "vision-one:l4-g3",
  ]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("l4-g3 covers all 4 Lesson 4 textbook items verbatim, separates textbook/supplementary examples, and resolves linked IDs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "l4-g3");
  assert.ok(sourceLesson, "Expected l4-g3 in src/data/vision-one/grammar.ts");
  const sourceText = JSON.stringify(sourceLesson.blocks);
  const textbookEx = V1_L4_G3_TOPIC.examples.filter((e) => e.origin === "textbook");
  assert.equal(textbookEx.length, 3);
  assert.equal(V1_L4_G3_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 4);
  for (const sentence of [
    "Reza is a hard worker. He works hard.",
    "The people of the town generously helped poor people.",
    "He could hardly walk.",
  ]) {
    assert.ok(sourceText.includes(sentence) && textbookEx.some((e) => e.en === sentence), `Missing: ${sentence}`);
  }

  const normalize = (s: string) => s.replace(/_{3,}/g, "___").trim();
  const lesson4AdverbSeeds = GRAMMAR_LESSONS.filter((q) => q.lesson === 4).slice(8, 12);
  assert.equal(lesson4AdverbSeeds.length, 4);
  for (const seed of lesson4AdverbSeeds) {
    const match = V1_L4_G3_TOPIC.items.find((it) => it.origin === "textbook" && normalize(it.promptEn) === normalize(seed.text));
    assert.ok(match, `Missing verbatim Lesson 4 textbook item: ${seed.text}`);
    assert.deepEqual(match.options, seed.options);
    assert.ok(match.acceptedAnswers.includes(seed.options[seed.answer]));
  }

  assert.equal(V1_L4_G3_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(V1_L4_G3_TOPIC.remediation.comparisonRows.length, 3);
  for (const item of V1_L4_G3_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(V1_L4_G3_TOPIC, item.transferItemId));
  }
  for (const id of V1_L4_G3_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(V1_L4_G3_TOPIC, id));
  }
});

test("all 5 l4-g3 error codes fire accurately, spelling stays separate, and q8 accepts both valid placements", () => {
  const rules = V1_L4_G3_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 5);
  const item = (id: string) => findPracticeItemById(V1_L4_G3_TOPIC, id)!;
  const evalItem = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: item(id), rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(evalItem("v1-l4-g3-q1", "good", 0).errorCode, "l4g3-adj-instead-of-adverb");
  assert.equal(evalItem("v1-l4-g3-q7", "fastly", 2).errorCode, "l4g3-regularized-irregular-adverb");
  assert.equal(evalItem("v1-l4-g3-q5", "happyly").errorCode, "l4g3-ly-spelling-rule");
  assert.equal(evalItem("v1-l4-g3-q6", "comfortablely").errorCode, "l4g3-ly-spelling-rule");
  assert.equal(evalItem("v1-l4-g3-q8", "The people of the town helped generously poor people.").errorCode, "l4g3-adverb-between-verb-and-object");
  assert.equal(evalItem("v1-l4-g3-ref-2", "well / deliciously", 1).errorCode, "l4g3-adverb-after-linking-verb");

  assert.equal(evalItem("v1-l4-g3-q5", "happpily").status, "spelling-mistake");
  assert.equal(evalItem("v1-l4-g3-q6", "comfortabyl").status, "spelling-mistake");
  assert.equal(evalItem("v1-l4-g3-q8", "The people of the town generously helped poor people.").status, "correct");
  assert.equal(evalItem("v1-l4-g3-q8", "The people of the town helped poor people generously.").status, "correct");
  assert.equal(evalItem("v1-l4-g3-q8", "The people of the town helped poor people generously").status, "correct");
});

test("end-to-end vision-one:l4-g3 session covers 3-branch remediation, 3 formats, both 6-step special cases, and 2-sentence retrieval", () => {
  let s = completeDiagnosticPhase(
    answerDiagnosticItem(answerDiagnosticItem(createPracticeSession(V1_L4_G3_TOPIC), "v1-l4-g3-diag-1", 0), "v1-l4-g3-diag-2", 0),
  );
  for (const ans of [
    { rawInput: "well", selectedOptionIndex: 1 }, { rawInput: "fast", selectedOptionIndex: 0 },
    { rawInput: "hard", selectedOptionIndex: 3 }, { rawInput: "politely", selectedOptionIndex: 2 },
    { rawInput: "happily" },
  ]) s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G3_TOPIC, ans), V1_L4_G3_TOPIC);

  // Q6: 2 consecutive -ly spelling errors -> 3-branch/3-row remediation + 2 reinforcement items
  s = submitPracticeAnswer(s, V1_L4_G3_TOPIC, { rawInput: "comfortablely" });
  assert.equal(s.lastFeedback?.errorCode, "l4g3-ly-spelling-rule");
  s = submitPracticeAnswer(s, V1_L4_G3_TOPIC, { rawInput: "comfortablely" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "v1-l4-g3-ref-1": { rawInput: "scientifically" },
    "v1-l4-g3-ref-2": { rawInput: "good / delicious", selectedOptionIndex: 0 },
    "v1-l4-g3-q6": { rawInput: "comfortably" },
    "v1-l4-g3-q7": { rawInput: "hardly", selectedOptionIndex: 0 },
    "v1-l4-g3-q8": { rawInput: "The people of the town generously helped poor people." },
    "v1-l4-g3-tr-1": { rawInput: "friendly / politely", selectedOptionIndex: 0 },
    "v1-l4-g3-tr-2": { rawInput: "She speaks English well.", selectedOptionIndex: 0 },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, V1_L4_G3_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, V1_L4_G3_TOPIC);
  }

  // Special case 1 & 2 (both 6-step cycles)
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, V1_L4_G3_TOPIC)?.id, "v1-l4-g3-sc-irregular-traps");
  assert.equal(checkCompletionCriteria(s, V1_L4_G3_TOPIC).isComplete, false);
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L4_G3_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L4_G3_TOPIC, { rawInput: "hard", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L4_G3_TOPIC);
  for (const a of [
    { rawInput: "hardly", selectedOptionIndex: 0 }, { rawInput: "hard / well", selectedOptionIndex: 0 },
    { rawInput: "lately / late", selectedOptionIndex: 0 }, { rawInput: "friendly / politely", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, V1_L4_G3_TOPIC, a);

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, V1_L4_G3_TOPIC)?.id, "v1-l4-g3-sc-linking-position");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L4_G3_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L4_G3_TOPIC, { rawInput: "deliciously", selectedOptionIndex: 2 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L4_G3_TOPIC);
  for (const a of [
    { rawInput: "good", selectedOptionIndex: 0 }, { rawInput: "She speaks English well.", selectedOptionIndex: 0 },
    { rawInput: "happy", selectedOptionIndex: 0 }, { rawInput: "Ali answered all the questions politely." },
  ]) s = submitSpecialCaseAnswer(s, V1_L4_G3_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.deepEqual(s.specialCase.passedIds, ["v1-l4-g3-sc-irregular-traps", "v1-l4-g3-sc-linking-position"]);
  assert.equal(s.correctFormats.length, 3);

  const ret = checkRetrievalSubmission(
    { "l4g3-ret-irregular": "My sister speaks English well.", "l4g3-ret-linking": "The soup smells delicious today." },
    V1_L4_G3_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 v1-l4-g3 files strictly obey roadmap raw-line ceilings, pure LTR formulas, and zero React/DOM imports", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/v1-l4-g3-special-cases.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l4-g3-rules.ts", 165],
    ["src/lib/grammar-practice/topics/v1-l4-g3-items.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l4-g3-extra-items.ts", 100],
    ["src/lib/grammar-practice/topics/v1-l4-g3.ts", 155],
    ["src/lib/grammar-practice/registry.ts", 50],
    ["src/lib/grammar-practice/__tests__/v1-l4-g3.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const persianRe = /[\u0600-\u06FF]/;
  for (const b of V1_L4_G3_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(persianRe.test(b.choiceEn), false);
    assert.equal(persianRe.test(b.exampleEn), false);
  }
  for (const r of V1_L4_G3_TOPIC.remediation.comparisonRows) {
    assert.equal(persianRe.test(r.leftFormulaEn), false);
    assert.equal(persianRe.test(r.rightFormulaEn), false);
  }
});
