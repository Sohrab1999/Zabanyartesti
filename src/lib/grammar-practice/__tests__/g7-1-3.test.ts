import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { QUESTIONS_LESSON_1 } from "../../../data/grade-7/questions-lesson-1";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G7_1_3_TOPIC } from "../topics/g7-1-3";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 35 topics including grade-7:g7-0-1..g7-1-3 while isolating g7-2-1 and other books", () => {
  for (const id of ["g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2", "g7-1-3"] as const) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-1-3"), G7_1_3_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 35, `Expected >= 35 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-1-3"));
});

test("g7-1-3 aligns with page 50 4-row table, 2 cross-lesson examples, all 4 Lesson 1 title tests, and zero backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-1-3");
  assert.ok(sourceLesson, "Expected g7-1-3 in src/data/grade-7/grammar.ts");
  const tableBlock = sourceLesson.blocks.find((b) => b.kind === "table");
  assert.ok(tableBlock && tableBlock.kind === "table" && tableBlock.rows?.length === 4);

  const crossLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-2-3");
  const crossExamples = crossLesson?.blocks.find((b) => b.kind === "examples");
  assert.ok(crossExamples && crossExamples.kind === "examples" && crossExamples.items);

  const textbookEn = G7_1_3_TOPIC.examples.filter((e) => e.origin === "textbook").map((e) => e.en);
  const supplementaryEn = G7_1_3_TOPIC.examples.filter((e) => e.origin === "supplementary").map((e) => e.en);
  assert.deepEqual(textbookEn, crossExamples.items.map((ex) => ex.en));
  assert.equal(supplementaryEn.length, 4);

  const titleSourceTests = QUESTIONS_LESSON_1.filter((q) =>
    /قبل از نام آقایان|قبل از نام خانمی که ازدواج کرده|قبل از نام خانمِ مجرد|مجرد یا متأهل بودن خانمی اطلاع نداریم/.test(q.text),
  );
  assert.equal(titleSourceTests.length, 4, "Expected 4 g7-1-3 source tests in Lesson 1");

  const serialized = JSON.stringify(G7_1_3_TOPIC);
  for (const cue of ["Mr.", "Mrs.", "Miss.", "Ms.", "He is my teacher Mr. Kamali.", "She is my teacher Mrs. Kamali."]) {
    assert.ok(serialized.includes(cue), `Expected source cue '${cue}' in g7-1-3 topic`);
  }
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in g7-1-3 topic copy");
});

test("g7-1-3 evaluator covers all 3 error codes, accepts dotted/undotted titles, and routes unknown input to ambiguous", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) => {
    const item = findPracticeItemById(G7_1_3_TOPIC, id)!;
    return evaluatePracticeAnswer({ item, topicErrorRules: G7_1_3_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });
  };

  assert.equal(ev("g7-1-3-q1", "Mrs.", 1).errorCode, "g7-1-3-mr-mrs-confusion");
  assert.equal(ev("g7-1-3-q2", "Ms.", 3).errorCode, "g7-1-3-miss-mrs-ms-confusion");
  assert.equal(ev("g7-1-3-q7", "This is Ahmadi Mr. and that is Mrs. Karimi.", 0).errorCode, "g7-1-3-title-after-name");
  assert.equal(ev("g7-1-3-q7", "She is Mr. Karimi, our English teacher.", 1).errorCode, "g7-1-3-mr-mrs-confusion");
  assert.equal(ev("g7-1-3-q7", "Mrs. Rezaei is a single teacher.", 2).errorCode, "g7-1-3-miss-mrs-ms-confusion");
  assert.equal(ev("g7-1-3-q8", "She is my teacher Kamali Mrs.").errorCode, "g7-1-3-title-after-name");

  for (const [id, raw] of [
    ["g7-1-3-q5", "Mr."], ["g7-1-3-q5", "Mr"], ["g7-1-3-q5", "mr"],
    ["g7-1-3-q6", "Mrs."], ["g7-1-3-q6", "Mrs"],
    ["g7-1-3-q8", "She is my teacher Mrs. Kamali."], ["g7-1-3-q8", "She is my teacher Mrs. Kamali"],
    ["g7-1-3-ref-2", "Ms."], ["g7-1-3-ref-2", "Ms"],
    ["g7-1-3-sc1-c1", "Ms."], ["g7-1-3-sc1-c1", "ms"],
    ["g7-1-3-sc1-c2", "Miss"], ["g7-1-3-sc1-c2", "Miss."],
  ] as const) {
    assert.equal(ev(id, raw).status, "correct", `${id} should accept "${raw}"`);
  }

  assert.equal(ev("g7-1-3-sc1-c1", "Mrs.").errorCode, "g7-1-3-miss-mrs-ms-confusion");
  assert.equal(ev("g7-1-3-sc1-c1", "Mr.").errorCode, "g7-1-3-mr-mrs-confusion");
  assert.equal(ev("g7-1-3-sc1-c2", "Ms.").errorCode, "g7-1-3-miss-mrs-ms-confusion");
  assert.equal(ev("g7-1-3-q5", "banana").status, "ambiguous");
});

test("full g7-1-3 session covers diagnostic, women's 3-way remediation (pure LTR), 6-step Ms. cycle, retrieval, and line caps", () => {
  for (const b of G7_1_3_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  }
  for (const row of G7_1_3_TOPIC.remediation.comparisonRows) {
    assert.equal(PERSIAN_RE.test(row.leftFormulaEn + row.rightFormulaEn), false);
  }
  assert.ok(G7_1_3_TOPIC.specialCase);
  for (const pair of G7_1_3_TOPIC.specialCase.comparisons) {
    assert.equal(PERSIAN_RE.test(pair.generalEn + pair.specialEn), false);
  }

  let s = createPracticeSession(G7_1_3_TOPIC);
  for (const d of G7_1_3_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [["Mr.", 0], ["Mrs.", 1], ["Miss.", 2]] as const) {
    s = submitPracticeAnswer(s, G7_1_3_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_1_3_TOPIC);
  }

  // Trigger 3-way women's title remediation with 2 consecutive miss-mrs-ms-confusion errors on q4
  s = submitPracticeAnswer(s, G7_1_3_TOPIC, { rawInput: "Mrs. Mohammadi is our new principal.", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-1-3-miss-mrs-ms-confusion");
  s = submitPracticeAnswer(s, G7_1_3_TOPIC, { rawInput: "Miss Mohammadi is our new principal.", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-1-3-ref-1": { rawInput: "Mrs. = married | Miss = single | Ms. = unknown", selectedOptionIndex: 1 },
    "g7-1-3-ref-2": { rawInput: "Ms" },
    "g7-1-3-q4": { rawInput: "Ms. Mohammadi is our new principal.", selectedOptionIndex: 3 },
    "g7-1-3-q5": { rawInput: "Mr" },
    "g7-1-3-q6": { rawInput: "Mrs." },
    "g7-1-3-q7": { rawInput: "This is Mr. Ahmadi and that is Mrs. Karimi.", selectedOptionIndex: 3 },
    "g7-1-3-q8": { rawInput: "She is my teacher Mrs. Kamali." },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_1_3_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_1_3_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_1_3_TOPIC)?.id, "g7-1-3-sc-ms-unknown-marital-status");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_1_3_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_1_3_TOPIC, { rawInput: "Mrs. Rezaei", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_1_3_TOPIC);
  for (const ans of [
    { rawInput: "Ms. Rezaei", selectedOptionIndex: 3 },
    { rawInput: "Ms." },
    { rawInput: "Miss" },
  ]) s = submitSpecialCaseAnswer(s, G7_1_3_TOPIC, ans);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_1_3_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-1-3-ret-cards": "This is Mr. Ahmadi, a doctor. Mrs. Karimi is married. Ms. Naderi is our new teacher.",
      "g7-1-3-ret-pos": "She is my teacher Ms. Kamali.",
    },
    G7_1_3_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.equal(ret.every((r) => r.isReady), true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g7-1-3-special-case.ts", 125],
    ["src/lib/grammar-practice/topics/g7-1-3-rules.ts", 145],
    ["src/lib/grammar-practice/topics/g7-1-3-items.ts", 175],
    ["src/lib/grammar-practice/topics/g7-1-3-extra-items.ts", 105],
    ["src/lib/grammar-practice/topics/g7-1-3.ts", 125],
    ["src/lib/grammar-practice/topics/grade-7-topics.ts", 20],
    ["src/lib/grammar-practice/__tests__/g7-1-3.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) {
      assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(content), false, `${rel} must be pure TS`);
    }
  }
});
