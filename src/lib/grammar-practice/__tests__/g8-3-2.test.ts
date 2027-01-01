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

test("g8-3-2 is registered (>= 61 topics), completes Lesson 3 of Grade 8, isolates g8-8-1/collocations, and separates textbook vs supplementary", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 61);
  for (const id of ["g8-0-1", "g8-1-1", "g8-2-1", "g8-2-2", "g8-2-3", "g8-3-1", "g8-3-2", "g8-4-1", "g8-5-1", "g8-6-1", "g8-7-1"]) {
    assert.equal(hasGrammarPracticeTopic("grade-8", id), true);
  }
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-8", "g8-3-2");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 3);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 4);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-3-2");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "g8-3-2-q3");
  const q8 = topic.items.find((i) => i.id === "g8-3-2-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.equal(topic.examples.filter((e) => e.origin === "textbook").length, 5);
  assert.equal(topic.examples.filter((e) => e.origin === "supplementary").length >= 2, true);
});

test("g8-3-2 enforces 4 error codes, can vs good at conversion, spelling, safe fallback, and LTR hygiene", () => {
  const topic = getGrammarPracticeTopic("grade-8", "g8-3-2")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase!.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalFill = (id: string, rawInput: string) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput });

  assert.equal(evalFill("g8-3-2-q4", "can takes").errorCode, "g8-3-2-ing-or-to-or-s-after-can");
  assert.equal(evalFill("g8-3-2-q4", "can to take").errorCode, "g8-3-2-ing-or-to-or-s-after-can");
  assert.equal(evalFill("g8-3-2-q4", "can take").status, "correct");
  assert.equal(evalFill("g8-3-2-q5", "good at").errorCode, "g8-3-2-missing-be-before-good-at");
  assert.equal(evalFill("g8-3-2-q5", "is good in").errorCode, "g8-3-2-wrong-preposition-after-good");
  assert.equal(evalFill("g8-3-2-q5", "is good at").status, "correct");
  assert.equal(evalFill("g8-3-2-q6", "in swimming").errorCode, "g8-3-2-wrong-preposition-after-good");
  assert.equal(evalFill("g8-3-2-q6", "at swim").errorCode, "g8-3-2-base-verb-after-good-at");
  assert.equal(evalFill("g8-3-2-q6", "at swimming").status, "correct");
  assert.equal(evalFill("g8-3-2-sc1-c1", "playing").errorCode, "g8-3-2-ing-or-to-or-s-after-can");
  assert.equal(evalFill("g8-3-2-sc1-c1", "play").status, "correct");
  assert.equal(evalFill("g8-3-2-sc1-c2", "in playing").errorCode, "g8-3-2-wrong-preposition-after-good");
  assert.equal(evalFill("g8-3-2-sc1-c2", "at play").errorCode, "g8-3-2-base-verb-after-good-at");
  assert.equal(evalFill("g8-3-2-sc1-c2", "at playing").status, "correct");
  assert.equal(evalFill("g8-3-2-q4", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase!.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g8-3-2 topic JSON");
});

test("g8-3-2 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-8", "g8-3-2")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["drawing", 0],
    ["play", 0],
    ["taking", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "can takes" });
  assert.equal(s.lastFeedback?.errorCode, "g8-3-2-ing-or-to-or-s-after-can");
  s = submitPracticeAnswer(s, topic, { rawInput: "can takes" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g8-3-2-ref-1": { rawInput: "I am good at drawing.", selectedOptionIndex: 0 },
    "g8-3-2-ref-2": { rawInput: "can" },
    "g8-3-2-q4": { rawInput: "can take" },
    "g8-3-2-q5": { rawInput: "is good at" },
    "g8-3-2-q6": { rawInput: "at swimming" },
    "g8-3-2-q7": { rawInput: "They are good at playing basketball." },
    "g8-3-2-q8": { rawInput: "He is good at taking photos.", selectedOptionIndex: 0 },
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
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "He can taking photos.", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "He can take photos.", selectedOptionIndex: 0 },
    { rawInput: "play" },
    { rawInput: "at playing" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g8-3-2-ret-can": "I can swim fast.",
      "g8-3-2-ret-good-at": "I am good at swimming.",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("g8-3-2 Step 2 files obey line caps and root registry stays within 50 lines", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}registry.ts`, 50],
    [`${gp}topics/grade-8-topics.ts`, 25],
    [`${gp}topics/g8-3-2-special-case.ts`, 135],
    [`${gp}topics/g8-3-2-rules.ts`, 155],
    [`${gp}topics/g8-3-2-items.ts`, 180],
    [`${gp}topics/g8-3-2-extra-items.ts`, 115],
    [`${gp}topics/g8-3-2.ts`, 135],
    [`${gp}__tests__/g8-3-2.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
