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
import { G11_2_1_TOPIC } from "../topics/g11-2-1";

test("registry resolves all 15 topics (11 vision-one + 4 grade-11) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-11", "g11-2-1"), true);
  assert.equal(getGrammarPracticeTopic("grade-11", "g11-2-1"), G11_2_1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 15);
  for (const k of ["vision-one:r1", "vision-one:l4-g3", "grade-11:g11-1-1", "grade-11:g11-1-2", "grade-11:g11-1-3", "grade-11:g11-2-1"]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("g11-2-1 covers 12 verbatim textbook quiz seeds (11 L2 + 1 comprehensive), 10 textbook + 4 supplementary examples, and fixed title", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g11-2-1");
  assert.ok(sourceLesson, "Expected g11-2-1 in src/data/grade-11/grammar.ts");
  assert.equal(G11_2_1_TOPIC.titleFa, "زمان حال کامل (ماضی نقلی)");
  assert.ok(sourceLesson.titleFa.includes("نقیل ماضی"), "Source grammar.ts must stay untouched");

  const sourceText = JSON.stringify(sourceLesson.blocks);
  const textbookEx = G11_2_1_TOPIC.examples.filter((e) => e.origin === "textbook");
  assert.equal(textbookEx.length, 10);
  assert.equal(G11_2_1_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 4);
  for (const ex of textbookEx) assert.ok(sourceText.includes(ex.en), `Not verbatim in source: ${ex.en}`);

  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  const allPool = [
    ...G11_2_1_TOPIC.items, ...G11_2_1_TOPIC.reinforcementItems, ...G11_2_1_TOPIC.transferItems,
    ...(G11_2_1_TOPIC.specialCases ?? []).flatMap((sc) => sc.consolidationItems),
  ];
  const l2Keys = [
    "smart phones, tablets", "a letter in English so far", "What have you done since", "haven't been to Sweden",
    "the beginning of the year", "What a boring film", "the third time my car", "this book two weeks ago",
    "Can I borrow your car?", "Mr. Thomson has just received", "better football player than I am",
  ];
  const l2Seeds = QUESTIONS_LESSON_2.filter((q) => l2Keys.some((k) => q.text.includes(k)));
  const compSeeds = QUESTIONS_COMPREHENSIVE.filter((q) => q.text.includes("old grandfather"));
  assert.equal(l2Seeds.length, 11);
  assert.equal(compSeeds.length, 1);
  for (const seed of [...l2Seeds, ...compSeeds]) {
    const match = allPool.find((it) => it.origin === "textbook" && norm(it.promptEn) === norm(seed.text));
    assert.ok(match, `Missing verbatim seed: ${seed.text}`);
    assert.deepEqual(match.options, seed.options);
    assert.ok(match.acceptedAnswers.includes(seed.options[seed.answer]!));
  }

  assert.equal(G11_2_1_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(G11_2_1_TOPIC.remediation.comparisonRows.length, 4);
  assert.equal(G11_2_1_TOPIC.remediation.referenceAction?.viewId, "verbs");
  for (const item of G11_2_1_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(G11_2_1_TOPIC, item.transferItemId));
  }
  for (const id of G11_2_1_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(G11_2_1_TOPIC, id));
  }
});

test("all 5 g11-2-1 error codes fire accurately, contractions & spelling separate cleanly, and q8 accepts with/without period", () => {
  const rules = G11_2_1_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 5);
  const evalItem = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G11_2_1_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(evalItem("g11-2-1-q5", "have bought / had", 1).errorCode, "g11-2-1-past-adverb-with-perfect");
  assert.equal(evalItem("g11-2-1-q1", "wrote", 2).errorCode, "g11-2-1-v2-or-base-instead-of-pp");
  assert.equal(evalItem("g11-2-1-q4", "have got up", 0).errorCode, "g11-2-1-since-for-or-since-tense-confusion");
  assert.equal(evalItem("g11-2-1-q3", "already", 2).errorCode, "g11-2-1-yet-already-position-or-polarity");
  assert.equal(evalItem("g11-2-1-tr-1", "have had", 1).errorCode, "g11-2-1-subject-have-has-mismatch");

  assert.equal(evalItem("g11-2-1-q6", "hasn't finished").status, "correct");
  assert.equal(evalItem("g11-2-1-q6", "has not finished").status, "correct");
  assert.equal(evalItem("g11-2-1-q6", "didn't finish").errorCode, "g11-2-1-past-adverb-with-perfect");
  assert.equal(evalItem("g11-2-1-q6", "haven't finished").errorCode, "g11-2-1-subject-have-has-mismatch");
  assert.equal(evalItem("g11-2-1-q6", "hasn't finish").errorCode, "g11-2-1-v2-or-base-instead-of-pp");
  assert.equal(evalItem("g11-2-1-q6", "hasn't finishd").status, "spelling-mistake");

  const sc1C1 = G11_2_1_TOPIC.specialCases![0]!.consolidationItems[0]!;
  assert.equal(evaluatePracticeAnswer({ item: sc1C1, rawInput: "has lived", topicErrorRules: rules }).status, "correct");
  assert.equal(evaluatePracticeAnswer({ item: sc1C1, rawInput: "'s lived", topicErrorRules: rules }).status, "correct");
  assert.equal(evalItem("g11-2-1-q8", "She has cleaned the rooms since she got up.").status, "correct");
  assert.equal(evalItem("g11-2-1-q8", "She has cleaned the rooms since she got up").status, "correct");
});

test("end-to-end grade-11:g11-2-1 session covers 3-item diagnostic, remediation, 3 formats, 2 special cases, and 3-part retrieval", () => {
  let s = createPracticeSession(G11_2_1_TOPIC);
  for (const id of ["g11-2-1-diag-1", "g11-2-1-diag-2", "g11-2-1-diag-3"]) s = answerDiagnosticItem(s, id, 0);
  s = completeDiagnosticPhase(s);
  for (const ans of [
    { rawInput: "written", selectedOptionIndex: 3 }, { rawInput: "since", selectedOptionIndex: 0 },
    { rawInput: "yet", selectedOptionIndex: 1 }, { rawInput: "got up", selectedOptionIndex: 2 },
  ]) s = advancePracticeQueue(submitPracticeAnswer(s, G11_2_1_TOPIC, ans), G11_2_1_TOPIC);

  // Q5: 2 consecutive past-vs-perfect errors -> remediation + ref-1, ref-2, q6 (fill-blank), q7, q8 (word-order)
  s = submitPracticeAnswer(s, G11_2_1_TOPIC, { rawInput: "have bought / had", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g11-2-1-past-adverb-with-perfect");
  s = submitPracticeAnswer(s, G11_2_1_TOPIC, { rawInput: "bought / had", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g11-2-1-ref-1": { rawInput: "has created", selectedOptionIndex: 1 },
    "g11-2-1-ref-2": { rawInput: "has broken", selectedOptionIndex: 3 },
    "g11-2-1-q6": { rawInput: "hasn't finished" },
    "g11-2-1-q7": { rawInput: "I've ever seen", selectedOptionIndex: 2 },
    "g11-2-1-q8": { rawInput: "She has cleaned the rooms since she got up." },
  };
  for (let i = 0; i < 8 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G11_2_1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G11_2_1_TOPIC);
  }

  // Special Case 1: since + Simple Past & mandatory for in negative (deliberate Step 4 -> 5 -> 4 -> 6)
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_2_1_TOPIC)?.id, "g11-2-1-sc-since-and-negative-for");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_2_1_TOPIC);
  s = submitSpecialCaseAnswer(s, G11_2_1_TOPIC, { rawInput: "He has written three poems since he has arrived.", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G11_2_1_TOPIC);
  for (const a of [
    { rawInput: "He has written three poems since he arrived.", selectedOptionIndex: 0 },
    { rawInput: "has lived" },
    { rawInput: "I haven't seen him for five years, and I haven't decided yet.", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G11_2_1_TOPIC, a);

  // Special Case 2: exact past border & always/never in Present Perfect
  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_2_1_TOPIC)?.id, "g11-2-1-sc-past-border-and-always");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_2_1_TOPIC);
  for (const a of [
    { rawInput: "We saw this movie several times last year, and we've always liked it.", selectedOptionIndex: 0 },
    { rawInput: "written", selectedOptionIndex: 0 }, { rawInput: "hasn't decided", selectedOptionIndex: 2 },
  ]) s = submitSpecialCaseAnswer(s, G11_2_1_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G11_2_1_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g11-2-1-ret-since": "She has lived in Tabriz since she moved here in 1398.",
    "g11-2-1-ret-contrast": "I bought this book two weeks ago and I have had it for two weeks.",
    "g11-2-1-ret-neg-for": "They haven't visited their uncle for three months.",
  }, G11_2_1_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 g11-2-1 files obey raw-line caps, pure LTR formulas, and zero React/DOM imports", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/g11-2-1-special-case-since.ts`, 140], [`${gp}topics/g11-2-1-special-case-past.ts`, 140],
    [`${gp}topics/g11-2-1-rules.ts`, 165], [`${gp}topics/g11-2-1-items.ts`, 185],
    [`${gp}topics/g11-2-1-extra-items.ts`, 115], [`${gp}topics/g11-2-1.ts`, 165],
    [`${gp}topics/grade-11-topics.ts`, 15], [`${gp}registry.ts`, 50], [`${gp}__tests__/g11-2-1.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const fa = /[\u0600-\u06FF]/;
  for (const b of G11_2_1_TOPIC.remediation.decisionBranches ?? []) assert.equal(fa.test(b.choiceEn) || fa.test(b.exampleEn), false);
  for (const r of G11_2_1_TOPIC.remediation.comparisonRows) assert.equal(fa.test(r.leftFormulaEn) || fa.test(r.rightFormulaEn), false);
});
