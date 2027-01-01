import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-11/grammar";
import { QUESTIONS_LESSON_3 } from "../../../data/grade-11/questions-lesson-3";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G11_3_3_TOPIC } from "../topics/g11-3-3";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves all 20 prior topics (11 vision-one + 9 grade-11, 100% Grade 11) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-11", "g11-3-3"), true);
  assert.equal(getGrammarPracticeTopic("grade-11", "g11-3-3"), G11_3_3_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 20);
  for (const id of ["g11-1-1", "g11-1-2", "g11-1-3", "g11-2-1", "g11-2-2", "g11-2-3", "g11-3-1", "g11-3-2", "g11-3-3"]) {
    assert.ok(keys.includes(`grade-11:${id}`), `missing grade-11:${id}`);
  }
});

test("g11-3-3 matches verbatim textbook examples, authentic Lesson 3 seeds (L50, L52, L61), and linked IDs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g11-3-3");
  assert.ok(sourceLesson, "Expected g11-3-3 in src/data/grade-11/grammar.ts");
  const sourceText = JSON.stringify(sourceLesson.blocks);
  const tbText = G11_3_3_TOPIC.examples.filter((e) => e.origin === "textbook").map((e) => e.en).join("\n");
  assert.equal(G11_3_3_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 4);
  for (const snippet of [
    "She decided to learn Spanish carefully.", "I don't know where to buy a nice shirt.",
    "He was very careful to look both ways when he crossed the street.",
    "It was really difficult (for my students) to answer all the questions correctly.",
    "She goes to the library to study her books there.", "That table was too heavy (for him) to move.",
    "Raman doesn't have enough money to buy that bicycle.", "They were forced to leave the class quickly.",
    "Alfred is always the last student to come to class.", "That dress is the best choice to wear at the party.",
    "The students promised not to make a lot of mistakes.", "I would like to drink a cup of tea.",
    "Fortunately, my father stopped smoking.", "I stopped (for a minute) to buy a newspaper.",
  ]) {
    assert.ok(sourceText.includes(snippet) && tbText.includes(snippet), `Missing verbatim: ${snippet}`);
  }
  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  for (const frag of ["sitting behind his desk", "give him any pocket money", "Mom wanted me"]) {
    const seed = QUESTIONS_LESSON_3.find((q) => q.text.includes(frag))!;
    const hit = G11_3_3_TOPIC.items.find((it) => norm(it.promptEn) === norm(seed.text));
    assert.ok(hit, `Missing verbatim seed: ${frag}`);
    assert.deepEqual(hit.options, seed.options);
    assert.ok(hit.acceptedAnswers.includes(seed.options[seed.answer]!));
  }
  for (const it of G11_3_3_TOPIC.items) {
    if (it.transferItemId) assert.ok(findPracticeItemById(G11_3_3_TOPIC, it.transferItemId));
  }
  for (const id of G11_3_3_TOPIC.remediation.reinforcementItemIds) assert.ok(findPracticeItemById(G11_3_3_TOPIC, id));
});

test("all 6 g11-3-3 error codes fire accurately, q5 accepts both repair/to repair, and q8 checks enough order", () => {
  const rules = G11_3_3_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 6);
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G11_3_3_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(ev("g11-3-3-q1", "to see", 2).status, "correct");
  assert.equal(ev("g11-3-3-q1", "seeing", 3).errorCode, "g11-3-3-conjugated-after-to");
  assert.equal(ev("g11-3-3-q2", "not to tell").status, "correct");
  assert.equal(ev("g11-3-3-q2", "to not tell").errorCode, "g11-3-3-to-not-order");
  assert.equal(ev("g11-3-3-q2", "don't tell").errorCode, "g11-3-3-to-not-order");
  assert.equal(ev("g11-3-3-q5", "repair").status, "correct");
  assert.equal(ev("g11-3-3-q5", "to repair").status, "correct");
  assert.equal(ev("g11-3-3-q5", "repairing").errorCode, "g11-3-3-conjugated-after-to");
  assert.equal(ev("g11-3-3-q6", "so that", 0).status, "correct");
  assert.equal(ev("g11-3-3-q6", "in order to", 1).errorCode, "g11-3-3-so-that-vs-in-order-to");
  assert.equal(ev("g11-3-3-q7", "speak / smoking", 0).status, "correct");
  assert.equal(ev("g11-3-3-q7", "to speak / smoking", 1).errorCode, "g11-3-3-to-after-make-let");
  assert.equal(ev("g11-3-3-q7", "speak / to smoke", 2).errorCode, "g11-3-3-stop-meaning-swap");
  assert.equal(ev("g11-3-3-q8", "Raman doesn't have enough money to buy that bicycle.").status, "correct");
  assert.equal(ev("g11-3-3-q8", "Raman doesn't have money enough to buy that bicycle.").errorCode, "g11-3-3-too-enough-position");
});

test("end-to-end grade-11:g11-3-3 session covers diagnostic, remediation, 3 formats, 2 special cases, and 3-part retrieval", () => {
  let s = createPracticeSession(G11_3_3_TOPIC);
  for (const id of ["g11-3-3-diag-1", "g11-3-3-diag-2", "g11-3-3-diag-3"]) s = answerDiagnosticItem(s, id, 0);
  s = completeDiagnosticPhase(s);
  for (const ans of [
    { rawInput: "to see", selectedOptionIndex: 2 }, { rawInput: "not to tell" },
    { rawInput: "to clean", selectedOptionIndex: 0 }, { rawInput: "to go / to borrow", selectedOptionIndex: 0 },
    { rawInput: "to repair" },
  ]) s = advancePracticeQueue(submitPracticeAnswer(s, G11_3_3_TOPIC, ans), G11_3_3_TOPIC);

  s = submitPracticeAnswer(s, G11_3_3_TOPIC, { rawInput: "in order to", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g11-3-3-so-that-vs-in-order-to");
  s = submitPracticeAnswer(s, G11_3_3_TOPIC, { rawInput: "so as to", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g11-3-3-ref-1": { rawInput: "in order to", selectedOptionIndex: 0 },
    "g11-3-3-ref-2": { rawInput: "run", selectedOptionIndex: 0 },
    "g11-3-3-q6": { rawInput: "so that", selectedOptionIndex: 0 },
    "g11-3-3-q7": { rawInput: "speak / smoking", selectedOptionIndex: 0 },
    "g11-3-3-q8": { rawInput: "Raman doesn't have enough money to buy that bicycle." },
  };
  for (let i = 0; i < 8 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G11_3_3_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G11_3_3_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G11_3_3_TOPIC)?.id, "g11-3-3-sc-make-let-help");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_3_3_TOPIC);
  for (const a of [
    { rawInput: "apologize / to protect", selectedOptionIndex: 0 },
    { rawInput: "carry" },
    { rawInput: "go / to clean", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G11_3_3_TOPIC, a);

  assert.equal(getActiveSpecialCase(s, G11_3_3_TOPIC)?.id, "g11-3-3-sc-stop-purpose");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G11_3_3_TOPIC);
  s = submitSpecialCaseAnswer(s, G11_3_3_TOPIC, { rawInput: "buying", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G11_3_3_TOPIC);
  assert.equal(s.specialCase.step, 4);
  for (const a of [
    { rawInput: "to buy", selectedOptionIndex: 0 },
    { rawInput: "so that", selectedOptionIndex: 0 },
    { rawInput: "smoking" },
  ]) s = submitSpecialCaseAnswer(s, G11_3_3_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G11_3_3_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g11-3-3-ret-neg-purpose": "She woke up early so that she could catch the bus.",
    "g11-3-3-ret-make-let-help": "The teacher didn't let the students speak in class.",
    "g11-3-3-ret-stop-too": "I stopped for a minute to buy a newspaper.",
  }, G11_3_3_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));
});

test("g11-3-3 remediation LTR purity and line caps hold strictly", () => {
  const { decisionBranches = [], comparisonRows } = G11_3_3_TOPIC.remediation;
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
    ["topics/grade-11-topics.ts", 15], ["topics/g11-3-3-special-case-make-let-help.ts", 145],
    ["topics/g11-3-3-special-case-stop-purpose.ts", 145], ["topics/g11-3-3-rules.ts", 165],
    ["topics/g11-3-3-items.ts", 185], ["topics/g11-3-3-extra-items.ts", 115],
    ["topics/g11-3-3.ts", 170], ["__tests__/g11-3-3.test.ts", 185],
  ] as const) {
    const lines = fs.readFileSync(path.join(root, rel), "utf8").split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (max ${max})`);
  }
});
