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

test("g7-8-1 is registered (>= 49 topics), isolates g7-5-2/grade-8/collocations, and enforces How about some + noun boundary", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 49);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-8-1"), true);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-7", "g7-8-1");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 8);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 3);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-8-1");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "g7-8-1-q3");
  const q8 = topic.items.find((i) => i.id === "g7-8-1-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);

  const allItemText = JSON.stringify([...topic.items, ...topic.reinforcementItems, ...topic.transferItems]);
  assert.doesNotMatch(allItemText, /How about drinking|How about eating/i, "Grade 7 must not teach How about + V-ing");
});

test("g7-8-1 enforces grammar-over-spelling priority, I'd like/I would like equivalence, all 3 error codes, safe fallback, and LTR hygiene", () => {
  const topic = getGrammarPracticeTopic("grade-7", "g7-8-1")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalFill = (id: string, rawInput: string) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput });

  assert.equal(evalFill("g7-8-1-q5", "Let's").status, "grammar-error");
  assert.equal(evalFill("g7-8-1-q5", "Let's").errorCode, "g7-8-1-how-about-vs-lets-structure");
  assert.equal(evalFill("g7-8-1-q6", "I had like").errorCode, "g7-8-1-id-like-expansion-error");
  assert.equal(evalFill("g7-8-1-q6", "I'd").errorCode, "g7-8-1-id-like-expansion-error");
  assert.equal(evalFill("g7-8-1-q6", "I would like").status, "correct");
  assert.equal(evalFill("g7-8-1-q6", "I'd like").status, "correct");

  assert.equal(evalFill("g7-8-1-ref-2", "to take").status, "grammar-error");
  assert.equal(evalFill("g7-8-1-ref-2", "to take").errorCode, "g7-8-1-to-after-lets");
  assert.equal(evalFill("g7-8-1-ref-2", "taking").errorCode, "g7-8-1-to-after-lets");
  assert.equal(evalFill("g7-8-1-sc1-c1", "How about").errorCode, "g7-8-1-how-about-vs-lets-structure");
  assert.equal(evalFill("g7-8-1-sc1-c2", "I had like").errorCode, "g7-8-1-id-like-expansion-error");
  assert.equal(evalFill("g7-8-1-q6", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g7-8-1 topic JSON");
});

test("g7-8-1 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case with step 5, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-7", "g7-8-1")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["Let's have something to drink.", 0],
    ["Rice and kebab.", 0],
    ["have", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "How about", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g7-8-1-how-about-vs-lets-structure");
  s = submitPracticeAnswer(s, topic, { rawInput: "How about some", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-8-1-ref-1": { rawInput: "How about some cake?", selectedOptionIndex: 0 },
    "g7-8-1-ref-2": { rawInput: "take" },
    "g7-8-1-q4": { rawInput: "Let's", selectedOptionIndex: 0 },
    "g7-8-1-q5": { rawInput: "How about" },
    "g7-8-1-q6": { rawInput: "I would like" },
    "g7-8-1-q7": { rawInput: "How about some cake and milk?" },
    "g7-8-1-q8": { rawInput: "I'm hungry. -> How about some cake and milk? -> Sounds good, but I'd like some tea with my cake.", selectedOptionIndex: 0 },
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
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "Let's / How about", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "How about / Let's", selectedOptionIndex: 0 },
    { rawInput: "Let's" },
    { rawInput: "I'd like" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-8-1-ret-suggestion": "How about some orange juice?",
      "g7-8-1-ret-preference": "I'd like some tea, please.",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("g7-8-1 Step 2 files obey line caps and locked topics barrel remains untouched", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/grade-7-topics.ts`, 20],
    [`${gp}topics/grade-7-topics-part2.ts`, 35],
    [`${gp}topics/g7-8-1-special-case.ts`, 135],
    [`${gp}topics/g7-8-1-rules.ts`, 145],
    [`${gp}topics/g7-8-1-items.ts`, 180],
    [`${gp}topics/g7-8-1-extra-items.ts`, 115],
    [`${gp}topics/g7-8-1.ts`, 135],
    [`${gp}__tests__/g7-8-1.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
