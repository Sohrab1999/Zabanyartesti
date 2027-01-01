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
import { V1_L3_G3_TOPIC } from "../topics/v1-l3-g3";

test("registry resolves vision-one:l3-g3 alongside prior topics and keeps collocations:colloc-g-1 isolated", () => {
  assert.equal(hasGrammarPracticeTopic("vision-one", "l3-g3"), true);
  assert.equal(getGrammarPracticeTopic("vision-one", "l3-g3"), V1_L3_G3_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  for (const k of [
    "vision-one:r1", "vision-one:r2", "vision-one:l1-g1", "vision-one:l1-g2",
    "vision-one:l2-g1", "vision-one:l3-g1", "vision-one:l3-g2", "vision-one:l3-g3",
  ]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("l3-g3 matches both textbook examples verbatim, separates 5 supplementary examples, and resolves all linked IDs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "l3-g3");
  assert.ok(sourceLesson, "Expected l3-g3 in src/data/vision-one/grammar.ts");
  const examplesBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock?.items);
  const sourceEnSet = new Set(examplesBlock.items.map((item) => item.en));

  const textbook = V1_L3_G3_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementary = V1_L3_G3_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.equal(textbook.length, 2);
  assert.equal(supplementary.length, 5);
  for (const ex of textbook) {
    assert.ok(sourceEnSet.has(ex.en), `Textbook example not verbatim in grammar.ts: ${ex.en}`);
  }

  assert.equal(V1_L3_G3_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(V1_L3_G3_TOPIC.remediation.comparisonRows.length, 4);
  for (const item of V1_L3_G3_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(V1_L3_G3_TOPIC, item.transferItemId));
  }
  for (const id of V1_L3_G3_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(V1_L3_G3_TOPIC, id));
  }
});

test("all 3 l3-g3 error codes fire accurately on real items, equivalents pass, and spelling stays separate", () => {
  const rules = V1_L3_G3_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 3);
  const q1 = findPracticeItemById(V1_L3_G3_TOPIC, "v1-l3-g3-q1")!;
  const q3 = findPracticeItemById(V1_L3_G3_TOPIC, "v1-l3-g3-q3")!;
  const q4 = findPracticeItemById(V1_L3_G3_TOPIC, "v1-l3-g3-q4")!;
  const q6 = findPracticeItemById(V1_L3_G3_TOPIC, "v1-l3-g3-q6")!;
  const q7 = findPracticeItemById(V1_L3_G3_TOPIC, "v1-l3-g3-q7")!;
  const q8 = findPracticeItemById(V1_L3_G3_TOPIC, "v1-l3-g3-q8")!;
  const sc1c3 = V1_L3_G3_TOPIC.specialCases![0].consolidationItems[2];

  assert.equal(
    evaluatePracticeAnswer({ item: q1, rawInput: "am needing", selectedOptionIndex: 2, topicErrorRules: rules }).errorCode,
    "l3g3-continuous-on-pure-state-verb",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q4, rawInput: "is needing", topicErrorRules: rules }).errorCode,
    "l3g3-continuous-on-pure-state-verb",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q6, rawInput: "is tasting", topicErrorRules: rules }).errorCode,
    "l3g3-dual-verb-meaning-missed",
  );
  assert.equal(
    evaluatePracticeAnswer({ item: q3, rawInput: "looks", selectedOptionIndex: 3, topicErrorRules: rules }).errorCode,
    "l3g3-tense-time-mismatch",
  );

  assert.equal(evaluatePracticeAnswer({ item: q7, rawInput: "'s tasting", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: sc1c3, rawInput: "'s thinking", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q8, rawInput: "I am having dinner now", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q4, rawInput: "neads", topicErrorRules: rules }).status, "spelling-mistake");
});

test("end-to-end vision-one:l3-g3 session covers 3-branch remediation, 3 formats, dual-verb special case, and 2-sentence retrieval", () => {
  let s = createPracticeSession(V1_L3_G3_TOPIC);
  s = answerDiagnosticItem(s, "v1-l3-g3-diag-1", 0);
  s = answerDiagnosticItem(s, "v1-l3-g3-diag-2", 0);
  s = completeDiagnosticPhase(s);

  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G3_TOPIC, { rawInput: "need", selectedOptionIndex: 0 }), V1_L3_G3_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G3_TOPIC, { rawInput: "belong", selectedOptionIndex: 1 }), V1_L3_G3_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G3_TOPIC, { rawInput: "looked", selectedOptionIndex: 1 }), V1_L3_G3_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G3_TOPIC, { rawInput: "needs" }), V1_L3_G3_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L3_G3_TOPIC, { rawInput: "knew" }), V1_L3_G3_TOPIC);

  // Q6: 2 consecutive dual-verb errors -> 3-branch remediation + 4-row table + 2 smell reinforcement items
  s = submitPracticeAnswer(s, V1_L3_G3_TOPIC, { rawInput: "is tasting" });
  assert.equal(s.lastFeedback?.errorCode, "l3g3-dual-verb-meaning-missed");
  s = submitPracticeAnswer(s, V1_L3_G3_TOPIC, { rawInput: "is tasting" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "v1-l3-g3-ref-1": { rawInput: "smell", selectedOptionIndex: 0 },
    "v1-l3-g3-ref-2": { rawInput: "is smelling" },
    "v1-l3-g3-q6": { rawInput: "tastes" },
    "v1-l3-g3-q7": { rawInput: "is tasting" },
    "v1-l3-g3-q8": { rawInput: "I am having dinner now." },
    "v1-l3-g3-tr-1": { rawInput: "own", selectedOptionIndex: 0 },
    "v1-l3-g3-tr-2": { rawInput: "are looking", selectedOptionIndex: 0 },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, V1_L3_G3_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, V1_L3_G3_TOPIC);
  }

  // 6-step dual-verb special case cycle (have + think)
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, V1_L3_G3_TOPIC)?.id, "v1-l3-g3-sc-dual-verbs");
  assert.equal(checkCompletionCriteria(s, V1_L3_G3_TOPIC).isComplete, false);
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L3_G3_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L3_G3_TOPIC, { rawInput: "has", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L3_G3_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L3_G3_TOPIC, { rawInput: "is having", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L3_G3_TOPIC, { rawInput: "has" });
  s = submitSpecialCaseAnswer(s, V1_L3_G3_TOPIC, { rawInput: "think" });
  s = submitSpecialCaseAnswer(s, V1_L3_G3_TOPIC, { rawInput: "is thinking" });

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.deepEqual(s.specialCase.passedIds, ["v1-l3-g3-sc-dual-verbs"]);
  assert.equal(s.correctFormats.length, 3);

  const ret = checkRetrievalSubmission(
    {
      "l3g3-ret-stative": "This soup tastes delicious.",
      "l3g3-ret-dynamic": "The chef is tasting the soup right now.",
    },
    V1_L3_G3_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 v1-l3-g3 files strictly obey roadmap raw-line ceilings and pure LTR remediation formulas", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/v1-l3-g3-special-cases.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l3-g3-rules.ts", 175],
    ["src/lib/grammar-practice/topics/v1-l3-g3-items.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l3-g3-extra-items.ts", 110],
    ["src/lib/grammar-practice/topics/v1-l3-g3.ts", 150],
    ["src/lib/grammar-practice/registry.ts", 60],
    ["src/lib/grammar-practice/__tests__/v1-l3-g3.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
  }
  const persianRe = /[\u0600-\u06FF]/;
  for (const b of V1_L3_G3_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(persianRe.test(b.choiceEn), false, `choiceEn must be pure LTR: ${b.choiceEn}`);
  }
  for (const r of V1_L3_G3_TOPIC.remediation.comparisonRows) {
    assert.equal(persianRe.test(r.leftFormulaEn), false);
    assert.equal(persianRe.test(r.rightFormulaEn), false);
  }
});
