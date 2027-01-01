import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-12/grammar";
import { QUESTIONS_LESSON_1 } from "../../../data/grade-12/questions-lesson-1";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G12_1_4_TOPIC } from "../topics/g12-1-4";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 24 topics (100% Lesson 1 Grade 12: g12-1-1..g12-1-4) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-12", "g12-1-4"), true);
  assert.equal(getGrammarPracticeTopic("grade-12", "g12-1-4"), G12_1_4_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 24);
  for (const id of ["g12-1-1", "g12-1-2", "g12-1-3", "g12-1-4"]) {
    assert.ok(keys.includes(`grade-12:${id}`));
  }
});

test("g12-1-4 guards source errata (ninty-two, line 1050, ambiguous line 987) and matches 5 authentic Lesson 1 MCQs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g12-1-4");
  assert.ok(sourceLesson, "Expected g12-1-4 in src/data/grade-12/grammar.ts");
  const serialized = JSON.stringify(G12_1_4_TOPIC);
  assert.equal(serialized.includes("ninty-two"), false);
  assert.equal(serialized.includes("غیر مستقیم» استفاده کرد"), false);
  assert.equal(serialized.includes("ate everything immediately"), false);
  assert.equal(G12_1_4_TOPIC.items.length, 10);

  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  const authenticPairs: readonly [string, string][] = [
    ["g12-1-4-q1", "grammar test on conditional sentences"],
    ["g12-1-4-q2", "do a lot of homework"],
    ["g12-1-4-q3", "Raman bought apples"],
    ["g12-1-4-q5", "take a shower as soon as"],
    ["g12-1-4-tr-1", "strict person"],
  ];
  for (const [itemId, needle] of authenticPairs) {
    const src = QUESTIONS_LESSON_1.find((q) => q.text.includes(needle))!;
    const item = findPracticeItemById(G12_1_4_TOPIC, itemId)!;
    assert.equal(norm(item.promptEn), norm(src.text), `${itemId} prompt mismatch`);
    assert.deepEqual(item.options, src.options, `${itemId} options mismatch`);
    assert.ok(item.acceptedAnswers.includes(src.options[src.answer]!), `${itemId} answer mismatch`);
  }
});

test("g12-1-4 triggers all 5 error codes, accepts both yet and but in open unexpected contrast, and flags typos", () => {
  const rules = G12_1_4_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 5);
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G12_1_4_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(ev("g12-1-4-q4", "so").errorCode, "g12-1-4-so-for-direction-swap");
  assert.equal(ev("g12-1-4-q6", "nor he eats biscuits", 1).errorCode, "g12-1-4-nor-no-inversion");
  assert.equal(ev("g12-1-4-q7", "or").errorCode, "g12-1-4-correlative-mismatch");
  assert.equal(ev("g12-1-4-q7", "no").status, "spelling-mistake");
  assert.equal(ev("g12-1-4-ref-2", "so,", 1).errorCode, "g12-1-4-comma-after-fanboys");
  assert.equal(ev("g12-1-4-q9", "Although it was raining heavily, but we went to the stadium.", 1).errorCode, "g12-1-4-although-with-but");
  assert.equal(ev("g12-1-4-q8", "do").errorCode, "g12-1-4-nor-no-inversion");
  assert.equal(ev("g12-1-4-q8", "did").status, "correct");

  // پذیرش هم‌زمان yet و but در تضاد غیرمنتظرهٔ باز (خط ۵۱۰ سند بالادستی)
  assert.equal(ev("g12-1-4-sc2-c1", "yet").status, "correct");
  assert.equal(ev("g12-1-4-sc2-c1", "but").status, "correct");
  assert.equal(ev("g12-1-4-sc2-c1", "so").errorCode, "g12-1-4-so-for-direction-swap");
});

test("g12-1-4 full session completes with remediation, both 6-step special cases, 3-axis retrieval, and pure LTR rules", () => {
  const { decisionBranches = [], comparisonRows } = G12_1_4_TOPIC.remediation;
  assert.equal(decisionBranches.length, 3);
  assert.equal(comparisonRows.length, 4);
  for (const b of decisionBranches) {
    assert.equal(PERSIAN_RE.test(b.choiceEn), false);
    assert.equal(PERSIAN_RE.test(b.exampleEn), false);
  }
  for (const r of comparisonRows) {
    assert.equal(PERSIAN_RE.test(r.leftFormulaEn), false);
    assert.equal(PERSIAN_RE.test(r.rightFormulaEn), false);
  }
  for (const sc of G12_1_4_TOPIC.specialCases ?? []) {
    for (const c of sc.comparisons) {
      assert.equal(PERSIAN_RE.test(c.generalEn), false);
      assert.equal(PERSIAN_RE.test(c.specialEn), false);
    }
  }

  let s = createPracticeSession(G12_1_4_TOPIC);
  s = answerDiagnosticItem(s, "g12-1-4-diag-1", 0);
  s = answerDiagnosticItem(s, "g12-1-4-diag-2", 1);
  s = answerDiagnosticItem(s, "g12-1-4-diag-3", 0);
  s = completeDiagnosticPhase(s);

  const firstFive = [
    { rawInput: "so", selectedOptionIndex: 1 },
    { rawInput: "but", selectedOptionIndex: 3 },
    { rawInput: "and", selectedOptionIndex: 2 },
    { rawInput: "for" },
    { rawInput: "or", selectedOptionIndex: 3 },
  ];
  for (const ans of firstFive) s = advancePracticeQueue(submitPracticeAnswer(s, G12_1_4_TOPIC, ans), G12_1_4_TOPIC);

  s = submitPracticeAnswer(s, G12_1_4_TOPIC, { rawInput: "nor he eats biscuits", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g12-1-4-nor-no-inversion");
  s = submitPracticeAnswer(s, G12_1_4_TOPIC, { rawInput: "nor he does eat biscuits", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g12-1-4-ref-1": { rawInput: "so / for", selectedOptionIndex: 0 },
    "g12-1-4-ref-2": { rawInput: ", so", selectedOptionIndex: 0 },
    "g12-1-4-q6": { rawInput: "nor does he eat biscuits", selectedOptionIndex: 0 },
    "g12-1-4-q7": { rawInput: "nor" },
    "g12-1-4-q8": { rawInput: "did" },
    "g12-1-4-q9": { rawInput: "Although it was raining heavily, we went to the stadium.", selectedOptionIndex: 0 },
    "g12-1-4-q10": { rawInput: "Switzerland isn't in the European Union, nor is it a member of NATO." },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G12_1_4_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G12_1_4_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G12_1_4_TOPIC)?.id, "g12-1-4-sc-nor-inversion");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_1_4_TOPIC);
  s = submitSpecialCaseAnswer(s, G12_1_4_TOPIC, { rawInput: "She didn't read the book, nor she watched the movie.", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G12_1_4_TOPIC);
  for (const a of [
    { rawInput: "She didn't read the book, nor did she watch the movie.", selectedOptionIndex: 0 },
    { rawInput: "so" },
    { rawInput: "for" },
    { rawInput: "nor" },
  ]) s = submitSpecialCaseAnswer(s, G12_1_4_TOPIC, a);

  assert.equal(getActiveSpecialCase(s, G12_1_4_TOPIC)?.id, "g12-1-4-sc-yet-correlative-although");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_1_4_TOPIC);
  for (const a of [
    { rawInput: "yet / we", selectedOptionIndex: 0 },
    { rawInput: "yet" },
    { rawInput: "but also" },
    { rawInput: "or / she", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G12_1_4_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G12_1_4_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g12-1-4-ret-so-for": "Saeed studied a lot for the exam, so he passed it.",
    "g12-1-4-ret-nor": "She didn't read the book, nor did she watch the movie.",
    "g12-1-4-ret-corr-yet-although": "Although it was raining heavily, we went to the stadium.",
  }, G12_1_4_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));

  const files = [
    "topics/grade-12-topics.ts", "topics/g12-1-4-special-case-nor-inversion.ts",
    "topics/g12-1-4-special-case-yet-correlative-although.ts", "topics/g12-1-4-rules.ts",
    "topics/g12-1-4-items-core.ts", "topics/g12-1-4-items-advanced.ts",
    "topics/g12-1-4-extra-items.ts", "topics/g12-1-4.ts", "__tests__/g12-1-4.test.ts",
  ];
  for (const f of files) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), "src/lib/grammar-practice", f), "utf8").split("\n").length;
    assert.ok(lines <= 185, `${f} has ${lines} lines (> 185)`);
  }
});
