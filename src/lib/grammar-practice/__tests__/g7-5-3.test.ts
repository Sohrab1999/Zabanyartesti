import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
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

test("g7-5-3 is registered (>= 45 topics), isolates g7-5-2/g7-7-1/other books, and aligns with Lesson 5 p.81-83", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 45);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-3"), true);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-7", "g7-5-3");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 5);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 4);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-5-3");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "g7-5-3-q3");
  const q8 = topic.items.find((i) => i.id === "g7-5-3-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);

  const allText = [
    ...topic.items.map((i) => `${i.promptEn} ${i.fullSentenceEn}`),
    ...topic.reinforcementItems.map((i) => `${i.promptEn} ${i.fullSentenceEn}`),
    ...topic.transferItems.map((i) => `${i.promptEn} ${i.fullSentenceEn}`),
  ].join(" ");
  assert.doesNotMatch(allText, /\b(?:writing|making|coming|having|running|sitting|swimming|stopping)\b/i);
});

test("g7-5-3 enforces grammar-over-spelling priority, all 4 error codes, safe ambiguous fallback, and LTR/no-backtick hygiene", () => {
  const topic = getGrammarPracticeTopic("grade-7", "g7-5-3")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase.consolidationItems].find(
      (x) => x.id === id,
    )!;

  const evalFill = (id: string, rawInput: string) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput });

  assert.equal(evalFill("g7-5-3-q5", "wearing").status, "grammar-error");
  assert.equal(evalFill("g7-5-3-q5", "wearing").errorCode, "g7-5-3-missing-to-be");
  assert.equal(evalFill("g7-5-3-q5", "is wear").status, "grammar-error");
  assert.equal(evalFill("g7-5-3-q5", "is wear").errorCode, "g7-5-3-missing-ing");
  assert.equal(evalFill("g7-5-3-q6", "reds").errorCode, "g7-5-3-pluralizing-adjective");
  assert.equal(evalFill("g7-5-3-q6", "shirt red").errorCode, "g7-5-3-adjective-after-noun");
  assert.equal(evalFill("g7-5-3-ref-2", "browns").errorCode, "g7-5-3-pluralizing-adjective");
  assert.equal(evalFill("g7-5-3-sc1-c1", "youngs").errorCode, "g7-5-3-pluralizing-adjective");
  assert.equal(evalFill("g7-5-3-sc1-c2", "a young").errorCode, "g7-5-3-adjective-after-noun");
  assert.equal(evalFill("g7-5-3-q5", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g7-5-3 topic JSON");
});

test("g7-5-3 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case with step 5, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-7", "g7-5-3")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [["am wearing", 0], ["are playing", 1], ["blue", 0]] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "wearing", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g7-5-3-missing-to-be");
  s = submitPracticeAnswer(s, topic, { rawInput: "are wearing", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-5-3-ref-1": { rawInput: "am reading", selectedOptionIndex: 0 },
    "g7-5-3-ref-2": { rawInput: "brown" },
    "g7-5-3-q4": { rawInput: "is wearing", selectedOptionIndex: 0 },
    "g7-5-3-q5": { rawInput: "is wearing" },
    "g7-5-3-q6": { rawInput: "red" },
    "g7-5-3-q7": { rawInput: "She is wearing a brown scarf now." },
    "g7-5-3-q8": { rawInput: "He is reading a yellow book now.", selectedOptionIndex: 0 },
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
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "He is a tall.", selectedOptionIndex: 0 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "He is tall.", selectedOptionIndex: 1 },
    { rawInput: "young" },
    { rawInput: "young" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-5-3-ret-wearing": "He is wearing a green shirt now.",
      "g7-5-3-ret-appearance": "She is young.",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("g7-5-3 Step 2 files obey line caps and locked topics barrel remains untouched", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/grade-7-topics.ts`, 20],
    [`${gp}topics/grade-7-topics-part2.ts`, 35],
    [`${gp}topics/g7-5-3-special-case.ts`, 130],
    [`${gp}topics/g7-5-3-rules.ts`, 155],
    [`${gp}topics/g7-5-3-items.ts`, 180],
    [`${gp}topics/g7-5-3-extra-items.ts`, 110],
    [`${gp}topics/g7-5-3.ts`, 135],
    [`${gp}__tests__/g7-5-3.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
