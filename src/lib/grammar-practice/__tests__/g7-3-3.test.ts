import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { QUESTIONS_LESSON_3 } from "../../../data/grade-7/questions-lesson-3";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G7_3_3_TOPIC } from "../topics/g7-3-3";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 42 topics including grade-7:g7-0-1..g7-3-3 while isolating g7-4-1 and other books", () => {
  for (const id of [
    "g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2", "g7-1-3",
    "g7-2-1", "g7-2-2", "g7-2-3", "g7-3-1", "g7-3-2", "g7-3-3", "g7-4-2",
  ] as const) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-3-3"), G7_3_3_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 42, `Expected >= 42 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-3-3"));
});

test("g7-3-3 aligns with pages 60-64 source content, Lesson 3 tests, reasoning boxes, and zero backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-3-3");
  assert.ok(sourceLesson, "Expected g7-3-3 in src/data/grade-7/grammar.ts");
  const exBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(exBlock && exBlock.kind === "examples");
  for (const item of exBlock.items) {
    assert.ok(G7_3_3_TOPIC.examples.some((e) => e.origin === "textbook" && e.en === item.en));
  }

  const l3Tests = QUESTIONS_LESSON_3.filter((q) =>
    /Azar\.|Saturday\.|classroom\.|What is your birthday\?/.test(q.text),
  );
  assert.equal(l3Tests.length, 4, "Expected 4 direct g7-3-3 source tests in Lesson 3");

  const q4 = findPracticeItemById(G7_3_3_TOPIC, "g7-3-3-q4");
  const q8 = findPracticeItemById(G7_3_3_TOPIC, "g7-3-3-q8");
  assert.ok(q4?.reasoningQuestionFa && q4.reasoningChoicesFa && q4.reasoningChoicesFa.length >= 2);
  assert.ok(q8?.reasoningQuestionFa && q8.reasoningChoicesFa && q8.reasoningChoicesFa.length >= 2);

  const serialized = JSON.stringify(G7_3_3_TOPIC);
  for (const cue of ["When is your birthday?", "It's in Bahman.", "on Saturday", "in Azar", "Two students", "Monday", "June"]) {
    assert.ok(serialized.includes(cue), `Expected cue '${cue}' in g7-3-3 topic`);
  }
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in g7-3-3 topic copy");
});

test("g7-3-3 evaluator enforces caseSensitive capitalization, grammar-over-spelling on book/student, and safe fallback", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G7_3_3_TOPIC, id)!, topicErrorRules: G7_3_3_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });

  const q8Lower = ev("g7-3-3-q8", "monday");
  assert.equal(q8Lower.status, "grammar-error", "monday must be grammar-error, not accepted or spelling");
  assert.equal(q8Lower.errorCode, "g7-3-3-lowercase-day-month");
  assert.equal(ev("g7-3-3-q8", "Monday").status, "correct");

  const tr1Lower = ev("g7-3-3-tr-1", "june");
  assert.equal(tr1Lower.status, "grammar-error");
  assert.equal(tr1Lower.errorCode, "g7-3-3-lowercase-day-month");
  assert.equal(ev("g7-3-3-tr-1", "June").status, "correct");

  assert.equal(ev("g7-3-3-q5", "on").errorCode, "g7-3-3-in-on-swap");
  assert.equal(ev("g7-3-3-q5", "in").status, "correct");
  assert.equal(ev("g7-3-3-q6", "in").errorCode, "g7-3-3-in-on-swap");
  assert.equal(ev("g7-3-3-q6", "on").status, "correct");
  assert.equal(ev("g7-3-3-q7", "When is your birthday?").status, "correct");

  const scDiag = G7_3_3_TOPIC.specialCase!.diagnosticItem;
  const scC2 = G7_3_3_TOPIC.specialCase!.consolidationItems[1]!;
  const bookRes = evaluatePracticeAnswer({ item: scDiag, topicErrorRules: G7_3_3_TOPIC.errorTaxonomy, rawInput: "book" });
  assert.equal(bookRes.status, "grammar-error", "book must be grammar-error, not spelling-mistake");
  assert.equal(bookRes.errorCode, "g7-3-3-singular-after-plural-number");
  assert.equal(evaluatePracticeAnswer({ item: scDiag, topicErrorRules: G7_3_3_TOPIC.errorTaxonomy, rawInput: "books" }).status, "correct");

  const studentRes = evaluatePracticeAnswer({ item: scC2, topicErrorRules: G7_3_3_TOPIC.errorTaxonomy, rawInput: "student" });
  assert.equal(studentRes.status, "grammar-error", "student must be grammar-error, not spelling-mistake");
  assert.equal(studentRes.errorCode, "g7-3-3-singular-after-plural-number");
  assert.equal(evaluatePracticeAnswer({ item: scC2, topicErrorRules: G7_3_3_TOPIC.errorTaxonomy, rawInput: "students" }).status, "correct");

  assert.equal(ev("g7-3-3-q5", "banana").status, "ambiguous");
});

test("full g7-3-3 session covers diagnostic, remediation (pure LTR), 6-step special case, 6/6 retrieval, and line caps", () => {
  for (const b of G7_3_3_TOPIC.remediation.decisionBranches ?? []) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const row of G7_3_3_TOPIC.remediation.comparisonRows) assert.equal(PERSIAN_RE.test(row.leftFormulaEn + row.rightFormulaEn), false);
  assert.ok(G7_3_3_TOPIC.specialCase);
  for (const pair of G7_3_3_TOPIC.specialCase.comparisons) assert.equal(PERSIAN_RE.test(pair.generalEn + pair.specialEn), false);

  let s = createPracticeSession(G7_3_3_TOPIC);
  for (const d of G7_3_3_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);
  for (const [raw, idx] of [["on", 0], ["in", 0], ["When", 0]] as const) {
    s = submitPracticeAnswer(s, G7_3_3_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_3_3_TOPIC);
  }

  s = submitPracticeAnswer(s, G7_3_3_TOPIC, { rawInput: "We have English class in Monday.", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-3-3-in-on-swap");
  s = submitPracticeAnswer(s, G7_3_3_TOPIC, { rawInput: "My birthday is on April.", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-3-3-ref-1": { rawInput: "on", selectedOptionIndex: 0 },
    "g7-3-3-ref-2": { rawInput: "in" },
    "g7-3-3-q4": { rawInput: "We have English class on Monday.", selectedOptionIndex: 2 },
    "g7-3-3-q5": { rawInput: "in" },
    "g7-3-3-q6": { rawInput: "on" },
    "g7-3-3-q7": { rawInput: "When is your birthday?" },
    "g7-3-3-q8": { rawInput: "Monday" },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_3_3_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_3_3_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_3_3_TOPIC)?.id, "g7-3-3-sc-one-vs-plural-numbers");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_3_3_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_3_3_TOPIC, { rawInput: "book" });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_3_3_TOPIC);
  for (const ans of [{ rawInput: "books" }, { rawInput: "teacher / girls", selectedOptionIndex: 0 }, { rawInput: "students" }]) {
    s = submitSpecialCaseAnswer(s, G7_3_3_TOPIC, ans);
  }

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_3_3_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    { "g7-3-3-ret-class-day": "We have English class on Monday.", "g7-3-3-ret-birthday-month": "My birthday is in April." },
    G7_3_3_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.equal(ret.every((r) => r.isReady && r.checks.length === 3), true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g7-3-3-special-case.ts", 125], ["src/lib/grammar-practice/topics/g7-3-3-rules.ts", 145],
    ["src/lib/grammar-practice/topics/g7-3-3-items.ts", 175], ["src/lib/grammar-practice/topics/g7-3-3-extra-items.ts", 105],
    ["src/lib/grammar-practice/topics/g7-3-3.ts", 125], ["src/lib/grammar-practice/topics/grade-7-topics-part2.ts", 30],
    ["src/lib/grammar-practice/topics/grade-7-topics.ts", 20], ["src/lib/grammar-practice/__tests__/g7-3-3.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(content), false);
  }
});
