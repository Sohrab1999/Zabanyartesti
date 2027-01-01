import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { evaluatePracticeAnswer } from "../evaluator";
import {
  getGrammarPracticeTopic,
  hasGrammarPracticeTopic,
  listRegisteredPracticeTopicKeys,
} from "../registry";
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
import { V1_L1_G1_TOPIC } from "../topics/v1-l1-g1";

test("registry resolves vision-one:l1-g1 alongside r1 and r2 and keeps collocations:colloc-g-1 isolated", () => {
  assert.equal(hasGrammarPracticeTopic("vision-one", "l1-g1"), true);
  assert.equal(getGrammarPracticeTopic("vision-one", "l1-g1"), V1_L1_G1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.includes("vision-one:r1") && keys.includes("vision-one:r2") && keys.includes("vision-one:l1-g1"));
});

test("all 5 l1-g1 textbook examples match source and are separated from 3 supplementary examples", () => {
  const textbook = V1_L1_G1_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementary = V1_L1_G1_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.deepEqual(
    textbook.map((e) => e.en),
    [
      "He'll visit his grandparents tomorrow.",
      "My parents are going to buy a big house in Yazd next month.",
      "There are a lot of dark clouds in the sky! It is going to rain.",
      "A: Did you mail that letter? B: Sorry, I completely forgot. I will do it soon.",
      "My flight leaves at 9:30 tomorrow.",
    ],
  );
  assert.equal(supplementary.length, 3);
  assert.equal(V1_L1_G1_TOPIC.remediation.decisionBranches?.length, 3);
  for (const item of V1_L1_G1_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(V1_L1_G1_TOPIC, item.transferItemId));
  }
  for (const id of V1_L1_G1_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(V1_L1_G1_TOPIC, id));
  }
});

test("all 5 l1-g1 error codes fire accurately, contractions pass, and spelling stays separate", () => {
  const rules = V1_L1_G1_TOPIC.errorTaxonomy;
  const q1 = findPracticeItemById(V1_L1_G1_TOPIC, "v1-l1-g1-q1")!;
  const q2 = findPracticeItemById(V1_L1_G1_TOPIC, "v1-l1-g1-q2")!;
  const q3 = findPracticeItemById(V1_L1_G1_TOPIC, "v1-l1-g1-q3")!;
  const q4 = findPracticeItemById(V1_L1_G1_TOPIC, "v1-l1-g1-q4")!;
  const q5 = findPracticeItemById(V1_L1_G1_TOPIC, "v1-l1-g1-q5")!;
  const q6 = findPracticeItemById(V1_L1_G1_TOPIC, "v1-l1-g1-q6")!;
  const ref2 = findPracticeItemById(V1_L1_G1_TOPIC, "v1-l1-g1-ref-2")!;

  assert.equal(evaluatePracticeAnswer({ item: q1, rawInput: "living", selectedOptionIndex: 1, topicErrorRules: rules }).errorCode, "l1g1-inflected-verb-after-will");
  assert.equal(evaluatePracticeAnswer({ item: q2, rawInput: "read", selectedOptionIndex: 0, topicErrorRules: rules }).errorCode, "l1g1-missing-to-after-going");
  assert.equal(evaluatePracticeAnswer({ item: q3, rawInput: "be going to buy", selectedOptionIndex: 0, topicErrorRules: rules }).errorCode, "l1g1-missing-be-in-going-to");
  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "am going to do", topicErrorRules: rules }).errorCode, "l1g1-will-vs-going-to-confusion");
  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "will to do", topicErrorRules: rules }).errorCode, "l1g1-inflected-verb-after-will");
  assert.equal(evaluatePracticeAnswer({ item: q5, rawInput: "going to rain", topicErrorRules: rules }).errorCode, "l1g1-missing-be-in-going-to");
  assert.equal(evaluatePracticeAnswer({ item: q5, rawInput: "is going rain", topicErrorRules: rules }).errorCode, "l1g1-missing-to-after-going");
  assert.equal(evaluatePracticeAnswer({ item: ref2, rawInput: "will leave", topicErrorRules: rules }).errorCode, "l1g1-timetable-missed");

  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "'ll do", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q5, rawInput: "'s going to rain", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "won't come", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "will not come", topicErrorRules: rules }).status, "correct");

  assert.equal(evaluatePracticeAnswer({ item: q5, rawInput: "is goin to rain", topicErrorRules: rules }).status, "spelling-mistake");
  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "wont come", topicErrorRules: rules }).status, "spelling-mistake");
});

test("end-to-end vision-one:l1-g1 session covers 3-branch remediation, 3 formats, BOTH special cases, and 3-sentence retrieval", () => {
  let s = createPracticeSession(V1_L1_G1_TOPIC);
  s = answerDiagnosticItem(s, "v1-l1-g1-diag-1", 0);
  s = answerDiagnosticItem(s, "v1-l1-g1-diag-2", 0);
  s = completeDiagnosticPhase(s);

  // Q1, Q2, Q3 (MCQ)
  s = submitPracticeAnswer(s, V1_L1_G1_TOPIC, { rawInput: "live", selectedOptionIndex: 0 });
  s = advancePracticeQueue(s, V1_L1_G1_TOPIC);
  s = submitPracticeAnswer(s, V1_L1_G1_TOPIC, { rawInput: "to read", selectedOptionIndex: 1 });
  s = advancePracticeQueue(s, V1_L1_G1_TOPIC);
  s = submitPracticeAnswer(s, V1_L1_G1_TOPIC, { rawInput: "is going to buy", selectedOptionIndex: 3 });
  s = advancePracticeQueue(s, V1_L1_G1_TOPIC);

  // Q4: trigger 2 consecutive errors -> 3-branch remediation + 2 reinforcement items
  s = submitPracticeAnswer(s, V1_L1_G1_TOPIC, { rawInput: "am going to do" });
  assert.equal(s.lastFeedback?.errorCode, "l1g1-will-vs-going-to-confusion");
  s = submitPracticeAnswer(s, V1_L1_G1_TOPIC, { rawInput: "'m going to do" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);
  assert.equal(s.phase, "practice");

  // 2 reinforcement items: ref-1 (are going to invite) and ref-2 (leaves)
  s = submitPracticeAnswer(s, V1_L1_G1_TOPIC, { rawInput: "'re going to invite" });
  assert.equal(s.lastFeedback?.status, "correct");
  s = advancePracticeQueue(s, V1_L1_G1_TOPIC);
  s = submitPracticeAnswer(s, V1_L1_G1_TOPIC, { rawInput: "leaves" });
  assert.equal(s.lastFeedback?.status, "correct");
  s = advancePracticeQueue(s, V1_L1_G1_TOPIC);

  // Remaining queue: Q5, Q6, Q7 (word-order)
  s = submitPracticeAnswer(s, V1_L1_G1_TOPIC, { rawInput: "'s going to rain" });
  s = advancePracticeQueue(s, V1_L1_G1_TOPIC);
  s = submitPracticeAnswer(s, V1_L1_G1_TOPIC, { rawInput: "won't come" });
  s = advancePracticeQueue(s, V1_L1_G1_TOPIC);
  s = submitPracticeAnswer(s, V1_L1_G1_TOPIC, { rawInput: "Are they going to visit Yazd next month?" });
  assert.equal(s.lastFeedback?.status, "correct");
  s = advancePracticeQueue(s, V1_L1_G1_TOPIC);

  // Special Case 1 of 2: Timetable
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, V1_L1_G1_TOPIC)?.id, "v1-l1-g1-sc-timetable");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L1_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L1_G1_TOPIC, { rawInput: "will leave" });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L1_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L1_G1_TOPIC, { rawInput: "leaves" });
  s = submitSpecialCaseAnswer(s, V1_L1_G1_TOPIC, { rawInput: "begins" });
  s = submitSpecialCaseAnswer(s, V1_L1_G1_TOPIC, { rawInput: "does" });

  // Automatically transitioned to Special Case 2 of 2 (NOT completed yet)
  assert.equal(s.phase, "special-case");
  assert.equal(s.specialCase.activeIndex, 1);
  assert.equal(s.specialCase.passed, false);
  assert.equal(checkCompletionCriteria(s, V1_L1_G1_TOPIC).isComplete, false);
  assert.equal(getActiveSpecialCase(s, V1_L1_G1_TOPIC)?.id, "v1-l1-g1-sc-iknow-iforgot");

  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L1_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L1_G1_TOPIC, { rawInput: "am going to send", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L1_G1_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L1_G1_TOPIC, { rawInput: "will send", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L1_G1_TOPIC, { rawInput: "'ll buy" });
  s = submitSpecialCaseAnswer(s, V1_L1_G1_TOPIC, { rawInput: "'m going to wash" });

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.deepEqual(s.specialCase.passedIds, ["v1-l1-g1-sc-timetable", "v1-l1-g1-sc-iknow-iforgot"]);
  assert.equal(s.correctFormats.length, 3);

  const retrieval = checkRetrievalSubmission(
    {
      "l1g1-ret-will": "Maybe I will call my uncle next week.",
      "l1g1-ret-going-to": "We are going to paint our room next Friday.",
      "l1g1-ret-timetable": "My train leaves at 7:00 tomorrow morning.",
    },
    V1_L1_G1_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(retrieval.length, 3);
  assert.ok(retrieval.every((r) => r.isReady));
});

test("all v1-l1-g1 topic files strictly obey <= 190 raw lines ceiling", () => {
  const files = [
    "src/lib/grammar-practice/topics/v1-l1-g1-special-cases.ts",
    "src/lib/grammar-practice/topics/v1-l1-g1-rules.ts",
    "src/lib/grammar-practice/topics/v1-l1-g1-items.ts",
    "src/lib/grammar-practice/topics/v1-l1-g1-extra-items.ts",
    "src/lib/grammar-practice/topics/v1-l1-g1.ts",
    "src/lib/grammar-practice/registry.ts",
    "src/lib/grammar-practice/__tests__/v1-l1-g1.test.ts",
  ];
  for (const rel of files) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 190, `${rel} has ${lines} lines (> 190)`);
  }
});
