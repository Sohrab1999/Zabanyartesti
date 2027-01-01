import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-12/grammar";
import { QUESTIONS_COMPREHENSIVE } from "../../../data/grade-12/questions-comprehensive";
import { QUESTIONS_LESSON_1 } from "../../../data/grade-12/questions-lesson-1";
import { evaluatePracticeAnswer } from "../evaluator";
import { INTRANSITIVE_VERBS_28 } from "../passive-voice";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G12_1_1_TOPIC } from "../topics/g12-1-1";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 21 topics (11 vision-one + 9 grade-11 + grade-12:g12-1-1) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-12", "g12-1-1"), true);
  assert.equal(getGrammarPracticeTopic("grade-12", "g12-1-1"), G12_1_1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 21);
  assert.ok(keys.includes("grade-12:g12-1-1"));
});

test("g12-1-1 guards all 4 source errata, matches verbatim examples and authentic Grade 12 exam seeds", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g12-1-1");
  assert.ok(sourceLesson, "Expected g12-1-1 in src/data/grade-12/grammar.ts");
  assert.equal(INTRANSITIVE_VERBS_28.has("understand"), false);
  const serializedTopic = JSON.stringify(G12_1_1_TOPIC);
  assert.equal(serializedTopic.includes("شفه کردن"), false);
  assert.equal(serializedTopic.includes("جمله معلوم: The window was broken"), false);
  assert.equal(G12_1_1_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 3);
  assert.equal(G12_1_1_TOPIC.items.length, 10);

  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  const c41 = QUESTIONS_COMPREHENSIVE.find((q) => q.text.includes("in many countries"))!;
  assert.equal(norm(G12_1_1_TOPIC.items[0]!.promptEn), norm(c41.text));
  assert.deepEqual(G12_1_1_TOPIC.items[0]!.options, c41.options);
  assert.ok(G12_1_1_TOPIC.items[0]!.acceptedAnswers.includes(c41.options[c41.answer]!));

  for (const frag of ["over 100 years ago", "walked into the kitchen", "during the last five years"]) {
    const seed = QUESTIONS_LESSON_1.find((q) => q.text.includes(frag))!;
    const hit = G12_1_1_TOPIC.items.find((it) => norm(it.promptEn) === norm(seed.text));
    assert.ok(hit, `Missing verbatim seed: ${frag}`);
    assert.ok(hit.acceptedAnswers.includes(seed.options[seed.answer]!));
  }
  for (const it of G12_1_1_TOPIC.items) {
    if (it.transferItemId) assert.ok(findPracticeItemById(G12_1_1_TOPIC, it.transferItemId));
  }
  for (const id of G12_1_1_TOPIC.remediation.reinforcementItemIds) assert.ok(findPracticeItemById(G12_1_1_TOPIC, id));
});

test("all 6 g12-1-1 error codes fire accurately, flexible equivalences pass, and spelling slips stay separate", () => {
  const rules = G12_1_1_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 6);
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G12_1_1_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(ev("g12-1-1-q3", "was make", 0).errorCode, "g12-1-1-missing-be-being-been");
  assert.equal(ev("g12-1-1-q4", "has been built", 0).errorCode, "g12-1-1-aux-agreement-old-subject");
  assert.equal(ev("g12-1-1-q5", "He was seen").status, "correct");
  assert.equal(ev("g12-1-1-q5", "He was seen in the park yesterday by them").status, "correct");
  assert.equal(ev("g12-1-1-q5", "Him was seen").errorCode, "g12-1-1-pronoun-case-error");
  assert.equal(ev("g12-1-1-q5", "He was sen").status, "spelling-mistake");
  assert.equal(ev("g12-1-1-q7", "was happened / were destroyed", 1).errorCode, "g12-1-1-intransitive-passivized");
  assert.equal(ev("g12-1-1-q8", "was covered with snow").status, "correct");
  assert.equal(ev("g12-1-1-q8", "was covered by snow").errorCode, "g12-1-1-by-instead-of-with-instrument");
  assert.equal(ev("g12-1-1-q10", "Have their names just been added on this list?").status, "correct");
  assert.equal(ev("g12-1-1-q10", "Have been their names just added on this list?").errorCode, "g12-1-1-question-moves-two-aux");

  assert.equal(ev("g12-1-1-sc2-c1", "I was sent an email").status, "correct");
  assert.equal(ev("g12-1-1-sc2-c1", "An email was sent to me by her.").status, "correct");
  assert.equal(ev("g12-1-1-tr-2", "was rapidly eaten").status, "correct");
  assert.equal(ev("g12-1-1-tr-2", "was eaten rapidly by Behnam").status, "correct");
});

test("end-to-end grade-12:g12-1-1 session passes diagnostic, remediation, 10 items, 2 special cases, and 3-part retrieval", () => {
  let s = createPracticeSession(G12_1_1_TOPIC);
  s = answerDiagnosticItem(s, "g12-1-1-diag-1", 0);
  s = answerDiagnosticItem(s, "g12-1-1-diag-2", 1);
  s = answerDiagnosticItem(s, "g12-1-1-diag-3", 0);
  s = completeDiagnosticPhase(s);

  const firstFive = [
    { rawInput: "is spoken", selectedOptionIndex: 2 },
    { rawInput: "was built", selectedOptionIndex: 3 },
    { rawInput: "was being made", selectedOptionIndex: 1 },
    { rawInput: "have been built", selectedOptionIndex: 3 },
    { rawInput: "He was seen" },
  ];
  for (const ans of firstFive) s = advancePracticeQueue(submitPracticeAnswer(s, G12_1_1_TOPIC, ans), G12_1_1_TOPIC);

  s = submitPracticeAnswer(s, G12_1_1_TOPIC, { rawInput: "had eaten / should be done", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g12-1-1-missing-be-being-been");
  s = submitPracticeAnswer(s, G12_1_1_TOPIC, { rawInput: "has been eaten / must do", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g12-1-1-ref-1": { rawInput: "be sent / has been translated", selectedOptionIndex: 0 },
    "g12-1-1-ref-2": { rawInput: "The ceremony took place yesterday and the guests arrived on time.", selectedOptionIndex: 0 },
    "g12-1-1-q6": { rawInput: "had been eaten / should be done", selectedOptionIndex: 0 },
    "g12-1-1-q7": { rawInput: "happened / were destroyed", selectedOptionIndex: 0 },
    "g12-1-1-q8": { rawInput: "was covered with snow" },
    "g12-1-1-q9": { rawInput: "is expected / has occurred", selectedOptionIndex: 0 },
    "g12-1-1-q10": { rawInput: "Have their names just been added on this list?" },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G12_1_1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G12_1_1_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G12_1_1_TOPIC)?.id, "g12-1-1-sc-intransitive-and-nonfinite");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_1_1_TOPIC);
  s = submitSpecialCaseAnswer(s, G12_1_1_TOPIC, { rawInput: "A strange thing was occurred yesterday.", selectedOptionIndex: 0 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G12_1_1_TOPIC);
  for (const a of [
    { rawInput: "He is looking forward to being sent to Shiraz.", selectedOptionIndex: 1 },
    { rawInput: "being taken / was covered with", selectedOptionIndex: 0 },
    { rawInput: "to be sent / happened", selectedOptionIndex: 0 },
    { rawInput: "to leave / occurred", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G12_1_1_TOPIC, a);

  assert.equal(getActiveSpecialCase(s, G12_1_1_TOPIC)?.id, "g12-1-1-sc-ditransitive-imp-who");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_1_1_TOPIC);
  for (const a of [
    { rawInput: "By whom was English taught last year? / This door mustn't be opened.", selectedOptionIndex: 0 },
    { rawInput: "An email was sent to me" },
    { rawInput: "By whom was this poem written?" },
    { rawInput: "Let / be locked / mustn't be entered", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G12_1_1_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G12_1_1_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g12-1-1-ret-tense": "The new bridge has been built recently.",
    "g12-1-1-ret-intransitive": "The accident happened near the station last night.",
    "g12-1-1-ret-special": "Have their names just been added on this list?",
  }, G12_1_1_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));
});

test("g12-1-1 remediation LTR purity and per-file line caps hold strictly", () => {
  const { decisionBranches = [], comparisonRows } = G12_1_1_TOPIC.remediation;
  assert.equal(decisionBranches.length, 3);
  assert.equal(comparisonRows.length, 4);
  for (const b of decisionBranches) {
    assert.doesNotMatch(b.choiceEn, PERSIAN_RE);
    assert.doesNotMatch(b.exampleEn, PERSIAN_RE);
  }
  for (const r of comparisonRows) {
    assert.doesNotMatch(r.leftFormulaEn, PERSIAN_RE);
    assert.doesNotMatch(r.rightFormulaEn, PERSIAN_RE);
  }
  const root = path.resolve(process.cwd(), "src/lib/grammar-practice");
  for (const [rel, max] of [
    ["registry.ts", 50], ["topics/grade-12-topics.ts", 15],
    ["topics/g12-1-1-special-case-intransitive-nonfinite.ts", 145],
    ["topics/g12-1-1-special-case-ditransitive-imp-who.ts", 145],
    ["topics/g12-1-1-rules.ts", 165], ["topics/g12-1-1-items-core.ts", 145],
    ["topics/g12-1-1-items-advanced.ts", 145], ["topics/g12-1-1-extra-items.ts", 125],
    ["topics/g12-1-1.ts", 175], ["__tests__/g12-1-1.test.ts", 185],
  ] as const) {
    const lines = fs.readFileSync(path.join(root, rel), "utf8").split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (max ${max})`);
  }
});
