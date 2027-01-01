import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { QUESTIONS_LESSON_4 } from "../../../data/grade-7/questions-lesson-4";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G7_4_2_TOPIC } from "../topics/g7-4-2";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves grade-7:g7-4-2 alongside existing topics while isolating unregistered topics and other books", () => {
  for (const id of ["g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2", "g7-1-3", "g7-2-1", "g7-2-2", "g7-4-2"] as const) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-4-2"), G7_4_2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 38, `Expected >= 38 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-4-2"));
});

test("g7-4-2 aligns with page 73 examples/table, Lesson 4 source tests, reasoning boxes, and zero backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-4-2");
  assert.ok(sourceLesson, "Expected g7-4-2 in src/data/grade-7/grammar.ts");
  const exBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(exBlock && exBlock.kind === "examples");
  const tblBlock = sourceLesson.blocks.find((b) => b.kind === "table");
  assert.ok(tblBlock && tblBlock.kind === "table" && tblBlock.rows.length === 3);

  const textbookEn = G7_4_2_TOPIC.examples.filter((e) => e.origin === "textbook").map((e) => e.en);
  const supplementaryEn = G7_4_2_TOPIC.examples.filter((e) => e.origin === "supplementary").map((e) => e.en);
  assert.equal(textbookEn.length, 3);
  assert.equal(supplementaryEn.length, 3);
  for (const item of exBlock.items) {
    assert.ok(textbookEn.includes(item.en), `Expected textbook example '${item.en}'`);
  }

  const l4SourceTests = QUESTIONS_LESSON_4.filter((q) =>
    /Is that your mother\?|This is Ali ________ book\./.test(q.text),
  );
  assert.equal(l4SourceTests.length, 2, "Expected 2 direct g7-4-2 source tests in Lesson 4");

  const q3 = findPracticeItemById(G7_4_2_TOPIC, "g7-4-2-q3");
  const q8 = findPracticeItemById(G7_4_2_TOPIC, "g7-4-2-q8");
  assert.ok(q3?.reasoningQuestionFa && q3.reasoningChoicesFa && q3.reasoningChoicesFa.length >= 2);
  assert.ok(q8?.reasoningQuestionFa && q8.reasoningChoicesFa && q8.reasoningChoicesFa.length >= 2);

  const serialized = JSON.stringify(G7_4_2_TOPIC);
  for (const cue of ["Is that your father?", "Yes, she is.", "Ali's brother", "Ali's dog", "Ali's book", "This is Ali ___ book."]) {
    assert.ok(serialized.includes(cue), `Expected cue '${cue}' in g7-4-2 topic`);
  }
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in g7-4-2 topic copy");
});

test("g7-4-2 evaluator enforces grammar-over-spelling priority, covers all 4 error codes, normalizes apostrophes, and keeps fallback safe", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G7_4_2_TOPIC, id)!, topicErrorRules: G7_4_2_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });

  for (const wrong of ["he's", "he’s", "Yes, he's"] as const) {
    const res = ev("g7-4-2-q5", wrong);
    assert.equal(res.status, "grammar-error", `q5 "${wrong}" must be grammar-error`);
    assert.equal(res.errorCode, "g7-4-2-contracted-positive-short-answer");
  }
  assert.equal(ev("g7-4-2-q5", "Reza is").errorCode, "g7-4-2-noun-instead-of-pronoun-in-short-answer");
  for (const wrong of ["Saras", "Sara", "Saras'", "dog's Sara"] as const) {
    const res = ev("g7-4-2-q6", wrong);
    assert.equal(res.status, "grammar-error", `q6 "${wrong}" must be grammar-error`);
    assert.equal(res.errorCode, "g7-4-2-possessive-reversed");
  }
  assert.equal(ev("g7-4-2-q7", "That is your father?").errorCode, "g7-4-2-no-inversion");
  assert.equal(ev("g7-4-2-sc1-c2", "she's").errorCode, "g7-4-2-contracted-positive-short-answer");
  assert.equal(ev("g7-4-2-sc1-c2", "Sara is").errorCode, "g7-4-2-noun-instead-of-pronoun-in-short-answer");

  for (const [id, raw] of [
    ["g7-4-2-q5", "he is"], ["g7-4-2-q5", "He is"], ["g7-4-2-q6", "Sara's"], ["g7-4-2-q6", "Sara’s"],
    ["g7-4-2-q7", "Is that your father?"], ["g7-4-2-q7", "Is that your father"], ["g7-4-2-ref-2", "she is"], ["g7-4-2-sc1-c2", "she is"],
  ] as const) {
    assert.equal(ev(id, raw).status, "correct", `${id} should accept "${raw}"`);
  }
  assert.equal(ev("g7-4-2-q5", "banana").status, "ambiguous");
});

test("full g7-4-2 session covers diagnostic, remediation (pure LTR), 6-step special case, retrieval, and line caps", () => {
  for (const b of G7_4_2_TOPIC.remediation.decisionBranches ?? []) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const row of G7_4_2_TOPIC.remediation.comparisonRows) assert.equal(PERSIAN_RE.test(row.leftFormulaEn + row.rightFormulaEn), false);
  assert.ok(G7_4_2_TOPIC.specialCase);
  for (const pair of G7_4_2_TOPIC.specialCase.comparisons) assert.equal(PERSIAN_RE.test(pair.generalEn + pair.specialEn), false);

  let s = createPracticeSession(G7_4_2_TOPIC);
  for (const d of G7_4_2_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);
  for (const [raw, idx] of [["Is that your father?", 1], ["Yes, she is.", 0]] as const) {
    s = submitPracticeAnswer(s, G7_4_2_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_4_2_TOPIC);
  }

  s = submitPracticeAnswer(s, G7_4_2_TOPIC, { rawInput: "Yes, she's.", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-4-2-contracted-positive-short-answer");
  s = submitPracticeAnswer(s, G7_4_2_TOPIC, { rawInput: "Yes, my mother's.", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-4-2-ref-1": { rawInput: "Yes, he is.", selectedOptionIndex: 1 },
    "g7-4-2-ref-2": { rawInput: "she is" },
    "g7-4-2-q3": { rawInput: "Yes, she is.", selectedOptionIndex: 2 },
    "g7-4-2-q4": { rawInput: "Ali's brother / Ali's dog", selectedOptionIndex: 1 },
    "g7-4-2-q5": { rawInput: "he is" },
    "g7-4-2-q6": { rawInput: "Sara's" },
    "g7-4-2-q7": { rawInput: "Is that your father?" },
    "g7-4-2-q8": { rawInput: "Is that Ali's book? — Yes, it is.", selectedOptionIndex: 3 },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_4_2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_4_2_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_4_2_TOPIC)?.id, "g7-4-2-sc-no-contraction-positive-short-answer");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_4_2_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_4_2_TOPIC, { rawInput: "Yes, he's.", selectedOptionIndex: 0 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_4_2_TOPIC);
  for (const ans of [{ rawInput: "Yes, he is.", selectedOptionIndex: 1 }, { rawInput: "Yes, I am.", selectedOptionIndex: 1 }, { rawInput: "she is" }]) {
    s = submitSpecialCaseAnswer(s, G7_4_2_TOPIC, ans);
  }

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_4_2_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    { "g7-4-2-ret-question": "Is this Ali's brother?", "g7-4-2-ret-short-answer": "Yes, he is." },
    G7_4_2_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.equal(ret.every((r) => r.isReady), true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g7-4-2-special-case.ts", 125], ["src/lib/grammar-practice/topics/g7-4-2-rules.ts", 155],
    ["src/lib/grammar-practice/topics/g7-4-2-items.ts", 175], ["src/lib/grammar-practice/topics/g7-4-2-extra-items.ts", 105],
    ["src/lib/grammar-practice/topics/g7-4-2.ts", 125], ["src/lib/grammar-practice/topics/grade-7-topics-part2.ts", 30],
    ["src/lib/grammar-practice/topics/grade-7-topics.ts", 20], ["src/lib/grammar-practice/__tests__/g7-4-2.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(content), false);
  }
});

