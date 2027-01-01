import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-11/grammar";
import { QUESTIONS_COMPREHENSIVE } from "../../../data/grade-11/questions-comprehensive";
import { QUESTIONS_LESSON_3 } from "../../../data/grade-11/questions-lesson-3";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G11_3_2_TOPIC } from "../topics/g11-3-2";

test("registry resolves all 19 topics (11 vision-one + 8 grade-11, Lesson 3: 2/3) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-11", "g11-3-2"), true);
  assert.equal(getGrammarPracticeTopic("grade-11", "g11-3-2"), G11_3_2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 19);
  for (const k of ["vision-one:r1", "vision-one:l4-g3", "grade-11:g11-1-1", "grade-11:g11-3-1", "grade-11:g11-3-2"]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("g11-3-2 matches 10 verbatim grammar examples, all authentic source seeds (L40, L53, L55, L58, L66, C40), and linked IDs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g11-3-2");
  assert.ok(sourceLesson, "Expected g11-3-2 in src/data/grade-11/grammar.ts");
  const sourceText = JSON.stringify(sourceLesson.blocks);
  const textbookEx = G11_3_2_TOPIC.examples.filter((e) => e.origin === "textbook");
  assert.equal(textbookEx.length, 10);
  assert.equal(G11_3_2_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 4);
  for (const ex of textbookEx) assert.ok(sourceText.includes(ex.en), `Not verbatim in source: ${ex.en}`);

  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  const allPool = [
    ...G11_3_2_TOPIC.items, ...G11_3_2_TOPIC.reinforcementItems, ...G11_3_2_TOPIC.transferItems,
    ...(G11_3_2_TOPIC.specialCases ?? []).flatMap((sc) => sc.consolidationItems),
  ];
  const exactSeeds = [
    QUESTIONS_LESSON_3.find((q) => q.text.includes("Hamid has never been in Shiraz"))!,
    QUESTIONS_LESSON_3.find((q) => q.text.includes("saw a lion at the zoo"))!,
    QUESTIONS_LESSON_3.find((q) => q.text.includes("dark in the room and she got"))!,
    QUESTIONS_LESSON_3.find((q) => q.text.includes("Ali works very hard"))!,
    QUESTIONS_COMPREHENSIVE.find((q) => q.text.includes("going to Yazd"))!,
  ];
  assert.equal(exactSeeds.filter(Boolean).length, 5);
  for (const seed of exactSeeds) {
    const match = allPool.find((it) => it.origin === "textbook" && norm(it.promptEn) === norm(seed.text));
    assert.ok(match, `Missing verbatim seed: ${seed.text}`);
    assert.deepEqual(match.options, seed.options);
    assert.ok(match.acceptedAnswers.includes(seed.options[seed.answer]!));
  }
  const l40 = QUESTIONS_LESSON_3.find((q) => q.text.includes("my teacher seemed"))!;
  const tr1 = findPracticeItemById(G11_3_2_TOPIC, "g11-3-2-tr-1")!;
  assert.ok(tr1.acceptedAnswers.includes(l40.options[l40.answer]!));

  assert.equal(G11_3_2_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(G11_3_2_TOPIC.remediation.comparisonRows.length, 4);
  for (const item of G11_3_2_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(G11_3_2_TOPIC, item.transferItemId));
  }
  for (const id of G11_3_2_TOPIC.remediation.reinforcementItemIds) assert.ok(findPracticeItemById(G11_3_2_TOPIC, id));
});

test("all 4 g11-3-2 error codes fire accurately, q3/q7 separate morph spelling typos (exciteing, worryed), and q8 works", () => {
  const rules = G11_3_2_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 4);
  const evalItem = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G11_3_2_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(evalItem("g11-3-2-q1", "to excite", 0).errorCode, "g11-3-2-confused-with-verb-tense");
  assert.equal(evalItem("g11-3-2-q1", "exciting", 3).errorCode, "g11-3-2-human-always-ed");
  assert.equal(evalItem("g11-3-2-q4", "frighteningly", 3).errorCode, "g11-3-2-adverb-after-linking");
  assert.equal(evalItem("g11-3-2-q5", "surprised", 1).errorCode, "g11-3-2-thing-with-ed");

  assert.equal(evalItem("g11-3-2-q3", "exciting").status, "correct");
  assert.equal(evalItem("g11-3-2-q3", "excited").errorCode, "g11-3-2-thing-with-ed");
  assert.equal(evalItem("g11-3-2-q3", "exciteing").status, "spelling-mistake");

  assert.equal(evalItem("g11-3-2-q6", "tired").status, "correct");
  assert.equal(evalItem("g11-3-2-q6", "tiredly").errorCode, "g11-3-2-adverb-after-linking");
  assert.equal(evalItem("g11-3-2-q6", "tiring").errorCode, "g11-3-2-human-always-ed");

  assert.equal(evalItem("g11-3-2-q7", "worried").status, "correct");
  assert.equal(evalItem("g11-3-2-q7", "worrying").errorCode, "g11-3-2-human-always-ed");
  assert.equal(evalItem("g11-3-2-q7", "worryed").status, "spelling-mistake");

  assert.equal(evalItem("g11-3-2-q8", "My brother is an interesting person.").status, "correct");
  assert.equal(evalItem("g11-3-2-q8", "My brother is an interesting person").status, "correct");
  assert.equal(evalItem("g11-3-2-q8", "person is My brother an interesting").errorCode, "g11-3-2-confused-with-verb-tense");
});

test("end-to-end grade-11:g11-3-2 session covers diagnostic, remediation, 3 formats, 2 special cases, and 3-part retrieval", () => {
  let s = createPracticeSession(G11_3_2_TOPIC);
  for (const id of ["g11-3-2-diag-1", "g11-3-2-diag-2", "g11-3-2-diag-3"]) s = answerDiagnosticItem(s, id, 0);
  s = completeDiagnosticPhase(s);
  for (const ans of [
    { rawInput: "excited", selectedOptionIndex: 2 }, { rawInput: "excited", selectedOptionIndex: 2 },
    { rawInput: "exciting" }, { rawInput: "frightened", selectedOptionIndex: 2 },
    { rawInput: "surprising", selectedOptionIndex: 2 },
  ]) s = advancePracticeQueue(submitPracticeAnswer(s, G11_3_2_TOPIC, ans), G11_3_2_TOPIC);

  s = submitPracticeAnswer(s, G11_3_2_TOPIC, { rawInput: "tiredly" });
  assert.equal(s.lastFeedback?.errorCode, "g11-3-2-adverb-after-linking");
  s = submitPracticeAnswer(s, G11_3_2_TOPIC, { rawInput: "tiredly" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g11-3-2-ref-1": { rawInput: "amused", selectedOptionIndex: 0 },
    "g11-3-2-ref-2": { rawInput: "boring", selectedOptionIndex: 0 },
    "g11-3-2-q6": { rawInput: "tired" },
    "g11-3-2-q7": { rawInput: "worried" },
    "g11-3-2-q8": { rawInput: "My brother is an interesting person." },
  };
  for (let i = 0; i < 8 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G11_3_2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G11_3_2_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_3_2_TOPIC)?.id, "g11-3-2-sc-human-ing-exception");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_3_2_TOPIC);
  for (const a of [
    { rawInput: "interesting", selectedOptionIndex: 0 },
    { rawInput: "interesting" }, { rawInput: "annoying / annoyed", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G11_3_2_TOPIC, a);

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_3_2_TOPIC)?.id, "g11-3-2-sc-linking-verbs-no-ly");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_3_2_TOPIC);
  s = submitSpecialCaseAnswer(s, G11_3_2_TOPIC, { rawInput: "tiredly", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G11_3_2_TOPIC);
  for (const a of [
    { rawInput: "tired", selectedOptionIndex: 0 },
    { rawInput: "frightened", selectedOptionIndex: 3 }, { rawInput: "cold" },
  ]) s = submitSpecialCaseAnswer(s, G11_3_2_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G11_3_2_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g11-3-2-ret-contrast": "The children are excited because the cartoon is exciting.",
    "g11-3-2-ret-human-ing": "My brother is an interesting person.",
    "g11-3-2-ret-linking": "My mother seemed tired after cleaning the rooms.",
  }, G11_3_2_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 g11-3-2 files obey raw-line caps, pure LTR formulas, and zero React/DOM imports", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/g11-3-2-special-case-human-ing.ts`, 145], [`${gp}topics/g11-3-2-special-case-linking-verbs.ts`, 145],
    [`${gp}topics/g11-3-2-rules.ts`, 165], [`${gp}topics/g11-3-2-items.ts`, 185],
    [`${gp}topics/g11-3-2-extra-items.ts`, 115], [`${gp}topics/g11-3-2.ts`, 165],
    [`${gp}topics/grade-11-topics.ts`, 15], [`${gp}registry.ts`, 50], [`${gp}__tests__/g11-3-2.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const fa = /[\u0600-\u06FF]/;
  for (const b of G11_3_2_TOPIC.remediation.decisionBranches ?? []) assert.equal(fa.test(b.choiceEn) || fa.test(b.exampleEn), false);
  for (const r of G11_3_2_TOPIC.remediation.comparisonRows) assert.equal(fa.test(r.leftFormulaEn) || fa.test(r.rightFormulaEn), false);
});
