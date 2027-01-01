import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { QUESTIONS_LESSON_5 } from "../../../data/grade-7/questions-lesson-5";
import { TEXTBOOK_G7_5_1_PAIR_ITEMS } from "../always-plural-pair-items";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G7_5_1_TOPIC } from "../topics/g7-5-1";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves grade-7:g7-5-1 (44+ topics, 15/21 Grade 7) and isolates g7-5-2 / grade-8 / collocations", () => {
  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 44, `Expected >= 44 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-5-1"));
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-1"), true);
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-5-1"), G7_5_1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
});

test("g7-5-1 aligns with all 7 page-82 items, Lesson 5 source tests, reasoning boxes, LTR purity, and zero backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-5-1");
  assert.ok(sourceLesson, "Expected g7-5-1 in src/data/grade-7/grammar.ts");
  const mainBlob = G7_5_1_TOPIC.items.map((it) => `${it.promptEn} ${it.fullSentenceEn ?? ""} ${(it.options ?? []).join(" ")}`).join(" ").toLowerCase();
  const exampleBlob = G7_5_1_TOPIC.examples.filter((e) => e.origin === "textbook").map((e) => e.en).join(" ").toLowerCase();
  for (const item of TEXTBOOK_G7_5_1_PAIR_ITEMS) {
    assert.ok(mainBlob.includes(item.en), `Main practice items must cover ${item.en}`);
    assert.ok(exampleBlob.includes(item.en), `Textbook examples must cover ${item.en}`);
  }

  assert.ok(QUESTIONS_LESSON_5.some((q) => q.text.includes("My ________ are new.") && q.options[0] === "shoes"));
  assert.ok(QUESTIONS_LESSON_5.some((q) => q.text.includes("Wear your ________.") && q.options[0] === "gloves"));
  assert.equal(G7_5_1_TOPIC.items[0]?.acceptedAnswers[0], "shoes");
  assert.equal(G7_5_1_TOPIC.items[1]?.acceptedAnswers[0], "gloves");

  const q3 = G7_5_1_TOPIC.items.find((i) => i.id === "g7-5-1-q3");
  const q8 = G7_5_1_TOPIC.items.find((i) => i.id === "g7-5-1-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);

  for (const b of G7_5_1_TOPIC.remediation.decisionBranches ?? []) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const r of G7_5_1_TOPIC.remediation.comparisonRows) assert.equal(PERSIAN_RE.test(r.leftFormulaEn + r.rightFormulaEn), false);
  assert.ok(G7_5_1_TOPIC.specialCase);
  for (const c of G7_5_1_TOPIC.specialCase.comparisons) assert.equal(PERSIAN_RE.test(c.generalEn + c.specialEn), false);

  assert.equal(JSON.stringify(G7_5_1_TOPIC).includes("`"), false, "g7-5-1 topic content must contain zero raw backticks");
  assert.ok(G7_5_1_TOPIC.specialCase.titleFa.includes("نکتهٔ تکمیلی"));
});

test("g7-5-1 evaluator enforces grammar-over-spelling priority on glasse/glass/trouser/is, covers all 3 error codes, and keeps fallback safe", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) => {
    const item = findPracticeItemById(G7_5_1_TOPIC, id);
    assert.ok(item, `Missing item ${id}`);
    return evaluatePracticeAnswer({ item, topicErrorRules: G7_5_1_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });
  };

  for (const [id, wrong, code] of [
    ["g7-5-1-sc1-c1", "glasse", "g7-5-1-dropped-s"],
    ["g7-5-1-sc1-c1", "glass", "g7-5-1-dropped-s"],
    ["g7-5-1-sc1-c1", "a glasses", "g7-5-1-a-before-pair-item"],
    ["g7-5-1-ref-2", "trouser", "g7-5-1-dropped-s"],
    ["g7-5-1-ref-2", "a trousers", "g7-5-1-a-before-pair-item"],
    ["g7-5-1-q5", "This", "g7-5-1-singular-verb-with-pair-item"],
    ["g7-5-1-q6", "is", "g7-5-1-singular-verb-with-pair-item"],
    ["g7-5-1-sc1-c2", "is", "g7-5-1-singular-verb-with-pair-item"],
  ] as const) {
    const res = ev(id, wrong);
    assert.equal(res.status, "grammar-error", `${id} "${wrong}" must be grammar-error, not spelling-mistake`);
    assert.equal(res.errorCode, code);
  }

  assert.equal(ev("g7-5-1-q7", "These socks are white.").status, "correct");
  assert.equal(ev("g7-5-1-q7", "These socks are white").status, "correct");
  assert.equal(ev("g7-5-1-q8", "He is wearing a blue glasses.", 2).status, "correct");
  assert.equal(ev("g7-5-1-ref-2", "banana").status, "ambiguous");
});

test("full g7-5-1 session covers diagnostic, 7-item remediation, 6-step special case, 2-part retrieval (6/6), and strict line caps", () => {
  let s = createPracticeSession(G7_5_1_TOPIC);
  for (const d of G7_5_1_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);
  for (const [raw, idx] of [["shoes", 0], ["gloves", 0]] as const) {
    s = submitPracticeAnswer(s, G7_5_1_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_5_1_TOPIC);
  }

  // Trigger 7-item remediation on q3 with 2 consecutive singular-verb errors
  s = submitPracticeAnswer(s, G7_5_1_TOPIC, { rawInput: "is", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-5-1-singular-verb-with-pair-item");
  s = submitPracticeAnswer(s, G7_5_1_TOPIC, { rawInput: "am", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-5-1-ref-1": { rawInput: "are", selectedOptionIndex: 0 },
    "g7-5-1-ref-2": { rawInput: "trousers" },
    "g7-5-1-q3": { rawInput: "are", selectedOptionIndex: 1 },
    "g7-5-1-q4": { rawInput: "These trousers are blue.", selectedOptionIndex: 0 },
    "g7-5-1-q5": { rawInput: "These" },
    "g7-5-1-q6": { rawInput: "are" },
    "g7-5-1-q7": { rawInput: "These socks are white." },
    "g7-5-1-q8": { rawInput: "He is wearing a blue glasses.", selectedOptionIndex: 2 },
  };
  let guard = 0;
  while (s.phase === "practice" && guard++ < 15) {
    const id = s.queue[s.currentIndex];
    const ans = answersById[id];
    assert.ok(ans, `Unexpected item id ${id}`);
    s = submitPracticeAnswer(s, G7_5_1_TOPIC, ans);
    assert.equal(s.lastFeedback?.status, "correct", `Expected correct on ${id}`);
    s = advancePracticeQueue(s, G7_5_1_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.ok(getActiveSpecialCase(s, G7_5_1_TOPIC));
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_5_1_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_5_1_TOPIC, { rawInput: "He has a trousers.", selectedOptionIndex: 0 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_5_1_TOPIC);
  for (const ans of [
    { rawInput: "He has a pair of trousers.", selectedOptionIndex: 1 },
    { rawInput: "glasses" },
    { rawInput: "are" },
  ]) {
    s = submitSpecialCaseAnswer(s, G7_5_1_TOPIC, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, G7_5_1_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-5-1-ret-gloves": "My gloves are brown.",
      "g7-5-1-ret-sandals": "Those blue sandals are nice.",
    },
    G7_5_1_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.equal(ret.reduce((acc, r) => acc + r.checks.filter((c) => c.passed).length, 0), 6);

  const gp = "src/lib/grammar-practice/";
  for (const [rel, cap] of [
    [`${gp}topics/g7-5-1-special-case.ts`, 125],
    [`${gp}topics/g7-5-1-rules.ts`, 145],
    [`${gp}topics/g7-5-1-items.ts`, 175],
    [`${gp}topics/g7-5-1-extra-items.ts`, 105],
    [`${gp}topics/g7-5-1.ts`, 125],
    [`${gp}topics/grade-7-topics-part2.ts`, 35],
    [`${gp}__tests__/g7-5-1.test.ts`, 185],
  ] as const) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(src, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
