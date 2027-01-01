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
import { G12_1_3_TOPIC } from "../topics/g12-1-3";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 23 topics (11 vision-one + 9 grade-11 + g12-1-1..g12-1-3) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-12", "g12-1-3"), true);
  assert.equal(getGrammarPracticeTopic("grade-12", "g12-1-3"), G12_1_3_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 23);
  assert.ok(keys.includes("grade-12:g12-1-1"));
  assert.ok(keys.includes("grade-12:g12-1-2"));
  assert.ok(keys.includes("grade-12:g12-1-3"));
});

test("g12-1-3 guards printed Persian quirks, labels supplementary examples, and matches authentic L25 & L23 tests", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g12-1-3");
  assert.ok(sourceLesson, "Expected g12-1-3 in src/data/grade-12/grammar.ts");
  const serialized = JSON.stringify(G12_1_3_TOPIC);
  assert.equal(serialized.includes("شور و صدا کردن"), false);
  assert.equal(serialized.includes("گوش کِری بودن"), false);
  assert.equal(G12_1_3_TOPIC.examples.filter((e) => e.origin === "supplementary").length, 4);
  assert.equal(G12_1_3_TOPIC.items.length, 10);

  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  const l25 = QUESTIONS_LESSON_1.find((q) => q.text.includes("Jane suddenly"))!;
  const q4 = findPracticeItemById(G12_1_3_TOPIC, "g12-1-3-q4")!;
  assert.equal(norm(q4.promptEn), norm(l25.text));
  assert.deepEqual(q4.options, l25.options);
  assert.ok(q4.acceptedAnswers.includes(l25.options[l25.answer]!));

  const l23 = QUESTIONS_LESSON_1.find((q) => q.text.includes("no efforts to find out"))!;
  const q5 = findPracticeItemById(G12_1_3_TOPIC, "g12-1-3-q5")!;
  assert.equal(norm(q5.promptEn), norm(l23.text));
  assert.deepEqual(q5.options, l23.options);
  assert.ok(q5.acceptedAnswers.includes(l23.options[l23.answer]!));
});

test("g12-1-3 triggers all 4 collocation error codes, separates verb tense from collocation, and accepts dual variants", () => {
  const rules = G12_1_3_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 5);
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G12_1_3_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(ev("g12-1-3-q1", "do / pay", 1).errorCode, "g12-1-3-make-do-swap");
  assert.equal(ev("g12-1-3-q2", "strong / heavy", 1).errorCode, "g12-1-3-intensifier-swap");
  assert.equal(ev("g12-1-3-q3", "get").errorCode, "g12-1-3-literal-persian-verb");
  assert.equal(ev("g12-1-3-q3", "tak").status, "spelling-mistake");
  assert.equal(ev("g12-1-3-q6", "of / in", 1).errorCode, "g12-1-3-wrong-preposition");

  // تفکیک خطای زمان فعل (make در جملهٔ Yesterday) از خطای هم‌آیندی (did) و خطای املایی (mad)
  assert.equal(ev("g12-1-3-q7", "make").errorCode, "g12-1-3-verb-tense-form");
  assert.equal(ev("g12-1-3-q7", "did").errorCode, "g12-1-3-make-do-swap");
  assert.equal(ev("g12-1-3-q7", "mad").status, "spelling-mistake");
  assert.equal(ev("g12-1-3-q7", "made").status, "correct");

  // پذیرش هم‌زمان صورت‌های چاپی جزوه و انگلیسی استاندارد + معادل‌های رسمی جدول
  for (const ans of ["running", "runny"]) assert.equal(ev("g12-1-3-q8", ans).status, "correct");
  for (const ans of ["take turn", "take turns"]) assert.equal(ev("g12-1-3-ref-2", ans).status, "correct");
  for (const ans of ["all over", "around"]) assert.equal(ev("g12-1-3-tr-2", ans).status, "correct");
  for (const ans of ["produce", "make"]) assert.equal(ev("g12-1-3-sc1-c3", ans).status, "correct");
  for (const ans of ["a flu", "the flu"]) assert.equal(ev("g12-1-3-sc2-c2", ans).status, "correct");
});

test("g12-1-3 full session completes with remediation, both 6-step special cases, 3-axis retrieval, and pure LTR rules", () => {
  const { decisionBranches = [], comparisonRows } = G12_1_3_TOPIC.remediation;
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

  let s = createPracticeSession(G12_1_3_TOPIC);
  s = answerDiagnosticItem(s, "g12-1-3-diag-1", 1);
  s = answerDiagnosticItem(s, "g12-1-3-diag-2", 0);
  s = answerDiagnosticItem(s, "g12-1-3-diag-3", 0);
  s = completeDiagnosticPhase(s);

  const firstFive = [
    { rawInput: "make / pay", selectedOptionIndex: 0 },
    { rawInput: "heavy / strong", selectedOptionIndex: 0 },
    { rawInput: "take" },
    { rawInput: "burst into", selectedOptionIndex: 3 },
    { rawInput: "spare", selectedOptionIndex: 1 },
  ];
  for (const ans of firstFive) s = advancePracticeQueue(submitPracticeAnswer(s, G12_1_3_TOPIC, ans), G12_1_3_TOPIC);

  s = submitPracticeAnswer(s, G12_1_3_TOPIC, { rawInput: "of / in", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g12-1-3-wrong-preposition");
  s = submitPracticeAnswer(s, G12_1_3_TOPIC, { rawInput: "of / on", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g12-1-3-ref-1": { rawInput: "do / make", selectedOptionIndex: 0 },
    "g12-1-3-ref-2": { rawInput: "take turns" },
    "g12-1-3-q6": { rawInput: "in / on", selectedOptionIndex: 0 },
    "g12-1-3-q7": { rawInput: "made" },
    "g12-1-3-q8": { rawInput: "runny" },
    "g12-1-3-q9": { rawInput: "We boarded the plane on time and later had a quick meal.", selectedOptionIndex: 0 },
    "g12-1-3-q10": { rawInput: "He learned the whole poem by heart and found a solution quickly." },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G12_1_3_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G12_1_3_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G12_1_3_TOPIC)?.id, "g12-1-3-sc-intensifier-idiom");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_1_3_TOPIC);
  s = submitSpecialCaseAnswer(s, G12_1_3_TOPIC, { rawInput: "pain / strong rain", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G12_1_3_TOPIC);
  for (const a of [
    { rawInput: "pain / heavy rain", selectedOptionIndex: 0 },
    { rawInput: "quick / fast / strong", selectedOptionIndex: 0 },
    { rawInput: "hard" },
    { rawInput: "produce" },
  ]) s = submitSpecialCaseAnswer(s, G12_1_3_TOPIC, a);

  assert.equal(getActiveSpecialCase(s, G12_1_3_TOPIC)?.id, "g12-1-3-sc-travel-health-variants");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_1_3_TOPIC);
  for (const a of [
    { rawInput: "agency / trip / boarded / baggage reclaim", selectedOptionIndex: 0 },
    { rawInput: "go" },
    { rawInput: "the flu" },
    { rawInput: "took / sore / feel", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G12_1_3_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G12_1_3_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g12-1-3-ret-verb-noun": "We boarded the plane after paying attention to the announcement.",
    "g12-1-3-ret-adj-noun": "Because of the heavy rain and strong wind, we had a quick meal.",
    "g12-1-3-ret-prep-idiom": "Our country is rich in natural resources and he learned the poem by heart.",
  }, G12_1_3_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));

  const files = [
    "topics/grade-12-topics.ts", "topics/g12-1-3-special-case-intensifier-idiom.ts",
    "topics/g12-1-3-special-case-travel-health-variants.ts", "topics/g12-1-3-rules.ts",
    "topics/g12-1-3-items-core.ts", "topics/g12-1-3-items-advanced.ts",
    "topics/g12-1-3-extra-items.ts", "topics/g12-1-3.ts", "__tests__/g12-1-3.test.ts",
  ];
  for (const f of files) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), "src/lib/grammar-practice", f), "utf8").split("\n").length;
    assert.ok(lines <= 185, `${f} has ${lines} lines (> 185)`);
  }
});
