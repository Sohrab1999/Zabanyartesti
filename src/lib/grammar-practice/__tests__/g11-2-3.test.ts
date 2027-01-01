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
import { G11_2_3_TOPIC } from "../topics/g11-2-3";

test("registry resolves all 17 topics (11 vision-one + 6 grade-11, completing Lesson 2 3/3) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-11", "g11-2-3"), true);
  assert.equal(getGrammarPracticeTopic("grade-11", "g11-2-3"), G11_2_3_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 17);
  for (const k of ["vision-one:r1", "vision-one:l4-g3", "grade-11:g11-1-1", "grade-11:g11-2-1", "grade-11:g11-2-2", "grade-11:g11-2-3"]) {
    assert.ok(keys.includes(k), `missing ${k}`);
  }
});

test("g11-2-3 matches 8 verbatim grammar examples, 9 authentic source seeds (L48..L54/L66/L55), and linked IDs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g11-2-3");
  assert.ok(sourceLesson, "Expected g11-2-3 in src/data/grade-11/grammar.ts");
  const sourceText = JSON.stringify(sourceLesson.blocks);
  const textbookEx = G11_2_3_TOPIC.examples.filter((e) => e.origin === "textbook");
  assert.equal(textbookEx.length, 8);
  assert.equal(G11_2_3_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 4);
  for (const ex of textbookEx) assert.ok(sourceText.includes(ex.en), `Not verbatim in source: ${ex.en}`);

  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  const allPool = [
    ...G11_2_3_TOPIC.items, ...G11_2_3_TOPIC.reinforcementItems, ...G11_2_3_TOPIC.transferItems,
    ...(G11_2_3_TOPIC.specialCases ?? []).flatMap((sc) => sc.consolidationItems),
  ];
  const seeds = [
    QUESTIONS_LESSON_2.find((q) => q.text.includes("add variety to your speech"))!,
    QUESTIONS_LESSON_2.find((q) => q.text.includes("could not avoid ________ the other car"))!,
    QUESTIONS_LESSON_2.find((q) => q.text.includes("missed ________ the news on TV"))!,
    QUESTIONS_LESSON_2.find((q) => q.text.includes("stop ________ so much noise"))!,
    QUESTIONS_LESSON_2.find((q) => q.text.includes("always enjoy ________ to the theater"))!,
    QUESTIONS_LESSON_2.find((q) => q.text.includes("cannot catch fish in this area"))!,
    QUESTIONS_LESSON_2.find((q) => q.text.includes("smart phones, tablets"))!,
    QUESTIONS_LESSON_2.find((q) => q.text.includes("David imagined"))!,
    QUESTIONS_COMPREHENSIVE.find((q) => q.text.includes("We enjoy ________ scientific movies"))!,
  ];
  assert.equal(seeds.filter(Boolean).length, 9);
  for (const seed of seeds) {
    const match = allPool.find((it) => it.origin === "textbook" && norm(it.promptEn) === norm(seed.text));
    assert.ok(match, `Missing verbatim seed: ${seed.text}`);
    assert.deepEqual(match.options, seed.options);
    assert.ok(match.acceptedAnswers.includes(seed.options[seed.answer]!));
  }

  assert.equal(G11_2_3_TOPIC.remediation.decisionBranches?.length, 3);
  assert.equal(G11_2_3_TOPIC.remediation.comparisonRows.length, 4);
  for (const item of G11_2_3_TOPIC.items) {
    if (item.transferItemId) assert.ok(findPracticeItemById(G11_2_3_TOPIC, item.transferItemId));
  }
  for (const id of G11_2_3_TOPIC.remediation.reinforcementItemIds) {
    assert.ok(findPracticeItemById(G11_2_3_TOPIC, id));
  }
});

test("all 5 g11-2-3 error codes fire accurately, q3/q6 separate -ing spelling & typos, and q8 accepts with/without period", () => {
  const rules = G11_2_3_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 5);
  const evalItem = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G11_2_3_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(evalItem("g11-2-3-q2", "to raise", 0).errorCode, "g11-2-3-to-inf-after-prep");
  assert.equal(evalItem("g11-2-3-q4", "to hit", 1).errorCode, "g11-2-3-to-inf-after-gerund-verb");
  assert.equal(evalItem("g11-2-3-q5", "created", 0).errorCode, "g11-2-3-plural-verb-for-single");

  assert.equal(evalItem("g11-2-3-q3", "inviting").status, "correct");
  assert.equal(evalItem("g11-2-3-q3", "to invite").errorCode, "g11-2-3-to-inf-after-prep");
  assert.equal(evalItem("g11-2-3-q3", "inviteing").errorCode, "g11-2-3-spelling-ing");
  assert.equal(evalItem("g11-2-3-q3", "invitng").status, "spelling-mistake");

  assert.equal(evalItem("g11-2-3-q6", "swimming are").status, "correct");
  assert.equal(evalItem("g11-2-3-q6", "swimming is").errorCode, "g11-2-3-singular-verb-for-two");
  assert.equal(evalItem("g11-2-3-q6", "swiming are").errorCode, "g11-2-3-spelling-ing");
  assert.equal(evalItem("g11-2-3-q6", "swimmng are").status, "spelling-mistake");

  assert.equal(evalItem("g11-2-3-q7", "Driving fast is").status, "correct");
  assert.equal(evalItem("g11-2-3-q7", "Driving fast are").errorCode, "g11-2-3-plural-verb-for-single");
  assert.equal(evalItem("g11-2-3-q7", "Driveing fast is").errorCode, "g11-2-3-spelling-ing");

  assert.equal(evalItem("g11-2-3-q8", "She is interested in reading history books in her free time.").status, "correct");
  assert.equal(evalItem("g11-2-3-q8", "She is interested in reading history books in her free time").status, "correct");
});

test("end-to-end grade-11:g11-2-3 session covers diagnostic, remediation, 3 formats, 2 special cases, and 3-part retrieval", () => {
  let s = createPracticeSession(G11_2_3_TOPIC);
  for (const id of ["g11-2-3-diag-1", "g11-2-3-diag-2", "g11-2-3-diag-3"]) s = answerDiagnosticItem(s, id, 0);
  s = completeDiagnosticPhase(s);
  for (const ans of [
    { rawInput: "FISHING", selectedOptionIndex: 1 }, { rawInput: "raising", selectedOptionIndex: 2 },
    { rawInput: "inviting" }, { rawInput: "hitting", selectedOptionIndex: 2 },
    { rawInput: "has created", selectedOptionIndex: 1 },
  ]) s = advancePracticeQueue(submitPracticeAnswer(s, G11_2_3_TOPIC, ans), G11_2_3_TOPIC);

  s = submitPracticeAnswer(s, G11_2_3_TOPIC, { rawInput: "swimming is" });
  assert.equal(s.lastFeedback?.errorCode, "g11-2-3-singular-verb-for-two");
  s = submitPracticeAnswer(s, G11_2_3_TOPIC, { rawInput: "swimming is" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g11-2-3-ref-1": { rawInput: "watching", selectedOptionIndex: 3 },
    "g11-2-3-ref-2": { rawInput: "going", selectedOptionIndex: 2 },
    "g11-2-3-q6": { rawInput: "swimming are" },
    "g11-2-3-q7": { rawInput: "Driving fast is" },
    "g11-2-3-q8": { rawInput: "She is interested in reading history books in her free time." },
  };
  for (let i = 0; i < 8 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G11_2_3_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G11_2_3_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_2_3_TOPIC)?.id, "g11-2-3-sc-subject-agreement-and-complement");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_2_3_TOPIC);
  for (const a of [
    { rawInput: "Reading books is useful, and fishing and swimming are my favorite hobbies.", selectedOptionIndex: 0 },
    { rawInput: "relaxes" }, { rawInput: "take" },
  ]) s = submitSpecialCaseAnswer(s, G11_2_3_TOPIC, a);

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_2_3_TOPIC)?.id, "g11-2-3-sc-sensory-and-dual-verbs");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_2_3_TOPIC);
  s = submitSpecialCaseAnswer(s, G11_2_3_TOPIC, { rawInput: "wrong", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G11_2_3_TOPIC);
  for (const a of [
    { rawInput: "جملهٔ A یعنی کل آواز را از ابتدا تا انتها شنیدم؛ جملهٔ B یعنی بخشی از آواز را در حال خواندنش شنیدم.", selectedOptionIndex: 0 },
    { rawInput: "washing", selectedOptionIndex: 0 }, { rawInput: "sitting / fast", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G11_2_3_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G11_2_3_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g11-2-3-ret-subject": "Fishing and swimming are my favorite hobbies.",
    "g11-2-3-ret-prep-verb": "He left the room without saying goodbye.",
    "g11-2-3-ret-sensory-comp": "I saw my sister washing the dishes in the kitchen.",
  }, G11_2_3_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));
});

test("all Step 2 g11-2-3 files obey raw-line caps, pure LTR formulas, and zero React/DOM imports", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/g11-2-3-special-case-subject.ts`, 145], [`${gp}topics/g11-2-3-special-case-sensory.ts`, 145],
    [`${gp}topics/g11-2-3-rules.ts`, 165], [`${gp}topics/g11-2-3-items.ts`, 185],
    [`${gp}topics/g11-2-3-extra-items.ts`, 115], [`${gp}topics/g11-2-3.ts`, 165],
    [`${gp}topics/grade-11-topics.ts`, 15], [`${gp}registry.ts`, 50], [`${gp}__tests__/g11-2-3.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const fa = /[\u0600-\u06FF]/;
  for (const b of G11_2_3_TOPIC.remediation.decisionBranches ?? []) assert.equal(fa.test(b.choiceEn) || fa.test(b.exampleEn), false);
  for (const r of G11_2_3_TOPIC.remediation.comparisonRows) assert.equal(fa.test(r.leftFormulaEn) || fa.test(r.rightFormulaEn), false);
});
