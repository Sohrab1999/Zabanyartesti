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
import { V1_L4_G2_TOPIC } from "../topics/v1-l4-g2";

test("registry resolves vision-one:l4-g2 alongside prior topics and keeps collocations:colloc-g-1 isolated", () => {
  assert.equal(hasGrammarPracticeTopic("vision-one", "l4-g2"), true);
  assert.equal(getGrammarPracticeTopic("vision-one", "l4-g2"), V1_L4_G2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  for (const k of [
    "vision-one:r1", "vision-one:r2", "vision-one:l1-g1", "vision-one:l1-g2",
    "vision-one:l2-g1", "vision-one:l3-g1", "vision-one:l3-g2", "vision-one:l3-g3",
    "vision-one:l4-g1", "vision-one:l4-g2",
  ]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("l4-g2 covers all 8 Lesson 4 textbook items verbatim, separates textbook/supplementary examples, and resolves linked IDs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "l4-g2");
  assert.ok(sourceLesson, "Expected l4-g2 in src/data/vision-one/grammar.ts");
  const sourceText = JSON.stringify(sourceLesson.blocks);
  const textbookEx = V1_L4_G2_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementaryEx = V1_L4_G2_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.equal(textbookEx.length, 4);
  assert.equal(supplementaryEx.length, 4);
  for (const phrase of ["in April", "on Friday evening", "at 8 o'clock", "last night", "on the bus", "from Tehran to Bukan"]) {
    assert.ok(sourceText.includes(phrase) && textbookEx.some((e) => e.en.includes(phrase)), `Missing textbook phrase: ${phrase}`);
  }

  const normalize = (s: string) => s.replace(/_{3,}/g, "___").trim();
  const allTopicItems = [
    ...V1_L4_G2_TOPIC.items, ...V1_L4_G2_TOPIC.reinforcementItems, ...V1_L4_G2_TOPIC.transferItems,
  ];
  const lesson4PrepositionSeeds = GRAMMAR_LESSONS.filter((q) => q.lesson === 4).slice(-8);
  assert.equal(lesson4PrepositionSeeds.length, 8);
  for (const seed of lesson4PrepositionSeeds) {
    const expectedAnswer = seed.options[seed.answer];
    const match = allTopicItems.find(
      (it) => it.origin === "textbook" && normalize(it.promptEn) === normalize(seed.text),
    );
    assert.ok(match, `Missing verbatim Lesson 4 textbook item: ${seed.text}`);
    assert.deepEqual(match.options, seed.options);
    assert.ok(match.acceptedAnswers.includes(expectedAnswer));
  }

  assert.equal(V1_L4_G2_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(V1_L4_G2_TOPIC.remediation.comparisonRows.length, 3);
  for (const item of V1_L4_G2_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(V1_L4_G2_TOPIC, item.transferItemId));
  }
  for (const id of V1_L4_G2_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(V1_L4_G2_TOPIC, id));
  }
});

test("all 5 l4-g2 error codes fire accurately on real items, spelling stays separate, and word-order accepts with/without period", () => {
  const rules = V1_L4_G2_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 5);
  const q1 = findPracticeItemById(V1_L4_G2_TOPIC, "v1-l4-g2-q1")!;
  const q2 = findPracticeItemById(V1_L4_G2_TOPIC, "v1-l4-g2-q2")!;
  const q5 = findPracticeItemById(V1_L4_G2_TOPIC, "v1-l4-g2-q5")!;
  const q6 = findPracticeItemById(V1_L4_G2_TOPIC, "v1-l4-g2-q6")!;
  const q7 = findPracticeItemById(V1_L4_G2_TOPIC, "v1-l4-g2-q7")!;
  const q8 = findPracticeItemById(V1_L4_G2_TOPIC, "v1-l4-g2-q8")!;

  assert.equal(evaluatePracticeAnswer({ item: q1, rawInput: "in", selectedOptionIndex: 0, topicErrorRules: rules }).errorCode, "l4g2-time-scale-confusion");
  assert.equal(evaluatePracticeAnswer({ item: q2, rawInput: "in", selectedOptionIndex: 0, topicErrorRules: rules }).errorCode, "l4g2-place-prep-confusion");
  assert.equal(evaluatePracticeAnswer({ item: q5, rawInput: "at / in", selectedOptionIndex: 1, topicErrorRules: rules }).errorCode, "l4g2-transport-prep-error");
  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "among", topicErrorRules: rules }).errorCode, "l4g2-between-vs-among");
  assert.equal(evaluatePracticeAnswer({ item: q7, rawInput: "at", selectedOptionIndex: 1, topicErrorRules: rules }).errorCode, "l4g2-prep-before-last-next-every");

  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "betwen", topicErrorRules: rules }).status, "spelling-mistake");
  assert.equal(evaluatePracticeAnswer({ item: q6, rawInput: "between", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q8, rawInput: "We traveled from Tehran to Bukan on Friday evening.", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: q8, rawInput: "We traveled from Tehran to Bukan on Friday evening", topicErrorRules: rules }).status, "correct");
});

test("end-to-end vision-one:l4-g2 session covers 3-branch remediation, 3 formats, 6-step special case, and 3-sentence travel retrieval", () => {
  let s = createPracticeSession(V1_L4_G2_TOPIC);
  s = answerDiagnosticItem(s, "v1-l4-g2-diag-1", 0);
  s = answerDiagnosticItem(s, "v1-l4-g2-diag-2", 0);
  s = completeDiagnosticPhase(s);

  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G2_TOPIC, { rawInput: "at", selectedOptionIndex: 1 }), V1_L4_G2_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G2_TOPIC, { rawInput: "at", selectedOptionIndex: 1 }), V1_L4_G2_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G2_TOPIC, { rawInput: "on", selectedOptionIndex: 0 }), V1_L4_G2_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G2_TOPIC, { rawInput: "on / in", selectedOptionIndex: 2 }), V1_L4_G2_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G2_TOPIC, { rawInput: "by / in", selectedOptionIndex: 0 }), V1_L4_G2_TOPIC);
  s = advancePracticeQueue(submitPracticeAnswer(s, V1_L4_G2_TOPIC, { rawInput: "between" }), V1_L4_G2_TOPIC);

  // Q7: 2 consecutive errors -> trigger 3-branch / 3-row remediation + 2 reinforcement items
  s = submitPracticeAnswer(s, V1_L4_G2_TOPIC, { rawInput: "at", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "l4g2-prep-before-last-next-every");
  s = submitPracticeAnswer(s, V1_L4_G2_TOPIC, { rawInput: "at", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "v1-l4-g2-ref-1": { rawInput: "— (بدون حرف اضافه)", selectedOptionIndex: 0 },
    "v1-l4-g2-ref-2": { rawInput: "at", selectedOptionIndex: 2 },
    "v1-l4-g2-q7": { rawInput: "— (بدون حرف اضافه)", selectedOptionIndex: 0 },
    "v1-l4-g2-q8": { rawInput: "We traveled from Tehran to Bukan on Friday evening." },
    "v1-l4-g2-tr-1": { rawInput: "on / in", selectedOptionIndex: 0 },
    "v1-l4-g2-tr-2": { rawInput: "in / on", selectedOptionIndex: 1 },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, V1_L4_G2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, V1_L4_G2_TOPIC);
  }

  // 6-step special case: line 376 zero-prep exception & day+part contrast
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, V1_L4_G2_TOPIC)?.id, "v1-l4-g2-sc-zero-prep");
  assert.equal(checkCompletionCriteria(s, V1_L4_G2_TOPIC).isComplete, false);
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, V1_L4_G2_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L4_G2_TOPIC, { rawInput: "at", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, V1_L4_G2_TOPIC);
  s = submitSpecialCaseAnswer(s, V1_L4_G2_TOPIC, { rawInput: "— (بدون حرف اضافه)", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L4_G2_TOPIC, { rawInput: "in / on", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L4_G2_TOPIC, { rawInput: "— / at", selectedOptionIndex: 0 });
  s = submitSpecialCaseAnswer(s, V1_L4_G2_TOPIC, { rawInput: "by / on", selectedOptionIndex: 0 });

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.deepEqual(s.specialCase.passedIds, ["v1-l4-g2-sc-zero-prep"]);
  assert.equal(s.correctFormats.length, 3);

  const ret = checkRetrievalSubmission(
    {
      "l4g2-ret-time": "We are going to Shiraz in spring on Friday evening.",
      "l4g2-ret-route": "We travel from Tehran to Bukan by bus.",
      "l4g2-ret-zero": "My family will visit Mashhad next week.",
    },
    V1_L4_G2_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 v1-l4-g2 files strictly obey roadmap raw-line ceilings, pure LTR formulas, and zero React/DOM imports", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/v1-l4-g2-special-case.ts", 155],
    ["src/lib/grammar-practice/topics/v1-l4-g2-rules.ts", 165],
    ["src/lib/grammar-practice/topics/v1-l4-g2-items.ts", 185],
    ["src/lib/grammar-practice/topics/v1-l4-g2-extra-items.ts", 100],
    ["src/lib/grammar-practice/topics/v1-l4-g2.ts", 155],
    ["src/lib/grammar-practice/registry.ts", 65],
    ["src/lib/grammar-practice/__tests__/v1-l4-g2.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const persianRe = /[\u0600-\u06FF]/;
  for (const b of V1_L4_G2_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(persianRe.test(b.choiceEn), false, `choiceEn must be pure LTR: ${b.choiceEn}`);
    assert.equal(persianRe.test(b.exampleEn), false, `exampleEn must be pure LTR: ${b.exampleEn}`);
  }
  for (const r of V1_L4_G2_TOPIC.remediation.comparisonRows) {
    assert.equal(persianRe.test(r.leftFormulaEn), false);
    assert.equal(persianRe.test(r.rightFormulaEn), false);
  }
});
