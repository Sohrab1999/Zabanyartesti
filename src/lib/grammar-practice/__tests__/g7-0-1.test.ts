import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G7_0_1_TOPIC } from "../topics/g7-0-1";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 30 topics including grade-7:g7-0-1 and isolates unregistered lessons", () => {
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-0-1"), true);
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-0-1"), G7_0_1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 30, `Expected >= 30 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-0-1"));
});

test("g7-0-1 matches all 4 verbatim textbook examples, separates supplementary examples, and avoids raw backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-0-1");
  assert.ok(sourceLesson, "Expected g7-0-1 in src/data/grade-7/grammar.ts");
  const examplesBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock && examplesBlock.kind === "examples" && examplesBlock.items);
  const expectedTextbookEn = examplesBlock.items.map((item) => item.en);

  const textbookExamples = G7_0_1_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementaryExamples = G7_0_1_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.deepEqual(textbookExamples.map((e) => e.en), expectedTextbookEn);
  assert.deepEqual(supplementaryExamples.map((e) => e.en), [
    "My name is Sara.",
    "We live in Shiraz.",
    "I speak English.",
  ]);
  assert.equal(JSON.stringify(G7_0_1_TOPIC).includes("`"), false, "No raw backticks allowed in topic copy");
});

test("g7-0-1 enforces caseSensitive evaluation across all 4 error codes without false positives", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) => {
    const item = findPracticeItemById(G7_0_1_TOPIC, id)!;
    return evaluatePracticeAnswer({ item, topicErrorRules: G7_0_1_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });
  };

  assert.equal(ev("g7-0-1-q1", "a, e, i, o, y", 0).errorCode, "g7-0-1-vowel-consonant-confusion");
  assert.equal(ev("g7-0-1-q2", "d, b, q, p", 0).errorCode, "g7-0-1-case-pair-confusion");
  assert.equal(ev("g7-0-1-q3", "I / l", 0).errorCode, "g7-0-1-case-pair-confusion");

  const lowStart = ev("g7-0-1-q4", "how are you?", 0);
  assert.equal(lowStart.status, "grammar-error");
  assert.equal(lowStart.errorCode, "g7-0-1-missing-capital-start");

  const lowProperMcq = ev("g7-0-1-sc1-diag", "iran", 1);
  assert.equal(lowProperMcq.status, "grammar-error");
  assert.equal(lowProperMcq.errorCode, "g7-0-1-lowercase-proper-noun");

  const lowProperFill = ev("g7-0-1-q7", "shiraz");
  assert.equal(lowProperFill.status, "grammar-error");
  assert.equal(lowProperFill.errorCode, "g7-0-1-lowercase-proper-noun");

  const allCapsFill = ev("g7-0-1-q7", "SHIRAZ");
  assert.equal(allCapsFill.status, "grammar-error");
  assert.equal(allCapsFill.errorCode, "g7-0-1-case-pair-confusion");

  assert.equal(ev("g7-0-1-q4", "How are you?", 2).status, "correct");
  assert.equal(ev("g7-0-1-q7", "Shiraz").status, "correct");
  assert.equal(ev("g7-0-1-q8", "My teacher is Hassan from Asia.").status, "correct");
});

test("g7-0-1 full session completes with 4-category remediation, 6-step special case, 2-axis retrieval, pure LTR, and line caps", () => {
  const { decisionBranches = [], comparisonRows } = G7_0_1_TOPIC.remediation;
  assert.equal(decisionBranches.length, 3);
  assert.equal(comparisonRows.length, 4);
  for (const b of decisionBranches) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const r of comparisonRows) assert.equal(PERSIAN_RE.test(r.leftFormulaEn + r.rightFormulaEn), false);
  assert.ok(G7_0_1_TOPIC.specialCase);
  for (const c of G7_0_1_TOPIC.specialCase.comparisons) assert.equal(PERSIAN_RE.test(c.generalEn + c.specialEn), false);

  let s = createPracticeSession(G7_0_1_TOPIC);
  for (const d of G7_0_1_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  const firstFive = [
    { rawInput: "a, e, i, o, u", selectedOptionIndex: 1 },
    { rawInput: "b, d, p, q", selectedOptionIndex: 2 },
    { rawInput: "L / i", selectedOptionIndex: 1 },
    { rawInput: "How are you?", selectedOptionIndex: 2 },
    { rawInput: "My friend Ali lives in Iran.", selectedOptionIndex: 3 },
  ];
  for (const ans of firstFive) s = advancePracticeQueue(submitPracticeAnswer(s, G7_0_1_TOPIC, ans), G7_0_1_TOPIC);

  s = submitPracticeAnswer(s, G7_0_1_TOPIC, { rawInput: "khorasan, Persian, Mehr", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-0-1-lowercase-proper-noun");
  s = submitPracticeAnswer(s, G7_0_1_TOPIC, { rawInput: "Khorasan, persian, Mehr", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-0-1-ref-1": { rawInput: "Hassan lives in Asia.", selectedOptionIndex: 2 },
    "g7-0-1-ref-2": { rawInput: "English" },
    "g7-0-1-q6": { rawInput: "Khorasan, Persian, Mehr", selectedOptionIndex: 3 },
    "g7-0-1-q7": { rawInput: "Shiraz" },
    "g7-0-1-q8": { rawInput: "My teacher is Hassan from Asia." },
  };
  for (let i = 0; i < 8 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_0_1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_0_1_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_0_1_TOPIC)?.id, "g7-0-1-sc-proper-noun-mid-sentence");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_0_1_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_0_1_TOPIC, { rawInput: "iran", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_0_1_TOPIC);
  for (const a of [
    { rawInput: "Iran", selectedOptionIndex: 0 },
    { rawInput: "Persian / Tehran", selectedOptionIndex: 0 },
    { rawInput: "Mehr" },
  ]) s = submitSpecialCaseAnswer(s, G7_0_1_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_0_1_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g7-0-1-ret-fix": "Sara was born in Mehr in Mashhad.",
    "g7-0-1-ret-own": "My name is Ali from Iran.",
  }, G7_0_1_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 2);
  assert.ok(ret.every((r) => r.isReady));

  const caps: readonly [string, number][] = [
    ["topics/g7-0-1-special-case.ts", 125],
    ["topics/g7-0-1-rules.ts", 145],
    ["topics/g7-0-1-items.ts", 175],
    ["topics/g7-0-1-extra-items.ts", 105],
    ["topics/g7-0-1.ts", 120],
    ["topics/grade-7-topics.ts", 20],
    ["registry.ts", 50],
    ["__tests__/g7-0-1.test.ts", 185],
  ];
  for (const [rel, max] of caps) {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/lib/grammar-practice", rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (> ${max})`);
    if (!rel.startsWith("__tests__/")) {
      assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(src), false, `${rel} must be pure TS`);
    }
  }
});
