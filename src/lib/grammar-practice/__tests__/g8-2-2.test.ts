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

test("g8-2-2 is registered (>= 61 topics), extends Grade 8, isolates g8-8-1/collocations, and separates textbook vs supplementary", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 61);
  for (const id of ["g8-0-1", "g8-1-1", "g8-2-1", "g8-2-2", "g8-2-3", "g8-3-1", "g8-3-2", "g8-4-1", "g8-5-1", "g8-6-1", "g8-7-1"]) {
    assert.equal(hasGrammarPracticeTopic("grade-8", id), true);
  }
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-8", "g8-2-2");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 2);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 4);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-2-2");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "g8-2-2-q3");
  const q8 = topic.items.find((i) => i.id === "g8-2-2-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.equal(topic.examples.filter((e) => e.origin === "textbook").length, 5);
  assert.equal(topic.examples.filter((e) => e.origin === "supplementary").length >= 2, true);
});

test("g8-2-2 enforces 4 error codes, Your+singular trap, base verb rule, safe fallback, and LTR hygiene", () => {
  const topic = getGrammarPracticeTopic("grade-8", "g8-2-2")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase!.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalFill = (id: string, rawInput: string) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput });

  assert.equal(evalFill("g8-2-2-q4", "doesn't works").errorCode, "g8-2-2-keeping-s-with-does");
  assert.equal(evalFill("g8-2-2-q4", "don't work").errorCode, "g8-2-2-do-with-singular-noun");
  assert.equal(evalFill("g8-2-2-q4", "isn't work").errorCode, "g8-2-2-using-is-are-instead-of-do-does");
  assert.equal(evalFill("g8-2-2-q4", "not work").errorCode, "g8-2-2-not-without-auxiliary");
  assert.equal(evalFill("g8-2-2-q4", "does not work").status, "correct");
  assert.equal(evalFill("g8-2-2-q4", "doesn't work").status, "correct");

  assert.equal(evalFill("g8-2-2-q6", "drinks").errorCode, "g8-2-2-keeping-s-with-does");
  assert.equal(evalFill("g8-2-2-q6", "drink").status, "correct");
  assert.equal(evalFill("g8-2-2-sc1-c1", "don't live").status, "correct");
  assert.equal(evalFill("g8-2-2-sc1-c2", "doesn't lives").errorCode, "g8-2-2-keeping-s-with-does");
  assert.equal(evalFill("g8-2-2-sc1-c2", "don't live").errorCode, "g8-2-2-do-with-singular-noun");
  assert.equal(evalFill("g8-2-2-sc1-c2", "doesn't live").status, "correct");
  assert.equal(evalFill("g8-2-2-q4", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase!.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g8-2-2 topic JSON");
});

test("g8-2-2 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-8", "g8-2-2")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["Does", 0],
    ["Do", 0],
    ["doesn't", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "doesn't works" });
  assert.equal(s.lastFeedback?.errorCode, "g8-2-2-keeping-s-with-does");
  s = submitPracticeAnswer(s, topic, { rawInput: "doesn't works" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g8-2-2-ref-1": { rawInput: "Does", selectedOptionIndex: 0 },
    "g8-2-2-ref-2": { rawInput: "doesn't bark" },
    "g8-2-2-q4": { rawInput: "doesn't work" },
    "g8-2-2-q5": { rawInput: "don't play" },
    "g8-2-2-q6": { rawInput: "drink" },
    "g8-2-2-q7": { rawInput: "Do workers clean here every Monday?" },
    "g8-2-2-q8": { rawInput: "Your dog doesn't bark loudly.", selectedOptionIndex: 0 },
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
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "Do / play", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "Does / play", selectedOptionIndex: 0 },
    { rawInput: "don't live" },
    { rawInput: "doesn't live" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g8-2-2-ret-sister": "My sister doesn't drink tea.",
      "g8-2-2-ret-students": "Do the students clean the class?",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("g8-2-2 Step 2 files obey line caps and root registry stays within 50 lines", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}registry.ts`, 50],
    [`${gp}topics/grade-8-topics.ts`, 25],
    [`${gp}topics/g8-2-2-special-case.ts`, 135],
    [`${gp}topics/g8-2-2-rules.ts`, 155],
    [`${gp}topics/g8-2-2-items.ts`, 180],
    [`${gp}topics/g8-2-2-extra-items.ts`, 115],
    [`${gp}topics/g8-2-2.ts`, 135],
    [`${gp}__tests__/g8-2-2.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
