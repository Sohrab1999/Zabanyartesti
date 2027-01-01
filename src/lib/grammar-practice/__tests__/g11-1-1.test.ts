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
import { G11_1_1_TOPIC } from "../topics/g11-1-1";

test("registry resolves all 11 vision-one topics plus grade-11:g11-1-1 and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-11", "g11-1-1"), true);
  assert.equal(getGrammarPracticeTopic("grade-11", "g11-1-1"), G11_1_1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 12);
  for (const k of [
    "vision-one:r1", "vision-one:r2", "vision-one:l1-g1", "vision-one:l1-g2", "vision-one:l2-g1",
    "vision-one:l3-g1", "vision-one:l3-g2", "vision-one:l3-g3", "vision-one:l4-g1", "vision-one:l4-g2",
    "vision-one:l4-g3", "grade-11:g11-1-1",
  ]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("g11-1-1 covers all 5 textbook quiz items verbatim, 7 textbook examples + 3 supplementary, and resolves linked IDs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g11-1-1");
  assert.ok(sourceLesson, "Expected g11-1-1 in src/data/grade-11/grammar.ts");
  const sourceText = JSON.stringify(sourceLesson.blocks);
  const textbookEx = G11_1_1_TOPIC.examples.filter((e) => e.origin === "textbook");
  assert.equal(textbookEx.length, 7);
  assert.equal(G11_1_1_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 3);
  for (const sentence of [
    "I have pen. → I have a pen.",
    "Raman is drinking a glass of milk now.",
    "He drank three glasses of milk last night.",
    "My father bought one kilo of meat yesterday.",
    "He didn't buy two kilos of meat yesterday.",
    "There is a lot of snow on the street.",
    "Sadly, there isn't any good news about your son and his terrible car accident.",
  ]) {
    assert.ok(sourceText.includes(sentence) && textbookEx.some((e) => e.en === sentence), `Missing: ${sentence}`);
  }

  const normalize = (s: string) => s.replace(/_{3,}/g, "___").trim();
  const seeds = [
    ...QUESTIONS_LESSON_1.filter((q) =>
      ["information to tell me", "roads this morning", "For the picnic", "bakery to buy three"].some((k) => q.text.includes(k)),
    ),
    ...QUESTIONS_COMPREHENSIVE.filter((q) => q.text.includes("کیسه‌ای برنج")),
  ];
  assert.equal(seeds.length, 5);
  for (const seed of seeds) {
    const match = G11_1_1_TOPIC.items.find((it) => it.origin === "textbook" && normalize(it.promptEn) === normalize(seed.text));
    assert.ok(match, `Missing verbatim Grade 11 seed: ${seed.text}`);
    assert.deepEqual(match.options, seed.options);
    assert.ok(match.acceptedAnswers.includes(seed.options[seed.answer]));
  }

  assert.equal(G11_1_1_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(G11_1_1_TOPIC.remediation.comparisonRows.length, 3);
  for (const item of G11_1_1_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(G11_1_1_TOPIC, item.transferItemId));
  }
  for (const id of G11_1_1_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(G11_1_1_TOPIC, id));
  }
});

test("all 4 g11-1-1 error codes fire accurately, line-55 trap is caught, spelling stays separate, and q8 accepts with/without period", () => {
  const rules = G11_1_1_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 4);
  const item = (id: string) => findPracticeItemById(G11_1_1_TOPIC, id)!;
  const evalItem = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: item(id), rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(evalItem("g11-1-1-q3", "I have pen in my bag.", 1).errorCode, "g11-1-1-bare-singular-countable");
  assert.equal(evalItem("g11-1-1-q3", "I have red pen in my bag.", 2).errorCode, "g11-1-1-bare-singular-countable");
  assert.equal(evalItem("g11-1-1-q4", "were much traffic", 2).errorCode, "g11-1-1-plural-verb-with-uncountable-or-news");
  assert.equal(evalItem("g11-1-1-q7", "fruits, breads and eggs", 2).errorCode, "g11-1-1-pluralizing-uncountable");
  assert.equal(evalItem("g11-1-1-q6", "glass of milks").errorCode, "g11-1-1-pluralizing-noun-instead-of-measure-unit");
  assert.equal(evalItem("g11-1-1-ref-2", "are").errorCode, "g11-1-1-plural-verb-with-uncountable-or-news");

  assert.equal(evalItem("g11-1-1-q6", "glases of milk").status, "spelling-mistake");
  assert.equal(evalItem("g11-1-1-q8", "Sadly, there isn't any good news about your son.").status, "correct");
  assert.equal(evalItem("g11-1-1-q8", "Sadly, there isn't any good news about your son").status, "correct");
  assert.equal(evalItem("g11-1-1-q8", "Sadly, any good news there isn't about your son.").errorCode, "g11-1-1-plural-verb-with-uncountable-or-news");
});

test("end-to-end grade-11:g11-1-1 session covers 3-branch remediation, 3 formats, 6-step special case, and 2-part retrieval", () => {
  let s = completeDiagnosticPhase(
    answerDiagnosticItem(answerDiagnosticItem(createPracticeSession(G11_1_1_TOPIC), "g11-1-1-diag-1", 0), "g11-1-1-diag-2", 0),
  );
  for (const ans of [
    { rawInput: "He has bought a bag of rice.", selectedOptionIndex: 0 }, { rawInput: "pieces of", selectedOptionIndex: 2 },
    { rawInput: "I have a red pen in my bag.", selectedOptionIndex: 0 }, { rawInput: "was much traffic", selectedOptionIndex: 0 },
    { rawInput: "guests / loaves of bread", selectedOptionIndex: 3 },
  ]) s = advancePracticeQueue(submitPracticeAnswer(s, G11_1_1_TOPIC, ans), G11_1_1_TOPIC);

  // Q6: 2 consecutive measure-unit errors -> 3-branch/3-row remediation + 2 reinforcement items
  s = submitPracticeAnswer(s, G11_1_1_TOPIC, { rawInput: "glass of milks" });
  assert.equal(s.lastFeedback?.errorCode, "g11-1-1-pluralizing-noun-instead-of-measure-unit");
  s = submitPracticeAnswer(s, G11_1_1_TOPIC, { rawInput: "glass of milk" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g11-1-1-ref-1": { rawInput: "advice / information", selectedOptionIndex: 0 },
    "g11-1-1-ref-2": { rawInput: "is" },
    "g11-1-1-q6": { rawInput: "glasses of milk" },
    "g11-1-1-q7": { rawInput: "fruit, bread and eggs", selectedOptionIndex: 1 },
    "g11-1-1-q8": { rawInput: "Sadly, there isn't any good news about your son." },
    "g11-1-1-tr-1": { rawInput: "bar / tube / jar", selectedOptionIndex: 0 },
    "g11-1-1-tr-2": { rawInput: "is / snow", selectedOptionIndex: 0 },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G11_1_1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G11_1_1_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_1_1_TOPIC)?.id, "g11-1-1-sc-persian-trap-and-s-nouns");
  assert.equal(checkCompletionCriteria(s, G11_1_1_TOPIC).isComplete, false);
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_1_1_TOPIC);
  s = submitSpecialCaseAnswer(s, G11_1_1_TOPIC, { rawInput: "are / pieces / advice", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G11_1_1_TOPIC);
  for (const a of [
    { rawInput: "is / pieces / advice", selectedOptionIndex: 0 }, { rawInput: "There is good news and a lot of furniture in this room.", selectedOptionIndex: 0 },
    { rawInput: "is / information", selectedOptionIndex: 0 }, { rawInput: "a piece of / advice / homework", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G11_1_1_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G11_1_1_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    { "g11-1-1-ret-measures": "three glasses of milk, two loaves of bread, two pieces of advice", "g11-1-1-ret-news": "Sadly, there isn't any good news today." },
    G11_1_1_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 g11-1-1 files strictly obey raw-line ceilings, pure LTR formulas, and zero React/DOM imports", () => {
  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g11-1-1-special-case.ts", 165],
    ["src/lib/grammar-practice/topics/g11-1-1-rules.ts", 165],
    ["src/lib/grammar-practice/topics/g11-1-1-items.ts", 185],
    ["src/lib/grammar-practice/topics/g11-1-1-extra-items.ts", 100],
    ["src/lib/grammar-practice/topics/g11-1-1.ts", 155],
    ["src/lib/grammar-practice/topics/vision-one-topics.ts", 25],
    ["src/lib/grammar-practice/topics/grade-11-topics.ts", 15],
    ["src/lib/grammar-practice/registry.ts", 50],
    ["src/lib/grammar-practice/__tests__/g11-1-1.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const persianRe = /[\u0600-\u06FF]/;
  for (const b of G11_1_1_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(persianRe.test(b.choiceEn) || persianRe.test(b.exampleEn), false);
  }
  for (const r of G11_1_1_TOPIC.remediation.comparisonRows) {
    assert.equal(persianRe.test(r.leftFormulaEn) || persianRe.test(r.rightFormulaEn), false);
  }
});
