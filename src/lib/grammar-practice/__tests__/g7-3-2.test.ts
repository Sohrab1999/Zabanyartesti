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
import { G7_3_2_TOPIC } from "../topics/g7-3-2";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 41 topics including grade-7:g7-0-1..g7-3-2 while isolating g7-3-3 and other books", () => {
  for (const id of [
    "g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2", "g7-1-3",
    "g7-2-1", "g7-2-2", "g7-2-3", "g7-3-1", "g7-3-2", "g7-4-2",
  ] as const) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-3-2"), G7_3_2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 41, `Expected >= 41 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-3-2"));
});

test("g7-3-2 aligns with pages 61-62 source content, reasoning boxes on q4 & q8, and zero raw backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-3-2");
  assert.ok(sourceLesson, "Expected g7-3-2 in src/data/grade-7/grammar.ts");
  const exBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(exBlock && exBlock.kind === "examples");
  assert.ok(G7_3_2_TOPIC.examples.some((e) => e.origin === "textbook" && e.en === exBlock.items[0]!.en));

  const q4 = findPracticeItemById(G7_3_2_TOPIC, "g7-3-2-q4");
  const q8 = findPracticeItemById(G7_3_2_TOPIC, "g7-3-2-q8");
  assert.ok(q4?.reasoningQuestionFa && q4.reasoningChoicesFa && q4.reasoningChoicesFa.length >= 2);
  assert.ok(q8?.reasoningQuestionFa && q8.reasoningChoicesFa && q8.reasoningChoicesFa.length >= 2);

  const serialized = JSON.stringify(G7_3_2_TOPIC);
  for (const cue of [
    "naught point zero five", "one third", "three fourth", "three fourths",
    "five sixth", "five sixths", "one half", "twenty-five percent",
    "thirty-six point two five percent", "one hundred percent", "four hundred percent",
  ]) {
    assert.ok(serialized.includes(cue), `Expected cue '${cue}' in g7-3-2 topic`);
  }
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in g7-3-2 topic copy");
});

test("g7-3-2 evaluator enforces dual fraction acceptance, grammar-over-spelling priority, and safe fallback", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G7_3_2_TOPIC, id)!, topicErrorRules: G7_3_2_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });

  for (const ok of ["three fourth", "three fourths", "three quarters"] as const) {
    assert.equal(ev("g7-3-2-q6", ok).status, "correct", `q6 should accept "${ok}"`);
  }
  for (const ok of ["five sixth", "five sixths"] as const) {
    assert.equal(ev("g7-3-2-tr-1", ok).status, "correct", `tr-1 should accept "${ok}"`);
  }
  for (const wrong of ["three four", "third four", "third fourth"] as const) {
    const r = ev("g7-3-2-q6", wrong);
    assert.equal(r.status, "grammar-error", `q6 "${wrong}" must be grammar-error`);
    assert.equal(r.errorCode, "g7-3-2-fraction-both-cardinal");
  }
  assert.equal(ev("g7-3-2-tr-1", "five six").errorCode, "g7-3-2-fraction-both-cardinal");

  for (const wrong of ["two point fourteen", "two comma one four", "two dot one four"] as const) {
    const r = ev("g7-3-2-q8", wrong);
    assert.equal(r.status, "grammar-error", `q8 "${wrong}" must be grammar-error`);
    assert.equal(r.errorCode, "g7-3-2-decimal-as-whole-number");
  }
  assert.equal(ev("g7-3-2-q8", "two point one four").status, "correct");
  assert.equal(ev("g7-3-2-q5", "comma").errorCode, "g7-3-2-decimal-as-whole-number");
  assert.equal(ev("g7-3-2-q5", "point").status, "correct");
  assert.equal(ev("g7-3-2-ref-2", "percents").errorCode, "g7-3-2-percent-before-number");
  assert.equal(ev("g7-3-2-ref-2", "percent").status, "correct");

  const sc1c1 = G7_3_2_TOPIC.specialCase!.consolidationItems[0]!;
  const evSc = (rawInput: string) =>
    evaluatePracticeAnswer({ item: sc1c1, topicErrorRules: G7_3_2_TOPIC.errorTaxonomy, rawInput });
  assert.equal(evSc("zero point fifty").errorCode, "g7-3-2-decimal-as-whole-number");
  for (const ok of ["zero point five", "naught point five", "point five"] as const) {
    assert.equal(evSc(ok).status, "correct", `sc1-c1 should accept "${ok}"`);
  }
  assert.equal(ev("g7-3-2-q6", "banana").status, "ambiguous");
});

test("full g7-3-2 session covers diagnostic, remediation (pure LTR), 6-step special case, 9/9 retrieval, and line caps", () => {
  for (const b of G7_3_2_TOPIC.remediation.decisionBranches ?? []) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const row of G7_3_2_TOPIC.remediation.comparisonRows) assert.equal(PERSIAN_RE.test(row.leftFormulaEn + row.rightFormulaEn), false);
  assert.ok(G7_3_2_TOPIC.specialCase);
  for (const pair of G7_3_2_TOPIC.specialCase.comparisons) assert.equal(PERSIAN_RE.test(pair.generalEn + pair.specialEn), false);

  let s = createPracticeSession(G7_3_2_TOPIC);
  for (const d of G7_3_2_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);
  for (const [raw, idx] of [
    ["naught point zero five", 0], ["one third", 0], ["twenty-five percent", 0],
  ] as const) {
    s = submitPracticeAnswer(s, G7_3_2_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_3_2_TOPIC);
  }

  s = submitPracticeAnswer(s, G7_3_2_TOPIC, { rawInput: "thirty-six point twenty-five percent", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-3-2-decimal-as-whole-number");
  s = submitPracticeAnswer(s, G7_3_2_TOPIC, { rawInput: "thirty-six comma two five percent", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-3-2-ref-1": { rawInput: "two point one four", selectedOptionIndex: 0 },
    "g7-3-2-ref-2": { rawInput: "percent" },
    "g7-3-2-q4": { rawInput: "thirty-six point two five percent", selectedOptionIndex: 2 },
    "g7-3-2-q5": { rawInput: "point" },
    "g7-3-2-q6": { rawInput: "three fourths" },
    "g7-3-2-q7": { rawInput: "twelve point four five percent" },
    "g7-3-2-q8": { rawInput: "two point one four" },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_3_2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_3_2_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_3_2_TOPIC)?.id, "g7-3-2-sc-half-and-decimal-digits");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_3_2_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_3_2_TOPIC, { rawInput: "one second", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_3_2_TOPIC);
  for (const ans of [
    { rawInput: "one half", selectedOptionIndex: 0 },
    { rawInput: "zero point five" },
    { rawInput: "zero point five / one half", selectedOptionIndex: 0 },
  ]) {
    s = submitSpecialCaseAnswer(s, G7_3_2_TOPIC, ans);
  }

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_3_2_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-3-2-ret-decimal": "one point zero eight",
      "g7-3-2-ret-fraction": "It is one third.",
      "g7-3-2-ret-percent": "It is seventy-five percent.",
    },
    G7_3_2_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 3);
  assert.equal(ret.every((r) => r.isReady && r.checks.length === 3), true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g7-3-2-special-case.ts", 125], ["src/lib/grammar-practice/topics/g7-3-2-rules.ts", 145],
    ["src/lib/grammar-practice/topics/g7-3-2-items.ts", 175], ["src/lib/grammar-practice/topics/g7-3-2-extra-items.ts", 105],
    ["src/lib/grammar-practice/topics/g7-3-2.ts", 125], ["src/lib/grammar-practice/topics/grade-7-topics-part2.ts", 30],
    ["src/lib/grammar-practice/topics/grade-7-topics.ts", 20], ["src/lib/grammar-practice/__tests__/g7-3-2.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(content), false);
  }
});
