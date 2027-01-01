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
import { G7_1_1_TOPIC } from "../topics/g7-1-1";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 33 topics including grade-7:g7-0-1..g7-1-1 while isolating g7-1-2 and other books", () => {
  for (const id of ["g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1"] as const) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-1-1"), G7_1_1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 33, `Expected >= 33 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-1-1"));
});

test("g7-1-1 aligns with page 49 source examples, covers all 6 Lesson 1 intro tests, and has zero raw backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-1-1");
  assert.ok(sourceLesson, "Expected g7-1-1 in src/data/grade-7/grammar.ts");
  const examplesBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock && examplesBlock.kind === "examples" && examplesBlock.items);

  const textbookEn = G7_1_1_TOPIC.examples.filter((e) => e.origin === "textbook").map((e) => e.en);
  const supplementaryEn = G7_1_1_TOPIC.examples.filter((e) => e.origin === "supplementary").map((e) => e.en);
  for (const ex of examplesBlock.items) assert.ok(textbookEn.includes(ex.en), `Missing textbook example: ${ex.en}`);
  assert.ok(textbookEn.includes("I am Hassan Lotfi."));
  assert.equal(supplementaryEn.length, 2);

  const introSourceTests = QUESTIONS_LESSON_1.filter((q) =>
    /Hassan Lotfi|What is your (?:first|last) name|What ________ your last name|مخفف درست «What is»/.test(q.text),
  );
  assert.equal(introSourceTests.length, 6, "Expected 6 g7-1-1 source tests in Lesson 1");

  const serialized = JSON.stringify(G7_1_1_TOPIC);
  for (const cue of ["Hassan", "Lotfi", "My first name is Ali.", "My last name is Lotfi.", "What's", "family name", "surname"]) {
    assert.ok(serialized.includes(cue), `Expected source cue '${cue}' in g7-1-1 topic`);
  }
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in g7-1-1 topic copy");
});

test("g7-1-1 evaluator covers all 3 error codes, accepts is/'s and What's/What is, and keeps ambiguous fallback safe", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) => {
    const item = findPracticeItemById(G7_1_1_TOPIC, id)!;
    return evaluatePracticeAnswer({ item, topicErrorRules: G7_1_1_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });
  };

  assert.equal(ev("g7-1-1-q1", "First name: Lotfi | Last name: Hassan", 0).errorCode, "g7-1-1-first-last-swap");
  assert.equal(ev("g7-1-1-q2", "Whats'", 0).errorCode, "g7-1-1-missing-verb-is");
  assert.equal(ev("g7-1-1-q3", "Your first name is Ali.", 2).errorCode, "g7-1-1-your-my-no-shift");
  assert.equal(ev("g7-1-1-q4", "Your last name is Lotfi.", 0).errorCode, "g7-1-1-your-my-no-shift");

  for (const [id, raw] of [
    ["g7-1-1-q5", "is"], ["g7-1-1-q5", "IS"], ["g7-1-1-q5", "'s"],
    ["g7-1-1-q6", "MY"], ["g7-1-1-q8", "What's your first name?"], ["g7-1-1-q8", "What is your first name?"],
    ["g7-1-1-sc1-c2", "What's"], ["g7-1-1-sc1-c2", "what is"],
  ] as const) {
    assert.equal(ev(id, raw).status, "correct", `${id} should accept "${raw}"`);
  }

  assert.equal(ev("g7-1-1-q5", "are").errorCode, "g7-1-1-missing-verb-is");
  assert.equal(ev("g7-1-1-q6", "your").errorCode, "g7-1-1-your-my-no-shift");
  assert.equal(ev("g7-1-1-sc1-c2", "whats").errorCode, "g7-1-1-missing-verb-is");
  assert.equal(ev("g7-1-1-q5", "banana").status, "ambiguous");
});

test("full g7-1-1 session covers diagnostic, dialogue remediation (pure LTR), 6-step What's/surname cycle, retrieval, and line caps", () => {
  for (const b of G7_1_1_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  }
  for (const row of G7_1_1_TOPIC.remediation.comparisonRows) {
    assert.equal(PERSIAN_RE.test(row.leftFormulaEn + row.rightFormulaEn), false);
  }
  assert.ok(G7_1_1_TOPIC.specialCase);
  for (const pair of G7_1_1_TOPIC.specialCase.comparisons) {
    assert.equal(PERSIAN_RE.test(pair.generalEn + pair.specialEn), false);
  }

  let s = createPracticeSession(G7_1_1_TOPIC);
  for (const d of G7_1_1_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["First name: Hassan | Last name: Lotfi", 1],
    ["What's", 2],
    ["My first name is Ali.", 1],
  ] as const) {
    s = submitPracticeAnswer(s, G7_1_1_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_1_1_TOPIC);
  }

  // Trigger remediation with 2 consecutive your-my-no-shift errors on q4
  s = submitPracticeAnswer(s, G7_1_1_TOPIC, { rawInput: "Your last name is Lotfi.", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-1-1-your-my-no-shift");
  s = submitPracticeAnswer(s, G7_1_1_TOPIC, { rawInput: "Your name is Lotfi.", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-1-1-ref-1": { rawInput: "A: What is your name? — B: I am Hassan Lotfi.", selectedOptionIndex: 1 },
    "g7-1-1-ref-2": { rawInput: "MY" },
    "g7-1-1-q4": { rawInput: "My last name is Lotfi.", selectedOptionIndex: 3 },
    "g7-1-1-q5": { rawInput: "'s" },
    "g7-1-1-q6": { rawInput: "my" },
    "g7-1-1-q7": { rawInput: "A: What's your family name? — B: My family name is Karimi.", selectedOptionIndex: 2 },
    "g7-1-1-q8": { rawInput: "What's your first name?" },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_1_1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_1_1_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_1_1_TOPIC)?.id, "g7-1-1-sc-surname-synonyms-whats");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_1_1_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_1_1_TOPIC, { rawInput: "What is your first name?", selectedOptionIndex: 0 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_1_1_TOPIC);
  for (const ans of [
    { rawInput: "What's your family name?", selectedOptionIndex: 1 },
    { rawInput: "What's your first name?", selectedOptionIndex: 2 },
    { rawInput: "What's" },
  ]) s = submitSpecialCaseAnswer(s, G7_1_1_TOPIC, ans);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_1_1_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-1-1-ret-card": "My first name is Reza and my last name is Karimi.",
      "g7-1-1-ret-dialogue": "What's your last name? My last name is Ahmadi.",
    },
    G7_1_1_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.equal(ret.every((r) => r.isReady), true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g7-1-1-special-case.ts", 125],
    ["src/lib/grammar-practice/topics/g7-1-1-rules.ts", 145],
    ["src/lib/grammar-practice/topics/g7-1-1-items.ts", 175],
    ["src/lib/grammar-practice/topics/g7-1-1-extra-items.ts", 105],
    ["src/lib/grammar-practice/topics/g7-1-1.ts", 125],
    ["src/lib/grammar-practice/topics/grade-7-topics.ts", 20],
    ["src/lib/grammar-practice/__tests__/g7-1-1.test.ts", 185],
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
