import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { QUESTIONS_LESSON_2 } from "../../../data/grade-7/questions-lesson-2";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G7_2_3_TOPIC } from "../topics/g7-2-3";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 39 topics including grade-7:g7-0-1..g7-2-3 while isolating g7-3-1 and other books", () => {
  for (const id of ["g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2", "g7-1-3", "g7-2-1", "g7-2-2", "g7-2-3", "g7-4-2"] as const) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-2-3"), G7_2_3_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 39, `Expected >= 39 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-2-3"));
});

test("g7-2-3 aligns with page 55 examples, all 6 Lesson 2 source tests, reasoning boxes, and zero backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-2-3");
  assert.ok(sourceLesson, "Expected g7-2-3 in src/data/grade-7/grammar.ts");
  const exBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(exBlock && exBlock.kind === "examples");

  const textbookEn = G7_2_3_TOPIC.examples.filter((e) => e.origin === "textbook").map((e) => e.en);
  const supplementaryEn = G7_2_3_TOPIC.examples.filter((e) => e.origin === "supplementary").map((e) => e.en);
  assert.equal(textbookEn.length, 4);
  assert.equal(supplementaryEn.length, 3);
  for (const item of exBlock.items) {
    assert.ok(textbookEn.includes(item.en), `Expected textbook example '${item.en}'`);
  }

  const l2SourceTests = QUESTIONS_LESSON_2.filter((q) =>
    /Ali is my brother|Sara is my sister|Nice to meet you\.|اسم دانش‌آموز|اسامی دانش‌آموزان|my sister is a student/.test(q.text),
  );
  assert.equal(l2SourceTests.length, 6, "Expected 6 direct g7-2-3 source tests in Lesson 2");

  const q4 = findPracticeItemById(G7_2_3_TOPIC, "g7-2-3-q4");
  const q8 = findPracticeItemById(G7_2_3_TOPIC, "g7-2-3-q8");
  assert.ok(q4?.reasoningQuestionFa && q4.reasoningChoicesFa && q4.reasoningChoicesFa.length >= 2);
  assert.ok(q8?.reasoningQuestionFa && q8.reasoningChoicesFa && q8.reasoningChoicesFa.length >= 2);

  const serialized = JSON.stringify(G7_2_3_TOPIC);
  for (const cue of ["Nice to meet you, too.", "Mrs. Kamali", "student's name", "students' names", "Ali is my brother"]) {
    assert.ok(serialized.includes(cue), `Expected cue '${cue}' in g7-2-3 topic`);
  }
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in g7-2-3 topic copy");
});

test("g7-2-3 evaluator enforces grammar-over-spelling priority on apostrophe placement, normalizes smart quotes, and keeps fallback safe", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G7_2_3_TOPIC, id)!, topicErrorRules: G7_2_3_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });

  for (const wrong of ["Alis'", "Alis", "Ali", "Alis's"] as const) {
    const res = ev("g7-2-3-q5", wrong);
    assert.equal(res.status, "grammar-error", `q5 "${wrong}" must be grammar-error`);
    assert.equal(res.errorCode, "g7-2-3-plural-apostrophe-position");
  }
  for (const wrong of ["student's", "students's", "students", "student"] as const) {
    const res = ev("g7-2-3-q6", wrong);
    assert.equal(res.status, "grammar-error", `q6 "${wrong}" must be grammar-error`);
    assert.equal(res.errorCode, "g7-2-3-plural-apostrophe-position");
  }
  for (const wrong of ["teacher's", "teachers's", "teachers"] as const) {
    const res = ev("g7-2-3-sc1-c2", wrong);
    assert.equal(res.status, "grammar-error", `sc1-c2 "${wrong}" must be grammar-error`);
    assert.equal(res.errorCode, "g7-2-3-plural-apostrophe-position");
  }
  assert.equal(ev("g7-2-3-q7", "Too nice to meet you.").errorCode, "g7-2-3-too-misplaced");
  assert.equal(ev("g7-2-3-q8", "name's teacher").errorCode, "g7-2-3-possessive-order-persian");
  assert.equal(ev("g7-2-3-q8", "teachers' name").errorCode, "g7-2-3-plural-apostrophe-position");

  for (const [id, raw] of [
    ["g7-2-3-q5", "Ali's"], ["g7-2-3-q5", "Ali’s"], ["g7-2-3-q6", "students'"], ["g7-2-3-q6", "students’"],
    ["g7-2-3-q7", "Nice to meet you, too."], ["g7-2-3-q8", "teacher's name"], ["g7-2-3-q8", "the teacher’s name"],
    ["g7-2-3-ref-2", "students'"], ["g7-2-3-sc1-c2", "teachers'"],
  ] as const) {
    assert.equal(ev(id, raw).status, "correct", `${id} should accept "${raw}"`);
  }
  assert.equal(ev("g7-2-3-q5", "banana").status, "ambiguous");
});

test("full g7-2-3 session covers diagnostic, remediation (pure LTR), 6-step special case, retrieval, and line caps", () => {
  for (const b of G7_2_3_TOPIC.remediation.decisionBranches ?? []) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const row of G7_2_3_TOPIC.remediation.comparisonRows) assert.equal(PERSIAN_RE.test(row.leftFormulaEn + row.rightFormulaEn), false);
  assert.ok(G7_2_3_TOPIC.specialCase);
  for (const pair of G7_2_3_TOPIC.specialCase.comparisons) assert.equal(PERSIAN_RE.test(pair.generalEn + pair.specialEn), false);

  let s = createPracticeSession(G7_2_3_TOPIC);
  for (const d of G7_2_3_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);
  for (const [raw, idx] of [["Nice to meet you, too.", 0], ["She", 1], ["student's name", 0]] as const) {
    s = submitPracticeAnswer(s, G7_2_3_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_2_3_TOPIC);
  }

  s = submitPracticeAnswer(s, G7_2_3_TOPIC, { rawInput: "student's name", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-2-3-plural-apostrophe-position");
  s = submitPracticeAnswer(s, G7_2_3_TOPIC, { rawInput: "students's names", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-2-3-ref-1": { rawInput: "Reza's pen", selectedOptionIndex: 0 },
    "g7-2-3-ref-2": { rawInput: "students'" },
    "g7-2-3-q4": { rawInput: "students' names", selectedOptionIndex: 2 },
    "g7-2-3-q5": { rawInput: "Ali’s" },
    "g7-2-3-q6": { rawInput: "students'" },
    "g7-2-3-q7": { rawInput: "Nice to meet you, too." },
    "g7-2-3-q8": { rawInput: "teacher's name" },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_2_3_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_2_3_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_2_3_TOPIC)?.id, "g7-2-3-sc-plural-s-apostrophe");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_2_3_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_2_3_TOPIC, { rawInput: "teachers's class", selectedOptionIndex: 2 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_2_3_TOPIC);
  for (const ans of [{ rawInput: "teachers' class", selectedOptionIndex: 0 }, { rawInput: "the boys' bags", selectedOptionIndex: 1 }, { rawInput: "teachers'" }]) {
    s = submitSpecialCaseAnswer(s, G7_2_3_TOPIC, ans);
  }

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_2_3_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    { "g7-2-3-ret-singular": "This is Sara's bag.", "g7-2-3-ret-plural": "This is a girls' school." },
    G7_2_3_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.equal(ret.every((r) => r.isReady && r.checks.length === 3), true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g7-2-3-special-case.ts", 125], ["src/lib/grammar-practice/topics/g7-2-3-rules.ts", 155],
    ["src/lib/grammar-practice/topics/g7-2-3-items.ts", 175], ["src/lib/grammar-practice/topics/g7-2-3-extra-items.ts", 105],
    ["src/lib/grammar-practice/topics/g7-2-3.ts", 125], ["src/lib/grammar-practice/topics/grade-7-topics-part2.ts", 30],
    ["src/lib/grammar-practice/topics/grade-7-topics.ts", 20], ["src/lib/grammar-practice/__tests__/g7-2-3.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(content), false);
  }
});
