import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-11/grammar";
import { QUESTIONS_COMPREHENSIVE } from "../../../data/grade-11/questions-comprehensive";
import { QUESTIONS_LESSON_2 } from "../../../data/grade-11/questions-lesson-2";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G11_2_2_TOPIC } from "../topics/g11-2-2";

test("registry resolves all 16 topics (11 vision-one + 5 grade-11) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-11", "g11-2-2"), true);
  assert.equal(getGrammarPracticeTopic("grade-11", "g11-2-2"), G11_2_2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 16);
  for (const k of ["vision-one:r1", "vision-one:l4-g3", "grade-11:g11-1-1", "grade-11:g11-1-3", "grade-11:g11-2-1", "grade-11:g11-2-2"]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("g11-2-2 matches 5 verbatim grammar examples, 3 authentic source seeds (L40, L82, L106), Konkur test L808, and linked IDs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g11-2-2");
  assert.ok(sourceLesson, "Expected g11-2-2 in src/data/grade-11/grammar.ts");
  const sourceText = JSON.stringify(sourceLesson.blocks);
  const textbookEx = G11_2_2_TOPIC.examples.filter((e) => e.origin === "textbook");
  assert.equal(textbookEx.length, 5);
  assert.equal(G11_2_2_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 4);
  for (const ex of textbookEx) assert.ok(sourceText.includes(ex.en), `Not verbatim in source: ${ex.en}`);

  const q4 = findPracticeItemById(G11_2_2_TOPIC, "g11-2-2-q4")!;
  assert.ok(sourceText.includes("Where are the letters I put on the kitchen table?"));
  assert.equal(q4.fullSentenceEn, "A: Where are the letters I put on the kitchen table? — B: I picked them up and took them to the post office.");
  assert.equal(q4.options?.[1], "picked them up");

  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  const allPool = [
    ...G11_2_2_TOPIC.items, ...G11_2_2_TOPIC.reinforcementItems, ...G11_2_2_TOPIC.transferItems,
    ...(G11_2_2_TOPIC.specialCases ?? []).flatMap((sc) => sc.consolidationItems),
  ];
  const seeds = [
    QUESTIONS_LESSON_2.find((q) => q.text.includes("find somebody to ________ the children"))!,
    QUESTIONS_COMPREHENSIVE.find((q) => q.text.includes("car parked just on the corner"))!,
    QUESTIONS_COMPREHENSIVE.find((q) => q.text.includes("very impolite behavior that my friend"))!,
  ];
  assert.equal(seeds.filter(Boolean).length, 3);
  for (const seed of seeds) {
    const match = allPool.find((it) => it.origin === "textbook" && norm(it.promptEn) === norm(seed.text));
    assert.ok(match, `Missing verbatim seed: ${seed.text}`);
    assert.deepEqual(match.options, seed.options);
    assert.ok(match.acceptedAnswers.includes(seed.options[seed.answer]!));
  }

  assert.equal(G11_2_2_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(G11_2_2_TOPIC.remediation.comparisonRows.length, 4);
  for (const item of G11_2_2_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(G11_2_2_TOPIC, item.transferItemId));
  }
  for (const id of G11_2_2_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(G11_2_2_TOPIC, id));
  }
});

test("all 4 g11-2-2 error codes fire accurately, q7 accepts both noun orders, q6 separates spelling, and q8 accepts with/without period", () => {
  const rules = G11_2_2_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 4);
  const evalItem = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G11_2_2_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(evalItem("g11-2-2-q2", "turn down it", 1).errorCode, "g11-2-2-pronoun-after-separable");
  assert.equal(evalItem("g11-2-2-q1", "listen it to", 1).errorCode, "g11-2-2-split-inseparable");
  assert.equal(evalItem("g11-2-2-q3", "afraid of it", 2).errorCode, "g11-2-2-pronoun-agreement");
  assert.equal(evalItem("g11-2-2-q3", "afraid of they", 3).errorCode, "g11-2-2-subject-pronoun-used");

  assert.equal(evalItem("g11-2-2-q6", "give it back").status, "correct");
  assert.equal(evalItem("g11-2-2-q6", "give back it").errorCode, "g11-2-2-pronoun-after-separable");
  assert.equal(evalItem("g11-2-2-q6", "give them back").errorCode, "g11-2-2-pronoun-agreement");
  assert.equal(evalItem("g11-2-2-q6", "give he back").errorCode, "g11-2-2-subject-pronoun-used");
  assert.equal(evalItem("g11-2-2-q6", "giv it back").status, "spelling-mistake");

  assert.equal(evalItem("g11-2-2-q7", "turn on the TV").status, "correct");
  assert.equal(evalItem("g11-2-2-q7", "turn the TV on").status, "correct");
  assert.equal(evalItem("g11-2-2-q7", "turn on it").errorCode, "g11-2-2-pronoun-after-separable");

  assert.equal(evalItem("g11-2-2-q8", "I picked them up and took them to the post office.").status, "correct");
  assert.equal(evalItem("g11-2-2-q8", "I picked them up and took them to the post office").status, "correct");
  assert.equal(evalItem("g11-2-2-q8", "I picked up them and took them to the post office.").errorCode, "g11-2-2-pronoun-after-separable");
});

test("end-to-end grade-11:g11-2-2 session covers diagnostic, remediation, 3 formats, 2 special cases, and 3-part retrieval", () => {
  let s = createPracticeSession(G11_2_2_TOPIC);
  for (const id of ["g11-2-2-diag-1", "g11-2-2-diag-2", "g11-2-2-diag-3"]) s = answerDiagnosticItem(s, id, 0);
  s = completeDiagnosticPhase(s);
  for (const ans of [
    { rawInput: "listen to it", selectedOptionIndex: 0 }, { rawInput: "turn it down", selectedOptionIndex: 0 },
    { rawInput: "afraid of them", selectedOptionIndex: 0 }, { rawInput: "picked them up", selectedOptionIndex: 1 },
  ]) s = advancePracticeQueue(submitPracticeAnswer(s, G11_2_2_TOPIC, ans), G11_2_2_TOPIC);

  s = submitPracticeAnswer(s, G11_2_2_TOPIC, { rawInput: "put on it / depend on him", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g11-2-2-pronoun-after-separable");
  s = submitPracticeAnswer(s, G11_2_2_TOPIC, { rawInput: "put on it / depend on him", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g11-2-2-ref-1": { rawInput: "look after", selectedOptionIndex: 3 },
    "g11-2-2-ref-2": { rawInput: "waiting for it" },
    "g11-2-2-q6": { rawInput: "give it back" },
    "g11-2-2-q7": { rawInput: "turn the TV on" },
    "g11-2-2-q8": { rawInput: "I picked them up and took them to the post office." },
  };
  for (let i = 0; i < 8 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G11_2_2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G11_2_2_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_2_2_TOPIC)?.id, "g11-2-2-sc-look-up-and-on-trap");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_2_2_TOPIC);
  s = submitSpecialCaseAnswer(s, G11_2_2_TOPIC, { rawInput: "Look it up.", selectedOptionIndex: 2 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G11_2_2_TOPIC);
  for (const a of [
    { rawInput: "Depend him on.", selectedOptionIndex: 3 },
    { rawInput: "it on / on it" },
    { rawInput: "Look them up in the dictionary, then get on the bus.", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G11_2_2_TOPIC, a);

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_2_2_TOPIC)?.id, "g11-2-2-sc-agreement-and-adj-prep");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_2_2_TOPIC);
  for (const a of [
    { rawInput: "Your shoes are dirty; take them off. I'm tired of them.", selectedOptionIndex: 0 },
    { rawInput: "ashamed", selectedOptionIndex: 3 }, { rawInput: "him up" },
  ]) s = submitSpecialCaseAnswer(s, G11_2_2_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G11_2_2_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g11-2-2-ret-sep": "I picked them up from the kitchen table.",
    "g11-2-2-ret-insep": "We must wait for her at the bus station.",
    "g11-2-2-ret-pair": "Put your jacket on and depend on him.",
  }, G11_2_2_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 g11-2-2 files obey raw-line caps, pure LTR formulas, and zero React/DOM imports", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/g11-2-2-special-case-look-up.ts`, 140], [`${gp}topics/g11-2-2-special-case-pronouns.ts`, 140],
    [`${gp}topics/g11-2-2-rules.ts`, 165], [`${gp}topics/g11-2-2-items.ts`, 185],
    [`${gp}topics/g11-2-2-extra-items.ts`, 115], [`${gp}topics/g11-2-2.ts`, 165],
    [`${gp}topics/grade-11-topics.ts`, 15], [`${gp}registry.ts`, 50], [`${gp}__tests__/g11-2-2.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const fa = /[\u0600-\u06FF]/;
  for (const b of G11_2_2_TOPIC.remediation.decisionBranches ?? []) assert.equal(fa.test(b.choiceEn) || fa.test(b.exampleEn), false);
  for (const r of G11_2_2_TOPIC.remediation.comparisonRows) assert.equal(fa.test(r.leftFormulaEn) || fa.test(r.rightFormulaEn), false);
});
