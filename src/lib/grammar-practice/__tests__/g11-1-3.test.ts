import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-11/grammar";
import { QUESTIONS_COMPREHENSIVE } from "../../../data/grade-11/questions-comprehensive";
import { QUESTIONS_LESSON_1 } from "../../../data/grade-11/questions-lesson-1";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G11_1_3_TOPIC } from "../topics/g11-1-3";

test("registry resolves all 14 topics (11 vision-one + 3 grade-11 lesson 1) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-11", "g11-1-3"), true);
  assert.equal(getGrammarPracticeTopic("grade-11", "g11-1-3"), G11_1_3_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 14);
  for (const k of ["vision-one:r1", "vision-one:l4-g3", "grade-11:g11-1-1", "grade-11:g11-1-2", "grade-11:g11-1-3"]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("g11-1-3 covers 8 verbatim textbook quiz seeds (6 L1 + 2 comprehensive), 9 textbook + 3 supplementary examples, and fixed L523 translation", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g11-1-3");
  assert.ok(sourceLesson, "Expected g11-1-3 in src/data/grade-11/grammar.ts");
  const sourceText = JSON.stringify(sourceLesson.blocks);
  const textbookEx = G11_1_3_TOPIC.examples.filter((e) => e.origin === "textbook");
  assert.equal(textbookEx.length, 9);
  assert.equal(G11_1_3_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 3);
  for (const ex of textbookEx) {
    assert.ok(sourceText.includes(ex.en), `Textbook example not verbatim in source: ${ex.en}`);
  }
  const sometimesEx = textbookEx.find((e) => e.en === "Sometimes I have lunch at work.");
  assert.equal(sometimesEx?.fa, "بعضی اوقات ناهار را در محل کار می‌خورم.");
  assert.ok(sourceText.includes("در شرکتم کار می‌خورم"), "Source grammar.ts must stay untouched");

  const normalize = (s: string) => s.replace(/_{3,}/g, "___").trim();
  const allPool = [...G11_1_3_TOPIC.items, ...G11_1_3_TOPIC.reinforcementItems, ...G11_1_3_TOPIC.transferItems];
  const l1Seeds = QUESTIONS_LESSON_1.filter((q) =>
    [
      "drop of water is made up", "more than two ________ languages", "attended the stadium",
      "butter do you need", "haven't been paid for two", "کدام جمله از نظر نگارش درست است؟",
    ].some((k) => q.text.includes(k)),
  );
  const compSeeds = QUESTIONS_COMPREHENSIVE.filter((q) =>
    ["adverb of manner", "adverb of time"].some((k) => q.text.includes(k)),
  );
  assert.equal(l1Seeds.length, 6);
  assert.equal(compSeeds.length, 2);
  for (const seed of [...l1Seeds, ...compSeeds]) {
    const match = allPool.find((it) => it.origin === "textbook" && normalize(it.promptEn) === normalize(seed.text));
    assert.ok(match, `Missing verbatim Grade 11 seed: ${seed.text}`);
    assert.deepEqual(match.options, seed.options);
    assert.ok(match.acceptedAnswers.includes(seed.options[seed.answer]!));
  }

  assert.equal(G11_1_3_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(G11_1_3_TOPIC.remediation.comparisonRows.length, 4);
  for (const item of G11_1_3_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(G11_1_3_TOPIC, item.transferItemId));
  }
  for (const id of G11_1_3_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(G11_1_3_TOPIC, id));
  }
});

test("all 4 g11-1-3 error codes fire accurately, hyphens separate from spelling, and q8 accepts end/front time with/without period", () => {
  const rules = G11_1_3_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 4);
  const item = (id: string) => findPracticeItemById(G11_1_3_TOPIC, id)!;
  const evalItem = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: item(id), rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(evalItem("g11-1-3-q3", "thousands / hundreds", 1).errorCode, "g11-1-3-pluralizing-exact-hundred-thousand");
  assert.equal(evalItem("g11-1-3-q6", "forty seven books").errorCode, "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun");
  assert.equal(evalItem("g11-1-3-q6", "forty-seven-books").errorCode, "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun");
  assert.equal(evalItem("g11-1-3-q6", "seventy-six-students").errorCode, "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun");
  assert.equal(evalItem("g11-1-3-q6", "forty-seven the books").errorCode, "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun");
  assert.equal(evalItem("g11-1-3-q6", "fourty-seven books").status, "spelling-mistake");

  const scC1 = G11_1_3_TOPIC.specialCases![0]!.consolidationItems[0]!;
  assert.equal(evaluatePracticeAnswer({ item: scC1, rawInput: "two hundreds thirty-five cities", topicErrorRules: rules }).errorCode, "g11-1-3-pluralizing-exact-hundred-thousand");
  assert.equal(evaluatePracticeAnswer({ item: scC1, rawInput: "two hundred thirty five cities", topicErrorRules: rules }).errorCode, "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun");
  assert.equal(evaluatePracticeAnswer({ item: scC1, rawInput: "two-hundred thirty-five cities", topicErrorRules: rules }).errorCode, "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun");
  assert.equal(evaluatePracticeAnswer({ item: scC1, rawInput: "two hundred thirty-five-cities", topicErrorRules: rules }).errorCode, "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun");
  assert.equal(evaluatePracticeAnswer({ item: scC1, rawInput: "two hundrd thirty-five cities", topicErrorRules: rules }).status, "spelling-mistake");

  assert.equal(evalItem("g11-1-3-ref-1", "I bought four interesting books and I don't rarely watch TV.", 2).errorCode, "g11-1-3-double-negative-with-seldom-rarely-hardly");
  assert.equal(evalItem("g11-1-3-ref-2", "How much / How often").errorCode, "g11-1-3-how-much-before-measure-unit");
  assert.equal(evalItem("g11-1-3-q8", "The children are playing football happily at the park right now.").status, "correct");
  assert.equal(evalItem("g11-1-3-q8", "The children are playing football happily at the park right now").status, "correct");
  assert.equal(evalItem("g11-1-3-q8", "Right now The children are playing football happily at the park.").status, "correct");
});

test("end-to-end grade-11:g11-1-3 session covers remediation, 3 formats, 6-step special case, and 2-part retrieval", () => {
  let s = completeDiagnosticPhase(
    answerDiagnosticItem(answerDiagnosticItem(createPracticeSession(G11_1_3_TOPIC), "g11-1-3-diag-1", 0), "g11-1-3-diag-2", 0),
  );
  for (const ans of [
    { rawInput: "much", selectedOptionIndex: 0 }, { rawInput: "millions", selectedOptionIndex: 2 },
    { rawInput: "thousand / hundred", selectedOptionIndex: 0 }, { rawInput: "months / some", selectedOptionIndex: 0 },
    { rawInput: "Twelve thousand eight hundred forty-two", selectedOptionIndex: 3 },
  ]) s = advancePracticeQueue(submitPracticeAnswer(s, G11_1_3_TOPIC, ans), G11_1_3_TOPIC);

  // Q6: 2 consecutive hyphen errors -> 3-branch/4-row remediation + 2 reinforcement items
  s = submitPracticeAnswer(s, G11_1_3_TOPIC, { rawInput: "forty seven books" });
  assert.equal(s.lastFeedback?.errorCode, "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun");
  s = submitPracticeAnswer(s, G11_1_3_TOPIC, { rawInput: "forty-seven-books" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g11-1-3-ref-1": { rawInput: "I bought four interesting books and I rarely watch TV.", selectedOptionIndex: 0 },
    "g11-1-3-ref-2": { rawInput: "How many / How often" },
    "g11-1-3-q6": { rawInput: "forty-seven books" },
    "g11-1-3-q7": { rawInput: "I take my children to school every day.", selectedOptionIndex: 0 },
    "g11-1-3-q8": { rawInput: "The children are playing football happily at the park right now." },
    "g11-1-3-tr-1": { rawInput: "fluently", selectedOptionIndex: 0 },
    "g11-1-3-tr-2": { rawInput: "Last week", selectedOptionIndex: 0 },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G11_1_3_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G11_1_3_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_1_3_TOPIC)?.id, "g11-1-3-sc-hundreds-and-measure-how-many");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_1_3_TOPIC);
  s = submitSpecialCaseAnswer(s, G11_1_3_TOPIC, { rawInput: "two hundreds / many", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G11_1_3_TOPIC);
  s = submitSpecialCaseAnswer(s, G11_1_3_TOPIC, { rawInput: "two hundred / many", selectedOptionIndex: 0 });
  assert.equal(s.specialCase.step, 6);
  s = submitSpecialCaseAnswer(s, G11_1_3_TOPIC, { rawInput: "two hundred thirty-five cities" });
  s = submitSpecialCaseAnswer(s, G11_1_3_TOPIC, { rawInput: "Thousands", selectedOptionIndex: 0 });

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G11_1_3_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g11-1-3-ret-order": "I bought four interesting books happily at the bookstore last week.",
    "g11-1-3-ret-how-many": "How many cups of coffee do you drink for breakfast?",
  }, G11_1_3_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 2);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 g11-1-3 files strictly obey raw-line caps, pure LTR formulas, and zero React/DOM imports", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/g11-1-3-special-case.ts`, 155], [`${gp}topics/g11-1-3-rules.ts`, 165],
    [`${gp}topics/g11-1-3-items.ts`, 185], [`${gp}topics/g11-1-3-extra-items.ts`, 110],
    [`${gp}topics/g11-1-3.ts`, 165], [`${gp}topics/grade-11-topics.ts`, 15],
    [`${gp}registry.ts`, 50], [`${gp}__tests__/g11-1-3.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const persianRe = /[\u0600-\u06FF]/;
  for (const b of G11_1_3_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(persianRe.test(b.choiceEn) || persianRe.test(b.exampleEn), false);
  }
  for (const r of G11_1_3_TOPIC.remediation.comparisonRows) {
    assert.equal(persianRe.test(r.leftFormulaEn) || persianRe.test(r.rightFormulaEn), false);
  }
});
