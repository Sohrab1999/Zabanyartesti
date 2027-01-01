import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { QUESTIONS_LESSON_5 } from "../../../data/grade-7/questions-lesson-5";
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

test("g7-5-2 completes 21/21 Grade 7 registration (>= 50 total topics), isolates grade-8/collocations, and aligns with L5 p.82/p.84", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 50);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-7", "g7-5-2");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 5);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 4);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-5-2");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const quizSeedTeaches = QUESTIONS_LESSON_5.find((q) => q.text.includes("Mr. Lotfi ________ us English."));
  assert.ok(quizSeedTeaches);
  assert.equal(quizSeedTeaches.options[quizSeedTeaches.answer], "teaches");

  const q3 = topic.items.find((i) => i.id === "g7-5-2-q3");
  const q8 = topic.items.find((i) => i.id === "g7-5-2-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
});

test("g7-5-2 enforces grammar-over-spelling priority, doesn't/does not equivalence, 4 error codes, safe fallback, and LTR hygiene", () => {
  const topic = getGrammarPracticeTopic("grade-7", "g7-5-2")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalFill = (id: string, rawInput: string) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput });

  assert.equal(evalFill("g7-5-2-q6", "teach").status, "grammar-error");
  assert.equal(evalFill("g7-5-2-q6", "teach").errorCode, "g7-5-2-missing-third-person-s");
  assert.equal(evalFill("g7-5-2-q6", "teachs").errorCode, "g7-5-2-missing-third-person-s");
  assert.equal(evalFill("g7-5-2-q6", "is teach").errorCode, "g7-5-2-using-to-be-with-base-verb");
  assert.equal(evalFill("g7-5-2-q4", "Do").errorCode, "g7-5-2-do-instead-of-does");
  assert.equal(evalFill("g7-5-2-q4", "Is").errorCode, "g7-5-2-using-to-be-with-base-verb");
  assert.equal(evalFill("g7-5-2-q5", "don't").errorCode, "g7-5-2-do-instead-of-does");
  assert.equal(evalFill("g7-5-2-q5", "does not").status, "correct");
  assert.equal(evalFill("g7-5-2-q5", "doesn't").status, "correct");
  assert.equal(evalFill("g7-5-2-ref-2", "watches").errorCode, "g7-5-2-double-s-after-does");
  assert.equal(evalFill("g7-5-2-sc1-c1", "teaches").errorCode, "g7-5-2-double-s-after-does");
  assert.equal(evalFill("g7-5-2-sc1-c2", "watches").errorCode, "g7-5-2-double-s-after-does");
  assert.equal(evalFill("g7-5-2-q6", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g7-5-2 topic JSON");
});

test("g7-5-2 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case, 9/9 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-7", "g7-5-2")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["teaches", 0],
    ["play", 0],
    ["teach", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "Do" });
  assert.equal(s.lastFeedback?.errorCode, "g7-5-2-do-instead-of-does");
  s = submitPracticeAnswer(s, topic, { rawInput: "Do" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-5-2-ref-1": { rawInput: "reads", selectedOptionIndex: 0 },
    "g7-5-2-ref-2": { rawInput: "watch" },
    "g7-5-2-q4": { rawInput: "Does" },
    "g7-5-2-q5": { rawInput: "does not" },
    "g7-5-2-q6": { rawInput: "teaches" },
    "g7-5-2-q7": { rawInput: "Mr. Lotfi teaches us English." },
    "g7-5-2-q8": { rawInput: "He doesn't watch TV every night.", selectedOptionIndex: 0 },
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
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "teaches / watches", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "teach / watches", selectedOptionIndex: 0 },
    { rawInput: "teach" },
    { rawInput: "watch" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-5-2-ret-aff": "My father teaches math every day.",
      "g7-5-2-ret-neg": "He doesn't watch TV at night.",
      "g7-5-2-ret-q": "Does she read a book every night?",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 9);
});

test("g7-5-2 Step 2 files obey line caps and locked topics barrel remains untouched", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/grade-7-topics.ts`, 20],
    [`${gp}topics/grade-7-topics-part2.ts`, 30],
    [`${gp}topics/g7-5-2-special-case.ts`, 130],
    [`${gp}topics/g7-5-2-rules.ts`, 155],
    [`${gp}topics/g7-5-2-items.ts`, 180],
    [`${gp}topics/g7-5-2-extra-items.ts`, 115],
    [`${gp}topics/g7-5-2.ts`, 135],
    [`${gp}__tests__/g7-5-2.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
