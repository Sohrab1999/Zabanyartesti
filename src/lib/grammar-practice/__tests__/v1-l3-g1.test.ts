import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation,
  advancePracticeQueue,
  advanceSpecialCaseStep,
  answerDiagnosticItem,
  checkCompletionCriteria,
  completeDiagnosticPhase,
  createPracticeSession,
  findPracticeItemById,
  getActiveSpecialCase,
  submitPracticeAnswer,
  submitSpecialCaseAnswer,
} from "../session-engine";
import { V1_L3_G1_TOPIC } from "../topics/v1-l3-g1";

test("registry resolves vision-one:l3-g1 alongside prior topics and keeps collocations:colloc-g-1 isolated", () => {
  assert.equal(hasGrammarPracticeTopic("vision-one", "l3-g1"), true);
  assert.equal(getGrammarPracticeTopic("vision-one", "l3-g1"), V1_L3_G1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  for (const k of ["vision-one:r1", "vision-one:r2", "vision-one:l1-g1", "vision-one:l1-g2", "vision-one:l2-g1", "vision-one:l3-g1"]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("l3-g1 matches 5 textbook examples verbatim, separates 3 supplementary examples, and resolves all linked IDs", () => {
  const textbook = V1_L3_G1_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementary = V1_L3_G1_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.deepEqual(
    textbook.map((e) => e.en),
    [
      "When the phone rang, she was writing a letter.",
      "While John was sleeping, someone stole his car.",
      "While my mother was cooking, I was studying.",
      "She was cleaning her room when somebody knocked at the door.",
      "This time last year we were visiting Spain.",
    ],
  );
  assert.equal(supplementary.length, 3);
  assert.equal(V1_L3_G1_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(V1_L3_G1_TOPIC.remediation.comparisonRows.length, 3);
  assert.equal(V1_L3_G1_TOPIC.remediation.referenceAction?.viewId, "verbs");
  for (const item of V1_L3_G1_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(V1_L3_G1_TOPIC, item.transferItemId));
  }
  for (const id of V1_L3_G1_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(V1_L3_G1_TOPIC, id));
  }
});

test("all 5 l3-g1 error codes fire accurately, equivalents pass, and spelling stays separate", () => {
  const rules = V1_L3_G1_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 5);
  const q1 = findPracticeItemById(V1_L3_G1_TOPIC, "v1-l3-g1-q1")!;
  const q4 = findPracticeItemById(V1_L3_G1_TOPIC, "v1-l3-g1-q4")!;
  const q5 = findPracticeItemById(V1_L3_G1_TOPIC, "v1-l3-g1-q5")!;
  const q6 = findPracticeItemById(V1_L3_G1_TOPIC, "v1-l3-g1-q6")!;
  const ref2 = findPracticeItemById(V1_L3_G1_TOPIC, "v1-l3-g1-ref-2")!;
  const sc2c1 = V1_L3_G1_TOPIC.specialCases![1].consolidationItems[0];

  assert.equal(evaluatePracticeAnswer({ item: q1, rawInput: "studied", selectedOptionIndex: 1, topicErrorRules: rules }).errorCode, "l3g1-swapped-when-while-tenses");
  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "was visiting", topicErrorRules: rules }).errorCode, "l3g1-wrong-was-were-agreement");
  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "are visiting", topicErrorRules: rules }).errorCode, "l3g1-present-continuous-in-past");
  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "visiting", topicErrorRules: rules }).errorCode, "l3g1-missing-was-were");
  assert.equal(evaluatePracticeAnswer({ item: ref2, rawInput: "was hearing", topicErrorRules: rules }).errorCode, "l3g1-state-verb-in-continuous");
  assert.equal(evaluatePracticeAnswer({ item: q5, rawInput: "comed", topicErrorRules: rules }).errorCode, "l3g1-swapped-when-while-tenses");

  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "was watching / arrived", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "was watching/arrived", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: sc2c1, rawInput: "didn't know", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: sc2c1, rawInput: "did not know", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "were visitting", topicErrorRules: rules }).status, "spelling-mistake");
});

test("end-to-end vision-one:l3-g1 session covers 3-branch remediation, 3 formats, BOTH special cases, and 2-sentence retrieval", () => {
  let s = createPracticeSession(V1_L3_G1_TOPIC);
  s = answerDiagnosticItem(s, "v1-l3-g1-diag-1", 0);
  s = answerDiagnosticItem(s, "v1-l3-g1-diag-2", 0);
  s = completeDiagnosticPhase(s);

  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G1_TOPIC, { rawInput: "was studying", selectedOptionIndex: 0 }), V1_L3_G1_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G1_TOPIC, { rawInput: "raised", selectedOptionIndex: 0 }), V1_L3_G1_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G1_TOPIC, { rawInput: "when", selectedOptionIndex: 0 }), V1_L3_G1_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G1_TOPIC, { rawInput: "were visiting" }), V1_L3_G1_TOPIC);

  // Q5: 2 consecutive swapped-tense errors -> 3-branch timeline remediation + 2 reinforcement items
  s = submitPracticeAnswer(s, V1_L3_G1_TOPIC, { rawInput: "was coming" });
  assert.equal(s.lastFeedback?.errorCode, "l3g1-swapped-when-while-tenses");
  s = submitPracticeAnswer(s, V1_L3_G1_TOPIC, { rawInput: "comed" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);
  assert.equal(s.phase, "practice");

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "v1-l3-g1-ref-1": { rawInput: "was driving", selectedOptionIndex: 0 },
    "v1-l3-g1-ref-2": { rawInput: "heard" },
    "v1-l3-g1-q5": { rawInput: "came" },
    "v1-l3-g1-q6": { rawInput: "was watching / arrived" },
    "v1-l3-g1-q7": { rawInput: "Were / studying / weren't", selectedOptionIndex: 0 },
    "v1-l3-g1-q8": { rawInput: "When the phone rang, she was writing a letter." },
  };
  for (let i = 0; i < 7 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, V1_L3_G1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, V1_L3_G1_TOPIC);
  }

  // Special Case 1 of 2: parallel actions
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, V1_L3_G1_TOPIC)?.id, "v1-l3-g1-sc-parallel-actions");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L3_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L3_G1_TOPIC, { rawInput: "watched", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L3_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L3_G1_TOPIC, { rawInput: "was watching", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L3_G1_TOPIC, { rawInput: "was walking" });
  s = submitSpecialCaseAnswer(s, V1_L3_G1_TOPIC, { rawInput: "were playing" });

  // Transitioned to Special Case 2 of 2 (NOT complete after cycle 1 alone)
  assert.equal(s.phase, "special-case");
  assert.equal(s.specialCase.activeIndex, 1);
  assert.equal(s.specialCase.passed, false);
  assert.equal(checkCompletionCriteria(s, V1_L3_G1_TOPIC).isComplete, false);
  assert.equal(getActiveSpecialCase(s, V1_L3_G1_TOPIC)?.id, "v1-l3-g1-sc-stative-verbs");

  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L3_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L3_G1_TOPIC, { rawInput: "was seeing", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L3_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L3_G1_TOPIC, { rawInput: "saw", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L3_G1_TOPIC, { rawInput: "didn't know" });
  s = submitSpecialCaseAnswer(s, V1_L3_G1_TOPIC, { rawInput: "heard" });

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.deepEqual(s.specialCase.passedIds, [
    "v1-l3-g1-sc-parallel-actions",
    "v1-l3-g1-sc-stative-verbs",
  ]);
  assert.equal(s.correctFormats.length, 3);

  const retrieval = checkRetrievalSubmission(
    {
      "l3g1-ret-interrupted": "I was studying when my friend called me yesterday.",
      "l3g1-ret-parallel": "While my mother was cooking, I was studying.",
    },
    V1_L3_G1_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(retrieval.length, 2);
  assert.ok(retrieval.every((r) => r.isReady));
});

test("all Step 2 v1-l3-g1 files strictly obey roadmap raw-line ceilings and pure LTR remediation formulas", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/v1-l3-g1-special-cases.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l3-g1-rules.ts", 175],
    ["src/lib/grammar-practice/topics/v1-l3-g1-items.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l3-g1-extra-items.ts", 110],
    ["src/lib/grammar-practice/topics/v1-l3-g1.ts", 150],
    ["src/lib/grammar-practice/registry.ts", 50],
    ["src/lib/grammar-practice/__tests__/v1-l3-g1.test.ts", 185],
  ];
  for (const [rel, max] of caps) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (> ${max})`);
  }
  const persianRe = /[\u0600-\u06FF]/;
  for (const b of V1_L3_G1_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(persianRe.test(b.choiceEn), false, `choiceEn must be pure LTR: ${b.choiceEn}`);
  }
  for (const r of V1_L3_G1_TOPIC.remediation.comparisonRows) {
    assert.equal(persianRe.test(r.leftFormulaEn), false);
    assert.equal(persianRe.test(r.rightFormulaEn), false);
  }
});
