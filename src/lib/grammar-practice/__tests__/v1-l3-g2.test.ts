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
import { V1_L3_G2_TOPIC } from "../topics/v1-l3-g2";

test("registry resolves vision-one:l3-g2 alongside prior topics and keeps collocations:colloc-g-1 isolated", () => {
  assert.equal(hasGrammarPracticeTopic("vision-one", "l3-g2"), true);
  assert.equal(getGrammarPracticeTopic("vision-one", "l3-g2"), V1_L3_G2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  for (const k of [
    "vision-one:r1", "vision-one:r2", "vision-one:l1-g1",
    "vision-one:l1-g2", "vision-one:l2-g1", "vision-one:l3-g1", "vision-one:l3-g2",
  ]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("l3-g2 matches all 3 textbook note examples verbatim, separates 4 supplementary examples, and resolves all linked IDs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "l3-g2");
  assert.ok(sourceLesson, "Expected l3-g2 in src/data/vision-one/grammar.ts");
  const noteText = sourceLesson.blocks.find((b) => b.kind === "note")?.text;
  assert.ok(noteText, "Expected note text in l3-g2");

  const textbook = V1_L3_G2_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementary = V1_L3_G2_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.equal(textbook.length, 3);
  assert.equal(supplementary.length, 4);
  for (const ex of textbook) {
    assert.ok(noteText.includes(ex.en), `Textbook example not verbatim in source note: ${ex.en}`);
  }

  assert.equal(V1_L3_G2_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(V1_L3_G2_TOPIC.remediation.comparisonRows.length, 3);
  for (const item of V1_L3_G2_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(V1_L3_G2_TOPIC, item.transferItemId));
  }
  for (const id of V1_L3_G2_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(V1_L3_G2_TOPIC, id));
  }
});

test("all 5 l3-g2 error codes fire accurately (including nonstandard forms), equivalents pass, and spelling stays separate", () => {
  const rules = V1_L3_G2_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 5);
  const q4 = findPracticeItemById(V1_L3_G2_TOPIC, "v1-l3-g2-q4")!;
  const q5 = findPracticeItemById(V1_L3_G2_TOPIC, "v1-l3-g2-q5")!;
  const q6 = findPracticeItemById(V1_L3_G2_TOPIC, "v1-l3-g2-q6")!;
  const q8 = findPracticeItemById(V1_L3_G2_TOPIC, "v1-l3-g2-q8")!;
  const ref2 = findPracticeItemById(V1_L3_G2_TOPIC, "v1-l3-g2-ref-2")!;
  const tr1 = findPracticeItemById(V1_L3_G2_TOPIC, "v1-l3-g2-tr-1")!;
  const tr2 = findPracticeItemById(V1_L3_G2_TOPIC, "v1-l3-g2-tr-2")!;
  const sc2c1 = V1_L3_G2_TOPIC.specialCases![1].consolidationItems[0];

  for (const [item, bad] of [[q4, "ourself"], [q5, "hisself"], [ref2, "theirselves"]] as const) {
    const ev = evaluatePracticeAnswer({ item, rawInput: bad, topicErrorRules: rules });
    assert.equal(ev.status, "grammar-error", `Expected grammar-error for ${bad}`);
    assert.equal(ev.errorCode, "l3g2-nonstandard-form");
  }

  assert.equal(evaluatePracticeAnswer({ item: q5, rawInput: "herself", topicErrorRules: rules }).errorCode, "l3g2-subject-pronoun-mismatch");
  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "yourself", topicErrorRules: rules }).errorCode, "l3g2-singular-vs-plural-you");
  assert.equal(evaluatePracticeAnswer({ item: tr1, rawInput: "themselves", selectedOptionIndex: 1, topicErrorRules: rules }).errorCode, "l3g2-reflexive-after-place-prep");
  assert.equal(evaluatePracticeAnswer({ item: tr2, rawInput: "themselves", selectedOptionIndex: 1, topicErrorRules: rules }).errorCode, "l3g2-reflexive-vs-each-other");

  assert.equal(evaluatePracticeAnswer({ item: sc2c1, rawInput: "each other", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: sc2c1, rawInput: "one another", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q8, rawInput: "They themselves cleaned the room", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "ourselvs", topicErrorRules: rules }).status, "spelling-mistake");
});

test("end-to-end vision-one:l3-g2 session covers 3-branch remediation, 3 formats, BOTH special cases, and 2-sentence retrieval", () => {
  let s = createPracticeSession(V1_L3_G2_TOPIC);
  s = answerDiagnosticItem(s, "v1-l3-g2-diag-1", 0);
  s = answerDiagnosticItem(s, "v1-l3-g2-diag-2", 0);
  s = completeDiagnosticPhase(s);

  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G2_TOPIC, { rawInput: "himself", selectedOptionIndex: 3 }), V1_L3_G2_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G2_TOPIC, { rawInput: "themselves", selectedOptionIndex: 2 }), V1_L3_G2_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G2_TOPIC, { rawInput: "ourselves", selectedOptionIndex: 3 }), V1_L3_G2_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G2_TOPIC, { rawInput: "ourselves" }), V1_L3_G2_TOPIC);

  // Q5: 2 consecutive nonstandard-form errors -> 3-branch remediation + 2 reinforcement items
  s = submitPracticeAnswer(s, V1_L3_G2_TOPIC, { rawInput: "hisself" });
  assert.equal(s.lastFeedback?.errorCode, "l3g2-nonstandard-form");
  s = submitPracticeAnswer(s, V1_L3_G2_TOPIC, { rawInput: "hisself" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "v1-l3-g2-ref-1": { rawInput: "herself", selectedOptionIndex: 0 },
    "v1-l3-g2-ref-2": { rawInput: "themselves" },
    "v1-l3-g2-q5": { rawInput: "himself" },
    "v1-l3-g2-q6": { rawInput: "yourselves" },
    "v1-l3-g2-q7": { rawInput: "I saw myself in the mirror.", selectedOptionIndex: 0 },
    "v1-l3-g2-q8": { rawInput: "They themselves cleaned the room." },
    "v1-l3-g2-tr-1": { rawInput: "them", selectedOptionIndex: 0 },
    "v1-l3-g2-tr-2": { rawInput: "each other", selectedOptionIndex: 0 },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, V1_L3_G2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, V1_L3_G2_TOPIC);
  }

  // Special Case 1 of 2: Let's -> ourselves
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, V1_L3_G2_TOPIC)?.id, "v1-l3-g2-sc-lets-ourselves");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L3_G2_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L3_G2_TOPIC, { rawInput: "ourself", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L3_G2_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L3_G2_TOPIC, { rawInput: "ourselves", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L3_G2_TOPIC, { rawInput: "yourselves" });
  s = submitSpecialCaseAnswer(s, V1_L3_G2_TOPIC, { rawInput: "ourselves" });

  // Not complete after cycle 1 alone
  assert.equal(s.phase, "special-case");
  assert.equal(s.specialCase.activeIndex, 1);
  assert.equal(checkCompletionCriteria(s, V1_L3_G2_TOPIC).isComplete, false);
  assert.equal(getActiveSpecialCase(s, V1_L3_G2_TOPIC)?.id, "v1-l3-g2-sc-place-and-each-other");

  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L3_G2_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L3_G2_TOPIC, { rawInput: "himself", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L3_G2_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L3_G2_TOPIC, { rawInput: "him", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L3_G2_TOPIC, { rawInput: "each other" });
  s = submitSpecialCaseAnswer(s, V1_L3_G2_TOPIC, { rawInput: "her" });

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.deepEqual(s.specialCase.passedIds, ["v1-l3-g2-sc-lets-ourselves", "v1-l3-g2-sc-place-and-each-other"]);
  assert.equal(s.correctFormats.length, 3);

  const ret = checkRetrievalSubmission(
    { "l3g2-ret-by-self": "She made this cake by herself.", "l3g2-ret-lets": "Let's paint the room ourselves." },
    V1_L3_G2_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 v1-l3-g2 files strictly obey roadmap raw-line ceilings and pure LTR remediation formulas", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/v1-l3-g2-special-cases.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l3-g2-rules.ts", 175],
    ["src/lib/grammar-practice/topics/v1-l3-g2-items.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l3-g2-extra-items.ts", 110],
    ["src/lib/grammar-practice/topics/v1-l3-g2.ts", 150],
    ["src/lib/grammar-practice/registry.ts", 55],
    ["src/lib/grammar-practice/__tests__/v1-l3-g2.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
  }
  const persianRe = /[\u0600-\u06FF]/;
  for (const b of V1_L3_G2_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(persianRe.test(b.choiceEn), false, `choiceEn must be pure LTR: ${b.choiceEn}`);
  }
  for (const r of V1_L3_G2_TOPIC.remediation.comparisonRows) {
    assert.equal(persianRe.test(r.leftFormulaEn), false);
    assert.equal(persianRe.test(r.rightFormulaEn), false);
  }
});
