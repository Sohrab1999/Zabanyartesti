import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { synthesizeGrammarLessonsForBook } from "../../grammar-verbs-synthesizer";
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

test("colloc-g-1 is registered (88 keys) and isolates colloc-g-4", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 88);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-1"), true);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("collocations", "colloc-g-1");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 1);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 3);
  assert.equal(topic.completionRule.minCorrect, 5);

  const lesson = synthesizeGrammarLessonsForBook("collocations").find((l) => l.id === "colloc-g-1");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "colloc-g-1-q3");
  const q8 = topic.items.find((i) => i.id === "colloc-g-1-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.equal(topic.examples.filter((e) => e.origin === "textbook").length, 2);
  assert.equal(topic.examples.filter((e) => e.origin === "supplementary").length >= 4, true);
});

test("colloc-g-1 enforces 3 error codes, dialect variants, pure LTR fields, and zero raw backticks", () => {
  const topic = getGrammarPracticeTopic("collocations", "colloc-g-1")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase!.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalInput = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput, selectedOptionIndex });

  assert.equal(evalInput("colloc-g-1-q1", "did", 1).errorCode, "colloc-g-1-literal-persian-verb");
  assert.equal(evalInput("colloc-g-1-q1", "make", 2).errorCode, "colloc-g-1-tense-form-ignored");
  assert.equal(evalInput("colloc-g-1-q2", "make", 1).errorCode, "colloc-g-1-literal-persian-verb");
  assert.equal(evalInput("colloc-g-1-q3", "do progress / make homework", 1).errorCode, "colloc-g-1-make-do-confusion");
  assert.equal(evalInput("colloc-g-1-q4", "take").status, "correct");
  assert.equal(evalInput("colloc-g-1-q6", "have").status, "correct");
  assert.equal(evalInput("colloc-g-1-q7", "made, took").status, "correct");
  assert.equal(evalInput("colloc-g-1-q7", "made, had").status, "correct");
  assert.equal(evalInput("colloc-g-1-sc1-c1", "have").status, "correct");
  assert.equal(evalInput("colloc-g-1-sc1-c1", "take").status, "correct");
  assert.equal(evalInput("colloc-g-1-q4", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase!.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, "Persian char leaked into LTR field: " + s);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in colloc-g-1 topic JSON");
});

test("colloc-g-1 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("collocations", "colloc-g-1")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["made", 0],
    ["do", 0],
    ["make progress / do homework", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "get" });
  assert.equal(s.lastFeedback?.errorCode, "colloc-g-1-literal-persian-verb");
  s = submitPracticeAnswer(s, topic, { rawInput: "get" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "colloc-g-1-ref-1": { rawInput: "take", selectedOptionIndex: 0 },
    "colloc-g-1-ref-2": { rawInput: "have" },
    "colloc-g-1-q4": { rawInput: "take" },
    "colloc-g-1-q5": { rawInput: "Let's have a chat about your plans." },
    "colloc-g-1-q6": { rawInput: "have" },
    "colloc-g-1-q7": { rawInput: "made, took" },
    "colloc-g-1-q8": {
      rawInput: "We made a decision, did our homework, took a break, and had a chat.",
      selectedOptionIndex: 0,
    },
  };
  let guard = 0;
  while (s.phase === "practice" && guard++ < 15) {
    const id = s.queue[s.currentIndex];
    const ans = answersById[id];
    assert.ok(ans, "Unexpected item id " + id);
    s = submitPracticeAnswer(s, topic, ans);
    assert.equal(s.lastFeedback?.status, "correct", "Expected correct on " + id);
    s = advancePracticeQueue(s, topic);
  }

  assert.equal(s.phase, "special-case");
  assert.ok(getActiveSpecialCase(s, topic));
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, topic);
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "She made a good decision.", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "She did a good decision.", selectedOptionIndex: 0 },
    { rawInput: "have" },
    { rawInput: "made" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "colloc-g-1-ret-md": "She made significant progress. Could you do me a favor?",
      "colloc-g-1-ret-th": "We should take a short break and have a chat.",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("colloc-g-1 topic files obey line caps and pure TS isolation", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [gp + "registry.ts", 50],
    [gp + "retrieval-dispatch.ts", 45],
    [gp + "topics/supplementary-topics.ts", 25],
    [gp + "topics/colloc-g-1-special-case.ts", 135],
    [gp + "topics/colloc-g-1-rules.ts", 155],
    [gp + "topics/colloc-g-1-items.ts", 180],
    [gp + "topics/colloc-g-1-extra-items.ts", 115],
    [gp + "topics/colloc-g-1.ts", 135],
    [gp + "__tests__/colloc-g-1.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must remain pure TS");
  }
});
