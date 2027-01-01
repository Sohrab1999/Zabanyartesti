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
import { V1_L2_G1_TOPIC } from "../topics/v1-l2-g1";

test("registry resolves vision-one:l2-g1 alongside prior topics and keeps collocations:colloc-g-1 isolated", () => {
  assert.equal(hasGrammarPracticeTopic("vision-one", "l2-g1"), true);
  assert.equal(getGrammarPracticeTopic("vision-one", "l2-g1"), V1_L2_G1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  for (const k of ["vision-one:r1", "vision-one:r2", "vision-one:l1-g1", "vision-one:l1-g2", "vision-one:l2-g1"]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("l2-g1 matches 3 textbook examples verbatim, separates 4 supplementary examples, and resolves all linked IDs", () => {
  const textbook = V1_L2_G1_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementary = V1_L2_G1_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.deepEqual(
    textbook.map((e) => e.en),
    [
      "Gold is more expensive than silver.",
      "My mother is as kind as your mother.",
      "This bicycle is a lot cheaper than that car.",
    ],
  );
  assert.equal(supplementary.length, 4);
  assert.equal(V1_L2_G1_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(V1_L2_G1_TOPIC.remediation.comparisonRows.length, 3);
  assert.ok(findPracticeItemById(V1_L2_G1_TOPIC, "v1-l2-g1-q3")!.promptEn.includes("expected it to be"));
  for (const item of V1_L2_G1_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(V1_L2_G1_TOPIC, item.transferItemId));
  }
  for (const id of V1_L2_G1_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(V1_L2_G1_TOPIC, id));
  }
});

test("all 6 l2-g1 error codes fire accurately, equivalents pass, and spelling stays separate", () => {
  const rules = V1_L2_G1_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 6);
  const q1 = findPracticeItemById(V1_L2_G1_TOPIC, "v1-l2-g1-q1")!;
  const q2 = findPracticeItemById(V1_L2_G1_TOPIC, "v1-l2-g1-q2")!;
  const q4 = findPracticeItemById(V1_L2_G1_TOPIC, "v1-l2-g1-q4")!;
  const q5 = findPracticeItemById(V1_L2_G1_TOPIC, "v1-l2-g1-q5")!;
  const q6 = findPracticeItemById(V1_L2_G1_TOPIC, "v1-l2-g1-q6")!;
  const sc2c1 = V1_L2_G1_TOPIC.specialCases![1].consolidationItems[0];

  assert.equal(evaluatePracticeAnswer({ item: q1, rawInput: "worse", selectedOptionIndex: 1, topicErrorRules: rules }).errorCode, "l2g1-wrong-degree-for-cue");
  assert.equal(evaluatePracticeAnswer({ item: q2, rawInput: "worst", selectedOptionIndex: 2, topicErrorRules: rules }).errorCode, "l2g1-missing-the-in-superlative");
  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "the most hottest", topicErrorRules: rules }).errorCode, "l2g1-double-comparative");
  assert.equal(evaluatePracticeAnswer({ item: q5, rawInput: "littler", topicErrorRules: rules }).errorCode, "l2g1-regularized-irregular-adj");
  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "very", topicErrorRules: rules }).errorCode, "l2g1-very-before-comparative");
  assert.equal(evaluatePracticeAnswer({ item: sc2c1, rawInput: "elder / much", topicErrorRules: rules }).errorCode, "l2g1-ed-ing-with-er-or-elder-with-than");

  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "a lot", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "much", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: sc2c1, rawInput: "older / much", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: sc2c1, rawInput: "older / a lot", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "the hotest", topicErrorRules: rules }).status, "spelling-mistake");
});

test("end-to-end vision-one:l2-g1 session covers 3-branch remediation, 3 formats, BOTH special cases, and 3-sentence retrieval", () => {
  let s = createPracticeSession(V1_L2_G1_TOPIC);
  s = answerDiagnosticItem(s, "v1-l2-g1-diag-1", 0);
  s = answerDiagnosticItem(s, "v1-l2-g1-diag-2", 0);
  s = completeDiagnosticPhase(s);

  // Q1–Q5
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L2_G1_TOPIC, { rawInput: "bad", selectedOptionIndex: 0 }), V1_L2_G1_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L2_G1_TOPIC, { rawInput: "the best", selectedOptionIndex: 0 }), V1_L2_G1_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L2_G1_TOPIC, { rawInput: "more expensive", selectedOptionIndex: 0 }), V1_L2_G1_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L2_G1_TOPIC, { rawInput: "the hottest" }), V1_L2_G1_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L2_G1_TOPIC, { rawInput: "less" }), V1_L2_G1_TOPIC);

  // Q6: 2 consecutive very-before-comparative errors -> 3-branch remediation + 2 reinforcement items
  s = submitPracticeAnswer(s, V1_L2_G1_TOPIC, { rawInput: "very" });
  assert.equal(s.lastFeedback?.errorCode, "l2g1-very-before-comparative");
  s = submitPracticeAnswer(s, V1_L2_G1_TOPIC, { rawInput: "so" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);
  assert.equal(s.phase, "practice");

  // Solve reinforcement (ref-1, ref-2) + remaining items (Q6, Q7, Q8)
  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "v1-l2-g1-ref-1": { rawInput: "the most", selectedOptionIndex: 0 },
    "v1-l2-g1-ref-2": { rawInput: "elder / much" },
    "v1-l2-g1-q6": { rawInput: "a lot" },
    "v1-l2-g1-q7": { rawInput: "nice German / more", selectedOptionIndex: 0 },
    "v1-l2-g1-q8": { rawInput: "This room is twice as big as that one." },
  };
  for (let i = 0; i < 6 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, V1_L2_G1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, V1_L2_G1_TOPIC);
  }

  // Special Case 1 of 2: comparative intensifiers
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, V1_L2_G1_TOPIC)?.id, "v1-l2-g1-sc-comparative-intensifiers");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L2_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L2_G1_TOPIC, { rawInput: "very", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L2_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L2_G1_TOPIC, { rawInput: "much", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L2_G1_TOPIC, { rawInput: "a lot" });
  s = submitSpecialCaseAnswer(s, V1_L2_G1_TOPIC, { rawInput: "a bit" });

  // Transitioned to Special Case 2 of 2 (NOT complete after cycle 1 alone)
  assert.equal(s.phase, "special-case");
  assert.equal(s.specialCase.activeIndex, 1);
  assert.equal(s.specialCase.passed, false);
  assert.equal(checkCompletionCriteria(s, V1_L2_G1_TOPIC).isComplete, false);
  assert.equal(getActiveSpecialCase(s, V1_L2_G1_TOPIC)?.id, "v1-l2-g1-sc-irregular-ed-elder");

  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L2_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L2_G1_TOPIC, { rawInput: "less / tireder", selectedOptionIndex: 2 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L2_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L2_G1_TOPIC, { rawInput: "less / more tired", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L2_G1_TOPIC, { rawInput: "older / a lot" });
  s = submitSpecialCaseAnswer(s, V1_L2_G1_TOPIC, { rawInput: "more boring / the worst" });

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.deepEqual(s.specialCase.passedIds, [
    "v1-l2-g1-sc-comparative-intensifiers",
    "v1-l2-g1-sc-irregular-ed-elder",
  ]);
  assert.equal(s.correctFormats.length, 3);

  const retrieval = checkRetrievalSubmission(
    {
      "l2g1-ret-equality": "Shiraz is as warm as Yazd.",
      "l2g1-ret-comparative": "This train is a lot faster than the bus.",
      "l2g1-ret-superlative": "Mount Damavand is the highest mountain in Iran.",
    },
    V1_L2_G1_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(retrieval.length, 3);
  assert.ok(retrieval.every((r) => r.isReady));
});

test("all Step 2 v1-l2-g1 files strictly obey roadmap raw-line ceilings", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/v1-l2-g1-special-cases.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l2-g1-rules.ts", 175],
    ["src/lib/grammar-practice/topics/v1-l2-g1-items.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l2-g1-extra-items.ts", 125],
    ["src/lib/grammar-practice/topics/v1-l2-g1.ts", 155],
    ["src/lib/grammar-practice/registry.ts", 50],
    ["src/lib/grammar-practice/__tests__/v1-l2-g1.test.ts", 185],
  ];
  for (const [rel, max] of caps) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (> ${max})`);
  }
});
