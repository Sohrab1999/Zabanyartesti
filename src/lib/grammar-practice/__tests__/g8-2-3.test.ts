import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-8/grammar";
import { evaluatePracticeAnswer } from "../evaluator";
import {
  getGrammarPracticeTopic,
  hasGrammarPracticeTopic,
  listRegisteredPracticeTopicKeys,
} from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation,
  advancePracticeQueue,
  advanceSpecialCaseStep,
  answerDiagnosticItem,
  checkCompletionCriteria,
  completeDiagnosticPhase,
  createPracticeSession,
  getActiveSpecialCase,
  submitPracticeAnswer,
  submitSpecialCaseAnswer,
} from "../session-engine";

test("g8-2-3 is registered (>= 61 topics), completes Lesson 2 of Grade 8, isolates g8-8-1/collocations, and separates textbook vs supplementary", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 61);
  for (const id of ["g8-0-1", "g8-1-1", "g8-2-1", "g8-2-2", "g8-2-3", "g8-3-1", "g8-3-2", "g8-4-1", "g8-5-1", "g8-6-1", "g8-7-1"]) {
    assert.equal(hasGrammarPracticeTopic("grade-8", id), true);
  }
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-8", "g8-2-3");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 2);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 3);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-2-3");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "g8-2-3-q3");
  const q8 = topic.items.find((i) => i.id === "g8-2-3-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.equal(topic.examples.filter((e) => e.origin === "textbook").length, 4);
  assert.equal(topic.examples.filter((e) => e.origin === "supplementary").length >= 2, true);
});

test("g8-2-3 enforces 3 error codes, on/in & every rules, What/What days split, safe fallback, and LTR hygiene", () => {
  const topic = getGrammarPracticeTopic("grade-8", "g8-2-3")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase!.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalFill = (id: string, rawInput: string) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput });

  assert.equal(evalFill("g8-2-3-q4", "on").errorCode, "g8-2-3-in-before-days-or-on-before-morning");
  assert.equal(evalFill("g8-2-3-q4", "on every").errorCode, "g8-2-3-on-before-every");
  assert.equal(evalFill("g8-2-3-q4", "in").status, "correct");
  assert.equal(evalFill("g8-2-3-q5", "in").errorCode, "g8-2-3-in-before-days-or-on-before-morning");
  assert.equal(evalFill("g8-2-3-q5", "on every").errorCode, "g8-2-3-on-before-every");
  assert.equal(evalFill("g8-2-3-q5", "on").status, "correct");

  assert.equal(evalFill("g8-2-3-q6", "What").errorCode, "g8-2-3-what-vs-when-mismatch");
  assert.equal(evalFill("g8-2-3-q6", "What days").status, "correct");
  assert.equal(evalFill("g8-2-3-q6", "When").status, "correct");
  assert.equal(evalFill("g8-2-3-sc1-c1", "What do").errorCode, "g8-2-3-what-vs-when-mismatch");
  assert.equal(evalFill("g8-2-3-sc1-c2", "in").errorCode, "g8-2-3-in-before-days-or-on-before-morning");
  assert.equal(evalFill("g8-2-3-sc1-c2", "On").status, "correct");
  assert.equal(evalFill("g8-2-3-q4", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase!.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g8-2-3 topic JSON");
});

test("g8-2-3 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-8", "g8-2-3")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["in", 0],
    ["On", 0],
    ["Every Sunday afternoon.", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "on" });
  assert.equal(s.lastFeedback?.errorCode, "g8-2-3-in-before-days-or-on-before-morning");
  s = submitPracticeAnswer(s, topic, { rawInput: "on" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g8-2-3-ref-1": { rawInput: "on Mondays / in the evening", selectedOptionIndex: 0 },
    "g8-2-3-ref-2": { rawInput: "in" },
    "g8-2-3-q4": { rawInput: "in" },
    "g8-2-3-q5": { rawInput: "on" },
    "g8-2-3-q6": { rawInput: "What days" },
    "g8-2-3-q7": { rawInput: "What do you do in the mornings?" },
    "g8-2-3-q8": { rawInput: "What days do you go shopping? — Every Sunday afternoon.", selectedOptionIndex: 0 },
  };
  let guard = 0;
  while (s.phase === "practice" && guard++ < 15) {
    const id = s.queue[s.currentIndex];
    const ans = answersById[id];
    assert.ok(ans, `Unexpected item id ${id}`);
    s = submitPracticeAnswer(s, topic, ans);
    assert.equal(s.lastFeedback?.status, "correct", `Expected correct on ${id}`);
    s = advancePracticeQueue(s, topic);
  }

  assert.equal(s.phase, "special-case");
  assert.ok(getActiveSpecialCase(s, topic));
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, topic);
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "On every Sunday afternoon.", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "Every Sunday afternoon.", selectedOptionIndex: 0 },
    { rawInput: "What days" },
    { rawInput: "On" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g8-2-3-ret-question": "What days do you study English?",
      "g8-2-3-ret-answer": "On Sundays and Tuesdays in the afternoon.",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("g8-2-3 Step 2 files obey line caps and root registry stays within 50 lines", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}registry.ts`, 50],
    [`${gp}topics/grade-8-topics.ts`, 25],
    [`${gp}topics/g8-2-3-special-case.ts`, 135],
    [`${gp}topics/g8-2-3-rules.ts`, 155],
    [`${gp}topics/g8-2-3-items.ts`, 180],
    [`${gp}topics/g8-2-3-extra-items.ts`, 115],
    [`${gp}topics/g8-2-3.ts`, 135],
    [`${gp}__tests__/g8-2-3.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
