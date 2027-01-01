import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/vision-one/grammar";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { V1_L4_G1_TOPIC } from "../topics/v1-l4-g1";

test("registry resolves vision-one:l4-g1 alongside prior topics and keeps collocations:colloc-g-1 isolated", () => {
  assert.equal(hasGrammarPracticeTopic("vision-one", "l4-g1"), true);
  assert.equal(getGrammarPracticeTopic("vision-one", "l4-g1"), V1_L4_G1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  for (const k of [
    "vision-one:r1", "vision-one:r2", "vision-one:l1-g1", "vision-one:l1-g2",
    "vision-one:l2-g1", "vision-one:l3-g1", "vision-one:l3-g2", "vision-one:l3-g3", "vision-one:l4-g1",
  ]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("l4-g1 matches all 5 textbook examples verbatim, separates 4 supplementary examples, and resolves linked IDs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "l4-g1");
  assert.ok(sourceLesson, "Expected l4-g1 in src/data/vision-one/grammar.ts");
  const examplesBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  const noteTexts = sourceLesson.blocks.filter((b) => b.kind === "note").map((b) => b.text ?? "").join(" ");
  const sourceEnSet = new Set((examplesBlock?.items ?? []).map((item) => item.en));

  const textbook = V1_L4_G1_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementary = V1_L4_G1_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.equal(textbook.length, 5);
  assert.equal(supplementary.length, 4);
  for (const ex of textbook) {
    assert.ok(sourceEnSet.has(ex.en) || noteTexts.includes(ex.en), `Textbook example not verbatim: ${ex.en}`);
  }

  assert.equal(V1_L4_G1_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(V1_L4_G1_TOPIC.remediation.comparisonRows.length, 3);
  for (const item of V1_L4_G1_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(V1_L4_G1_TOPIC, item.transferItemId));
  }
  for (const id of V1_L4_G1_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(V1_L4_G1_TOPIC, id));
  }
});

test("all 4 l4-g1 error codes fire accurately on real items, equivalents pass, and spelling stays separate", () => {
  const rules = V1_L4_G1_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 4);
  const q1 = findPracticeItemById(V1_L4_G1_TOPIC, "v1-l4-g1-q1")!;
  const q5 = findPracticeItemById(V1_L4_G1_TOPIC, "v1-l4-g1-q5")!;
  const q6 = findPracticeItemById(V1_L4_G1_TOPIC, "v1-l4-g1-q6")!;
  const q7 = findPracticeItemById(V1_L4_G1_TOPIC, "v1-l4-g1-q7")!;
  const q8 = findPracticeItemById(V1_L4_G1_TOPIC, "v1-l4-g1-q8")!;
  const sc1Diag = V1_L4_G1_TOPIC.specialCases![0].diagnosticItem;
  const sc1C2 = V1_L4_G1_TOPIC.specialCases![0].consolidationItems[1];

  assert.equal(evaluatePracticeAnswer({ item: q1, rawInput: "can", selectedOptionIndex: 2, topicErrorRules: rules }).errorCode, "l4g1-function-mismatch");
  assert.equal(evaluatePracticeAnswer({ item: q5, rawInput: "may is", topicErrorRules: rules }).errorCode, "l4g1-to-or-inflection-after-modal");
  assert.equal(evaluatePracticeAnswer({ item: q7, rawInput: "mustn't be", topicErrorRules: rules }).errorCode, "l4g1-mustnt-instead-of-cant-deduction");
  assert.equal(evaluatePracticeAnswer({ item: sc1Diag, rawInput: "didn't had to", topicErrorRules: rules }).errorCode, "l4g1-have-to-auxiliary-error");

  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "must not", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q7, rawInput: "cannot be", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: sc1Diag, rawInput: "did not have to", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: sc1C2, rawInput: "does not have to", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q8, rawInput: "Did he have to wake up early", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "mustntt", topicErrorRules: rules }).status, "spelling-mistake");
  assert.equal(evaluatePracticeAnswer({ item: q7, rawInput: "canot be", topicErrorRules: rules }).status, "spelling-mistake");
});

test("end-to-end vision-one:l4-g1 session covers 3-branch remediation, 3 formats, BOTH special cases, and 3-sentence retrieval", () => {
  let s = createPracticeSession(V1_L4_G1_TOPIC);
  s = answerDiagnosticItem(s, "v1-l4-g1-diag-1", 0);
  s = answerDiagnosticItem(s, "v1-l4-g1-diag-2", 0);
  s = completeDiagnosticPhase(s);

  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G1_TOPIC, { rawInput: "could", selectedOptionIndex: 3 }), V1_L4_G1_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G1_TOPIC, { rawInput: "may", selectedOptionIndex: 2 }), V1_L4_G1_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G1_TOPIC, { rawInput: "should", selectedOptionIndex: 2 }), V1_L4_G1_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G1_TOPIC, { rawInput: "must", selectedOptionIndex: 1 }), V1_L4_G1_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G1_TOPIC, { rawInput: "may be" }), V1_L4_G1_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G1_TOPIC, { rawInput: "mustn't" }), V1_L4_G1_TOPIC);

  // Q7: 2 consecutive mustn't be errors -> trigger 3-branch / 3-row remediation + 2 reinforcement items
  s = submitPracticeAnswer(s, V1_L4_G1_TOPIC, { rawInput: "mustn't be" });
  assert.equal(s.lastFeedback?.errorCode, "l4g1-mustnt-instead-of-cant-deduction");
  s = submitPracticeAnswer(s, V1_L4_G1_TOPIC, { rawInput: "mustn't be" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "v1-l4-g1-ref-1": { rawInput: "can't", selectedOptionIndex: 0 },
    "v1-l4-g1-ref-2": { rawInput: "doesn't have to" },
    "v1-l4-g1-q7": { rawInput: "can't be" },
    "v1-l4-g1-q8": { rawInput: "Did he have to wake up early?" },
    "v1-l4-g1-tr-1": { rawInput: "may", selectedOptionIndex: 2 },
    "v1-l4-g1-tr-2": { rawInput: "Can", selectedOptionIndex: 3 },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, V1_L4_G1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, V1_L4_G1_TOPIC);
  }

  // Special Case 1: have to / has to / had to with do/does/did
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, V1_L4_G1_TOPIC)?.id, "v1-l4-g1-sc-have-to");
  assert.equal(checkCompletionCriteria(s, V1_L4_G1_TOPIC).isComplete, false);
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L4_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L4_G1_TOPIC, { rawInput: "didn't had to" });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L4_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L4_G1_TOPIC, { rawInput: "didn't have to" });
  s = submitSpecialCaseAnswer(s, V1_L4_G1_TOPIC, { rawInput: "have to" });
  s = submitSpecialCaseAnswer(s, V1_L4_G1_TOPIC, { rawInput: "doesn't have to" });

  // Special Case 2: negative logical deduction can't + bare be
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, V1_L4_G1_TOPIC)?.id, "v1-l4-g1-sc-deduction-be");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L4_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L4_G1_TOPIC, { rawInput: "mustn't", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L4_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L4_G1_TOPIC, { rawInput: "can't", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L4_G1_TOPIC, { rawInput: "may be", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L4_G1_TOPIC, { rawInput: "mustn't", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L4_G1_TOPIC, { rawInput: "doesn't have to", selectedOptionIndex: 0 });

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.deepEqual(s.specialCase.passedIds, ["v1-l4-g1-sc-have-to", "v1-l4-g1-sc-deduction-be"]);
  assert.equal(s.correctFormats.length, 3);

  const ret = checkRetrievalSubmission(
    {
      "l4g1-ret-should": "You should see a doctor today.",
      "l4g1-ret-cant-be": "You can't be hungry right now.",
      "l4g1-ret-did-have-to": "Did he have to wake up early yesterday?",
    },
    V1_L4_G1_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 v1-l4-g1 files strictly obey roadmap raw-line ceilings and pure LTR remediation formulas", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/v1-l4-g1-special-cases.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l4-g1-rules.ts", 175],
    ["src/lib/grammar-practice/topics/v1-l4-g1-items.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l4-g1-extra-items.ts", 115],
    ["src/lib/grammar-practice/topics/v1-l4-g1.ts", 155],
    ["src/lib/grammar-practice/registry.ts", 65],
    ["src/lib/grammar-practice/__tests__/v1-l4-g1.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
  }
  const persianRe = /[\u0600-\u06FF]/;
  for (const b of V1_L4_G1_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(persianRe.test(b.choiceEn), false, `choiceEn must be pure LTR: ${b.choiceEn}`);
    assert.equal(persianRe.test(b.exampleEn), false, `exampleEn must be pure LTR: ${b.exampleEn}`);
  }
  for (const r of V1_L4_G1_TOPIC.remediation.comparisonRows) {
    assert.equal(persianRe.test(r.leftFormulaEn), false);
    assert.equal(persianRe.test(r.rightFormulaEn), false);
  }
});
