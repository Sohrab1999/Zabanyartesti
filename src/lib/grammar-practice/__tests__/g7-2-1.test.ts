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
import { G7_2_1_TOPIC } from "../topics/g7-2-1";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 36 topics including grade-7:g7-0-1..g7-2-1 while isolating g7-2-2 and other books", () => {
  for (const id of ["g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2", "g7-1-3", "g7-2-1"] as const) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-2-1"), G7_2_1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 36, `Expected >= 36 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-2-1"));
});

test("g7-2-1 aligns with page 55 4-row table, all 5 Lesson 2 source tests, honest example origins, and zero backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-2-1");
  assert.ok(sourceLesson, "Expected g7-2-1 in src/data/grade-7/grammar.ts");
  const tableBlock = sourceLesson.blocks.find((b) => b.kind === "table");
  assert.ok(tableBlock && tableBlock.kind === "table" && tableBlock.rows?.length === 4);

  const textbookEn = G7_2_1_TOPIC.examples.filter((e) => e.origin === "textbook").map((e) => e.en);
  const supplementaryEn = G7_2_1_TOPIC.examples.filter((e) => e.origin === "supplementary").map((e) => e.en);
  assert.deepEqual(textbookEn, ["This is my sister.", "That is your father."]);
  assert.equal(supplementaryEn.length, 4);

  const demSourceTests = QUESTIONS_LESSON_2.filter((q) =>
    /This is my sister\.|is my pen\. \(نزدیک\)|are my books\. \(نزدیک، جمع\)|is my teacher over there\.|are my friends in that yard\./.test(
      `${q.text} ${q.options.join(" ")}`,
    ),
  );
  assert.equal(demSourceTests.length, 5, "Expected 5 g7-2-1 source tests in Lesson 2");

  const serialized = JSON.stringify(G7_2_1_TOPIC);
  for (const cue of ["This is my pen.", "These are my books.", "That is my teacher over there.", "Those are my friends in that yard.", "This is my sister.", "These are my bags."]) {
    assert.ok(serialized.includes(cue), `Expected cue '${cue}' in g7-2-1 topic`);
  }
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in g7-2-1 topic copy");
});

test("g7-2-1 evaluator enforces grammar-over-spelling priority for this/these/that/those, covers all 3 error codes, and keeps fallback safe", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) => {
    const item = findPracticeItemById(G7_2_1_TOPIC, id)!;
    return evaluatePracticeAnswer({ item, topicErrorRules: G7_2_1_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });
  };

  // Critical grammar-over-spelling priority check: "this" when "these" is expected must NOT be spelling-mistake
  const thisForThese = ev("g7-2-1-q5", "this");
  assert.equal(thisForThese.status, "grammar-error");
  assert.equal(thisForThese.errorCode, "g7-2-1-this-these-spelling");

  const thoseForThat = ev("g7-2-1-q6", "those");
  assert.equal(thoseForThat.status, "grammar-error");
  assert.equal(thoseForThat.errorCode, "g7-2-1-this-these-spelling");

  assert.equal(ev("g7-2-1-q5", "those").errorCode, "g7-2-1-distance-mismatch");
  assert.equal(ev("g7-2-1-q5", "that").errorCode, "g7-2-1-number-mismatch");
  assert.equal(ev("g7-2-1-q6", "this").errorCode, "g7-2-1-distance-mismatch");
  assert.equal(ev("g7-2-1-q4", "This are my sister.", 0).errorCode, "g7-2-1-number-mismatch");
  assert.equal(ev("g7-2-1-q8", "This are my bags.").errorCode, "g7-2-1-number-mismatch");

  for (const [id, raw] of [
    ["g7-2-1-q5", "These"], ["g7-2-1-q5", "these"],
    ["g7-2-1-q6", "That"], ["g7-2-1-q6", "that"],
    ["g7-2-1-q8", "These are my bags."], ["g7-2-1-q8", "These are my bags"],
    ["g7-2-1-ref-2", "Those"], ["g7-2-1-sc1-c1", "That"], ["g7-2-1-sc1-c2", "This"],
  ] as const) {
    assert.equal(ev(id, raw).status, "correct", `${id} should accept "${raw}"`);
  }

  assert.equal(ev("g7-2-1-q5", "banana").status, "ambiguous");
});

test("full g7-2-1 session covers diagnostic, 2x2 remediation (pure LTR), 6-step introduce-people cycle, retrieval, and line caps", () => {
  for (const b of G7_2_1_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  }
  for (const row of G7_2_1_TOPIC.remediation.comparisonRows) {
    assert.equal(PERSIAN_RE.test(row.leftFormulaEn + row.rightFormulaEn), false);
  }
  assert.ok(G7_2_1_TOPIC.specialCase);
  for (const pair of G7_2_1_TOPIC.specialCase.comparisons) {
    assert.equal(PERSIAN_RE.test(pair.generalEn + pair.specialEn), false);
  }

  let s = createPracticeSession(G7_2_1_TOPIC);
  for (const d of G7_2_1_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [["This", 0], ["These", 0], ["That", 0]] as const) {
    s = submitPracticeAnswer(s, G7_2_1_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_2_1_TOPIC);
  }

  // Trigger 2x2 remediation with 2 consecutive number-mismatch errors on q4
  s = submitPracticeAnswer(s, G7_2_1_TOPIC, { rawInput: "This are my sister.", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-2-1-number-mismatch");
  s = submitPracticeAnswer(s, G7_2_1_TOPIC, { rawInput: "These is my sister.", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-2-1-ref-1": { rawInput: "These", selectedOptionIndex: 1 },
    "g7-2-1-ref-2": { rawInput: "Those" },
    "g7-2-1-q4": { rawInput: "This is my sister.", selectedOptionIndex: 3 },
    "g7-2-1-q5": { rawInput: "These" },
    "g7-2-1-q6": { rawInput: "That" },
    "g7-2-1-q7": { rawInput: "Those", selectedOptionIndex: 3 },
    "g7-2-1-q8": { rawInput: "These are my bags." },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_2_1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_2_1_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_2_1_TOPIC)?.id, "g7-2-1-sc-introduce-people-with-this-these");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_2_1_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_2_1_TOPIC, { rawInput: "This", selectedOptionIndex: 0 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_2_1_TOPIC);
  for (const ans of [
    { rawInput: "These", selectedOptionIndex: 2 },
    { rawInput: "That" },
    { rawInput: "This" },
  ]) s = submitSpecialCaseAnswer(s, G7_2_1_TOPIC, ans);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_2_1_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-2-1-ret-class": "This is my pen here. That is a board over there. These are my books here. Those are desks over there.",
      "g7-2-1-ret-plural": "These are my bags here.",
    },
    G7_2_1_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.equal(ret.every((r) => r.isReady), true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g7-2-1-special-case.ts", 125],
    ["src/lib/grammar-practice/topics/g7-2-1-rules.ts", 145],
    ["src/lib/grammar-practice/topics/g7-2-1-items.ts", 175],
    ["src/lib/grammar-practice/topics/g7-2-1-extra-items.ts", 105],
    ["src/lib/grammar-practice/topics/g7-2-1.ts", 125],
    ["src/lib/grammar-practice/topics/grade-7-topics-part2.ts", 30],
    ["src/lib/grammar-practice/topics/grade-7-topics.ts", 20],
    ["src/lib/grammar-practice/__tests__/g7-2-1.test.ts", 185],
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
