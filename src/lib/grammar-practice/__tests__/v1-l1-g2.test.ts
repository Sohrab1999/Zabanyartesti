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
import { V1_L1_G2_TOPIC } from "../topics/v1-l1-g2";

test("registry resolves vision-one:l1-g2 alongside r1, r2, l1-g1 and keeps collocations:colloc-g-1 isolated", () => {
  assert.equal(hasGrammarPracticeTopic("vision-one", "l1-g2"), true);
  assert.equal(getGrammarPracticeTopic("vision-one", "l1-g2"), V1_L1_G2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(
    keys.includes("vision-one:r1") &&
      keys.includes("vision-one:r2") &&
      keys.includes("vision-one:l1-g1") &&
      keys.includes("vision-one:l1-g2"),
  );
});

test("l1-g2 separates 1 textbook example from 5 supplementary examples, wires sequenceStrip, and resolves all linked IDs", () => {
  const textbook = V1_L1_G2_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementary = V1_L1_G2_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.deepEqual(
    textbook.map((e) => e.en),
    ["I bought a nice big new blue Italian cotton shirt."],
  );
  assert.equal(supplementary.length, 5);
  assert.equal(V1_L1_G2_TOPIC.remediation.sequenceStrip?.steps.length, 8);
  for (const item of V1_L1_G2_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(V1_L1_G2_TOPIC, item.transferItemId));
  }
  for (const id of V1_L1_G2_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(V1_L1_G2_TOPIC, id));
  }
});

test("all 4 l1-g2 error codes fire accurately with Jamersak detailFa, accepted variants, and spelling separation", () => {
  const rules = V1_L1_G2_TOPIC.errorTaxonomy;
  const q1 = findPracticeItemById(V1_L1_G2_TOPIC, "v1-l1-g2-q1")!;
  const q2 = findPracticeItemById(V1_L1_G2_TOPIC, "v1-l1-g2-q2")!;
  const q4 = findPracticeItemById(V1_L1_G2_TOPIC, "v1-l1-g2-q4")!;
  const q5 = findPracticeItemById(V1_L1_G2_TOPIC, "v1-l1-g2-q5")!;
  const q6 = findPracticeItemById(V1_L1_G2_TOPIC, "v1-l1-g2-q6")!;
  const q7 = findPracticeItemById(V1_L1_G2_TOPIC, "v1-l1-g2-q7")!;
  const sc2c1 = V1_L1_G2_TOPIC.specialCases![1].consolidationItems[0];

  assert.equal(evaluatePracticeAnswer({ item: q1, rawInput: "children / a / A", selectedOptionIndex: 0, topicErrorRules: rules }).errorCode, "l1g2-article-first-vs-second-mention");
  assert.equal(evaluatePracticeAnswer({ item: q2, rawInput: "a / Their / the", selectedOptionIndex: 0, topicErrorRules: rules }).errorCode, "l1g2-a-an-by-letter-not-sound");
  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "knifes", topicErrorRules: rules }).errorCode, "l1g2-plural-f-o-y-rule");
  assert.equal(evaluatePracticeAnswer({ item: q5, rawInput: "a", topicErrorRules: rules }).errorCode, "l1g2-a-an-by-letter-not-sound");
  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "a / a", topicErrorRules: rules }).errorCode, "l1g2-article-first-vs-second-mention");

  const jamersakWrong = evaluatePracticeAnswer({ item: q7, rawInput: "a nice metal black small box", topicErrorRules: rules });
  assert.equal(jamersakWrong.errorCode, "l1g2-adjective-order-jamersak");
  assert.ok(jamersakWrong.detailFa && jamersakWrong.detailFa.includes("metal"));

  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "a / The", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "a, the", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: sc2c1, rawInput: "10 sheep and 2 pianos", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "knivs", topicErrorRules: rules }).status, "spelling-mistake");
});

test("end-to-end vision-one:l1-g2 session covers Jamersak detailFa, remediation strip, 3 formats, BOTH special cases, and 2-part retrieval", () => {
  let s = createPracticeSession(V1_L1_G2_TOPIC);
  s = answerDiagnosticItem(s, "v1-l1-g2-diag-1", 0);
  s = answerDiagnosticItem(s, "v1-l1-g2-diag-2", 0);
  s = completeDiagnosticPhase(s);

  // Q1–Q6 (mcq + fill-blank)
  s = submitPracticeAnswer(s, V1_L1_G2_TOPIC, { rawInput: "children / a / The", selectedOptionIndex: 1 });
  s = advancePracticeQueue(s, V1_L1_G2_TOPIC);
  s = submitPracticeAnswer(s, V1_L1_G2_TOPIC, { rawInput: "an / Their / -", selectedOptionIndex: 2 });
  s = advancePracticeQueue(s, V1_L1_G2_TOPIC);
  s = submitPracticeAnswer(s, V1_L1_G2_TOPIC, { rawInput: "These / the", selectedOptionIndex: 3 });
  s = advancePracticeQueue(s, V1_L1_G2_TOPIC);
  s = submitPracticeAnswer(s, V1_L1_G2_TOPIC, { rawInput: "knives" });
  s = advancePracticeQueue(s, V1_L1_G2_TOPIC);
  s = submitPracticeAnswer(s, V1_L1_G2_TOPIC, { rawInput: "an" });
  s = advancePracticeQueue(s, V1_L1_G2_TOPIC);
  s = submitPracticeAnswer(s, V1_L1_G2_TOPIC, { rawInput: "a / The" });
  s = advancePracticeQueue(s, V1_L1_G2_TOPIC);

  // Q7 (word-order): trigger 2 consecutive Jamersak errors -> detailFa + sequenceStrip remediation + 2 reinforcement items
  s = submitPracticeAnswer(s, V1_L1_G2_TOPIC, { rawInput: "a black small nice metal box" });
  assert.equal(s.lastFeedback?.errorCode, "l1g2-adjective-order-jamersak");
  assert.ok(s.lastFeedback?.messageFa.includes("black") && s.lastFeedback?.messageFa.includes("جمرساک"));
  s = submitPracticeAnswer(s, V1_L1_G2_TOPIC, { rawInput: "a nice metal black small box" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);
  assert.equal(s.phase, "practice");

  // 2 reinforcement items: ref-1 (a) and ref-2 (a beautiful old wooden house), then Q8 (full 7-part Jamersak)
  s = submitPracticeAnswer(s, V1_L1_G2_TOPIC, { rawInput: "a" });
  assert.equal(s.lastFeedback?.status, "correct");
  s = advancePracticeQueue(s, V1_L1_G2_TOPIC);
  s = submitPracticeAnswer(s, V1_L1_G2_TOPIC, { rawInput: "a beautiful old wooden house" });
  assert.equal(s.lastFeedback?.status, "correct");
  s = advancePracticeQueue(s, V1_L1_G2_TOPIC);
  s = submitPracticeAnswer(s, V1_L1_G2_TOPIC, { rawInput: "a nice big new blue Italian cotton shirt" });
  assert.equal(s.lastFeedback?.status, "correct");
  s = advancePracticeQueue(s, V1_L1_G2_TOPIC);

  // Special Case 1 of 2: Phonetic a / an
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, V1_L1_G2_TOPIC)?.id, "v1-l1-g2-sc-phonetic-article");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L1_G2_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L1_G2_TOPIC, { rawInput: "a / an / an / an", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L1_G2_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L1_G2_TOPIC, { rawInput: "an / a / an / a", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L1_G2_TOPIC, { rawInput: "a" });
  s = submitSpecialCaseAnswer(s, V1_L1_G2_TOPIC, { rawInput: "an" });

  // Transitioned to Special Case 2 of 2 (NOT complete after cycle 1 alone)
  assert.equal(s.phase, "special-case");
  assert.equal(s.specialCase.activeIndex, 1);
  assert.equal(s.specialCase.passed, false);
  assert.equal(checkCompletionCriteria(s, V1_L1_G2_TOPIC).isComplete, false);
  assert.equal(getActiveSpecialCase(s, V1_L1_G2_TOPIC)?.id, "v1-l1-g2-sc-plural-exceptions");

  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L1_G2_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L1_G2_TOPIC, { rawInput: "knives, rooves, tomatoes, pianoes, mice, sheeps", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L1_G2_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L1_G2_TOPIC, { rawInput: "knives, roofs, tomatoes, pianos, mice, sheep", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L1_G2_TOPIC, { rawInput: "10 sheep and 2 pianos" });
  s = submitSpecialCaseAnswer(s, V1_L1_G2_TOPIC, { rawInput: "roofs" });

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.deepEqual(s.specialCase.passedIds, ["v1-l1-g2-sc-phonetic-article", "v1-l1-g2-sc-plural-exceptions"]);
  assert.equal(s.correctFormats.length, 3);

  const retrieval = checkRetrievalSubmission(
    {
      "l1g2-ret-jamersak": "a lovely small old Iranian wool carpet",
      "l1g2-ret-plural": "There are six sheep near the red roofs.",
    },
    V1_L1_G2_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(retrieval.length, 2);
  assert.ok(retrieval.every((r) => r.isReady));
});

test("all Step 2 v1-l1-g2 files strictly obey roadmap line ceilings", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/v1-l1-g2-special-cases.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l1-g2-rules.ts", 155],
    ["src/lib/grammar-practice/topics/v1-l1-g2-items.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l1-g2-extra-items.ts", 115],
    ["src/lib/grammar-practice/topics/v1-l1-g2.ts", 155],
    ["src/lib/grammar-practice/registry.ts", 50],
    ["src/lib/grammar-practice/__tests__/v1-l1-g2.test.ts", 185],
  ];
  for (const [rel, max] of caps) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (> ${max})`);
  }
});
