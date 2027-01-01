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

test("g7-6-1 is registered (>= 46 topics), isolates g7-5-2/g7-7-1/other books, and aligns with Lesson 6 p.89", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 46);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-6-1"), true);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-7", "g7-6-1");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 6);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 4);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-6-1");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "g7-6-1-q3");
  const q8 = topic.items.find((i) => i.id === "g7-6-1-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8.promptEn.includes("working") && q8.cueHighlight.includes("/w/"));
});

test("g7-6-1 enforces grammar-over-spelling priority, all 4 error codes, safe ambiguous fallback, and LTR/no-backtick hygiene", () => {
  const topic = getGrammarPracticeTopic("grade-7", "g7-6-1")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalFill = (id: string, rawInput: string) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput });

  assert.equal(evalFill("g7-6-1-q5", "Where is Ali in the kitchen?").status, "grammar-error");
  assert.equal(evalFill("g7-6-1-q5", "Where is Ali in the kitchen?").errorCode, "g7-6-1-keeping-place-in-question");
  assert.equal(evalFill("g7-6-1-q5", "Where Ali is?").errorCode, "g7-6-1-wrong-word-order");
  assert.equal(evalFill("g7-6-1-q6", "Where they live?").errorCode, "g7-6-1-missing-do-does");
  assert.equal(evalFill("g7-6-1-q6", "Where do they live in Tehran?").errorCode, "g7-6-1-keeping-place-in-question");
  assert.equal(evalFill("g7-6-1-ref-2", "Where is Samira in Karaj?").errorCode, "g7-6-1-keeping-place-in-question");
  assert.equal(evalFill("g7-6-1-sc1-c1", "Where Mina lives?").errorCode, "g7-6-1-missing-do-does");
  assert.equal(evalFill("g7-6-1-sc1-c2", "Where the books are?").errorCode, "g7-6-1-wrong-word-order");
  assert.equal(evalFill("g7-6-1-q5", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g7-6-1 topic JSON");
});

test("g7-6-1 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case with step 5, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-7", "g7-6-1")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [["Where", 0], ["What", 0], ["are", 0]] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "Where is Samira in Karaj?", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g7-6-1-keeping-place-in-question");
  s = submitPracticeAnswer(s, topic, { rawInput: "Where Samira is in Karaj?", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-6-1-ref-1": { rawInput: "Where do they live?" },
    "g7-6-1-ref-2": { rawInput: "Where is Samira?" },
    "g7-6-1-q4": { rawInput: "Where is Samira?", selectedOptionIndex: 0 },
    "g7-6-1-q5": { rawInput: "Where is Ali?" },
    "g7-6-1-q6": { rawInput: "Where do they live?" },
    "g7-6-1-q7": { rawInput: "What are they doing?" },
    "g7-6-1-q8": { rawInput: "صدای /w/ با لب‌های گرد (نه /v/) — What is he doing?", selectedOptionIndex: 0 },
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
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "Where is Reza? / Where they live?", selectedOptionIndex: 2 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "Where is Reza? / Where do they live?", selectedOptionIndex: 0 },
    { rawInput: "Where does Mina live?" },
    { rawInput: "Where are the books?" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-6-1-ret-where": "Where is Ali?",
      "g7-6-1-ret-what-doing": "What is she doing?",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("g7-6-1 Step 2 files obey line caps and locked topics barrel remains untouched", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/grade-7-topics.ts`, 20],
    [`${gp}topics/grade-7-topics-part2.ts`, 35],
    [`${gp}topics/g7-6-1-special-case.ts`, 135],
    [`${gp}topics/g7-6-1-rules.ts`, 155],
    [`${gp}topics/g7-6-1-items.ts`, 180],
    [`${gp}topics/g7-6-1-extra-items.ts`, 115],
    [`${gp}topics/g7-6-1.ts`, 135],
    [`${gp}__tests__/g7-6-1.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
