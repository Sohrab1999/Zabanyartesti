import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-12/grammar";
import { QUESTIONS_COMPREHENSIVE } from "../../../data/grade-12/questions-comprehensive";
import { QUESTIONS_LESSON_2 } from "../../../data/grade-12/questions-lesson-2";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G12_2_1_TOPIC } from "../topics/g12-2-1";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 25 topics (g12-1-1..g12-2-1) and isolates collocations:colloc-g-1", () => {
  assert.equal(hasGrammarPracticeTopic("grade-12", "g12-2-1"), true);
  assert.equal(getGrammarPracticeTopic("grade-12", "g12-2-1"), G12_2_1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 25);
  for (const id of ["g12-1-1", "g12-1-2", "g12-1-3", "g12-1-4", "g12-2-1"]) {
    assert.ok(keys.includes(`grade-12:${id}`));
  }
});

test("g12-2-1 guards 3 source errata and matches 6 authentic Lesson 2 & National Final Exam MCQs", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g12-2-1");
  assert.ok(sourceLesson, "Expected g12-2-1 in src/data/grade-12/grammar.ts");
  const serialized = JSON.stringify(G12_2_1_TOPIC);
  assert.equal(serialized.includes("country where / in which I want to visit"), false);
  assert.equal(serialized.includes("Italy is the country where"), false);
  assert.equal(serialized.includes("go remember his gentle face"), false);
  assert.equal(serialized.includes("talked to, was"), false);
  assert.equal(serialized.includes("at university, was"), false);
  assert.equal(G12_2_1_TOPIC.items.length, 10);

  const norm = (s: string) => s.replace(/_{3,}/g, "___").replace(/\s+/g, " ").trim();
  const checkSource = (pool: typeof QUESTIONS_LESSON_2, pairs: readonly [string, string][]) => {
    for (const [itemId, needle] of pairs) {
      const src = pool.find((q) => q.text.includes(needle))!;
      const item = findPracticeItemById(G12_2_1_TOPIC, itemId)!;
      assert.equal(norm(item.promptEn), norm(src.text), `${itemId} prompt mismatch`);
      assert.deepEqual(item.options, src.options, `${itemId} options mismatch`);
      assert.ok(item.acceptedAnswers.includes(src.options[src.answer]!), `${itemId} answer mismatch`);
    }
  };
  checkSource(QUESTIONS_LESSON_2, [
    ["g12-2-1-q1", "saved our brother's life"], ["g12-2-1-q2", "boxes"],
    ["g12-2-1-q5", "Asghar Farhadi"], ["g12-2-1-ref-2", "sent me flowers"],
  ]);
  checkSource(QUESTIONS_COMPREHENSIVE, [
    ["g12-2-1-q3", "my sister met in the hospital"], ["g12-2-1-tr-1", "you invited arrived very late"],
  ]);
});

test("g12-2-1 triggers all 6 error codes and supports open acceptance (whom/who/that and where/in which)", () => {
  const rules = G12_2_1_TOPIC.errorTaxonomy;
  assert.equal(rules.length, 6);
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G12_2_1_TOPIC, id)!, rawInput, selectedOptionIndex, topicErrorRules: rules });

  assert.equal(ev("g12-2-1-q6", "This is the dress which I bought it in Paris last summer.", 1).errorCode, "g12-2-1-resumptive-pronoun");
  assert.equal(ev("g12-2-1-q5", "who", 1).errorCode, "g12-2-1-prep-with-who-or-that");
  assert.equal(ev("g12-2-1-q9", "My uncle, that was born in Hong Kong, lived most of his life overseas.", 1).errorCode, "g12-2-1-that-after-comma");
  assert.equal(ev("g12-2-1-q4", "who").errorCode, "g12-2-1-who-vs-whose-possession");
  assert.equal(ev("g12-2-1-q9", "This is the city where he was born in.", 3).errorCode, "g12-2-1-where-with-verb-or-prep");
  assert.equal(ev("g12-2-1-sc2-c1", "inviting").errorCode, "g12-2-1-reduced-active-passive-swap");
  assert.equal(ev("g12-2-1-sc2-c2", "talked").errorCode, "g12-2-1-reduced-active-passive-swap");

  for (const ok of ["whom", "who", "that"]) assert.equal(ev("g12-2-1-q7", ok).status, "correct");
  assert.equal(ev("g12-2-1-q7", "which").errorCode, "g12-2-1-who-vs-whose-possession");
  for (const ok of ["where", "in which"]) assert.equal(ev("g12-2-1-tr-2", ok).status, "correct");
  assert.equal(ev("g12-2-1-tr-2", "which").errorCode, "g12-2-1-where-with-verb-or-prep");
});

test("g12-2-1 full session completes with remediation, both 6-step special cases, 3-axis retrieval, and pure LTR", () => {
  const { decisionBranches = [], comparisonRows } = G12_2_1_TOPIC.remediation;
  assert.equal(decisionBranches.length, 3);
  assert.equal(comparisonRows.length, 4);
  for (const b of decisionBranches) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const r of comparisonRows) assert.equal(PERSIAN_RE.test(r.leftFormulaEn + r.rightFormulaEn), false);
  for (const sc of G12_2_1_TOPIC.specialCases ?? []) {
    for (const c of sc.comparisons) assert.equal(PERSIAN_RE.test(c.generalEn + c.specialEn), false);
  }

  let s = createPracticeSession(G12_2_1_TOPIC);
  s = answerDiagnosticItem(s, "g12-2-1-diag-1", 0);
  s = answerDiagnosticItem(s, "g12-2-1-diag-2", 1);
  s = answerDiagnosticItem(s, "g12-2-1-diag-3", 0);
  s = completeDiagnosticPhase(s);

  const firstFive = [
    { rawInput: "who", selectedOptionIndex: 2 },
    { rawInput: "which", selectedOptionIndex: 0 },
    { rawInput: "whom", selectedOptionIndex: 1 },
    { rawInput: "whose" },
    { rawInput: "whom", selectedOptionIndex: 0 },
  ];
  for (const ans of firstFive) s = advancePracticeQueue(submitPracticeAnswer(s, G12_2_1_TOPIC, ans), G12_2_1_TOPIC);

  s = submitPracticeAnswer(s, G12_2_1_TOPIC, { rawInput: "This is the dress which I bought it in Paris last summer.", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g12-2-1-resumptive-pronoun");
  s = submitPracticeAnswer(s, G12_2_1_TOPIC, { rawInput: "Raman is the boy who he plays the guitar well.", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g12-2-1-ref-1": { rawInput: "Raman is the boy who plays the guitar well.", selectedOptionIndex: 0 },
    "g12-2-1-ref-2": { rawInput: "whom", selectedOptionIndex: 1 },
    "g12-2-1-q6": { rawInput: "This is the dress which I bought in Paris last summer.", selectedOptionIndex: 0 },
    "g12-2-1-q7": { rawInput: "whom" },
    "g12-2-1-q8": { rawInput: "what" },
    "g12-2-1-q9": { rawInput: "My uncle, who was born in Hong Kong, lived most of his life overseas.", selectedOptionIndex: 0 },
    "g12-2-1-q10": { rawInput: "She has three brothers, two of whom are in the army." },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G12_2_1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G12_2_1_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G12_2_1_TOPIC)?.id, "g12-2-1-sc-prep-comma-what");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_2_1_TOPIC);
  s = submitSpecialCaseAnswer(s, G12_2_1_TOPIC, { rawInput: "What you said was true.", selectedOptionIndex: 3 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G12_2_1_TOPIC);
  for (const a of [
    { rawInput: "My uncle, that lives in Shiraz, is a doctor.", selectedOptionIndex: 0 },
    { rawInput: "which" },
    { rawInput: "which" },
    { rawInput: "What / which", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G12_2_1_TOPIC, a);

  assert.equal(getActiveSpecialCase(s, G12_2_1_TOPIC)?.id, "g12-2-1-sc-where-reduced");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G12_2_1_TOPIC);
  for (const a of [
    { rawInput: "which / invited", selectedOptionIndex: 0 },
    { rawInput: "invited" },
    { rawInput: "talking" },
    { rawInput: "which / where", selectedOptionIndex: 0 },
  ]) s = submitSpecialCaseAnswer(s, G12_2_1_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G12_2_1_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g12-2-1-ret-core": "The man whose house is very big is my uncle.",
    "g12-2-1-ret-pcw": "She has three brothers, two of whom are in the army.",
    "g12-2-1-ret-wr": "Most of the students invited to the party did not come.",
  }, G12_2_1_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 3);
  assert.ok(ret.every((r) => r.isReady));

  const files = [
    "topics/grade-12-topics.ts", "topics/g12-2-1-special-case-prep-comma-what.ts",
    "topics/g12-2-1-special-case-where-reduced-clauses.ts", "topics/g12-2-1-rules.ts",
    "topics/g12-2-1-items-core.ts", "topics/g12-2-1-items-advanced.ts",
    "topics/g12-2-1-extra-items.ts", "topics/g12-2-1.ts", "__tests__/g12-2-1.test.ts",
  ];
  for (const f of files) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), "src/lib/grammar-practice", f), "utf8").split("\n").length;
    assert.ok(lines <= 185, `${f} has ${lines} lines (> 185)`);
  }
});
