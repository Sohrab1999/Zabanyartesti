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
import { STORY_BOOK_IDS } from "../topics/supplementary-topics";

test("story-g-2 is registered across all 4 hill-* story books (>= 81 keys) and isolates colloc-g-1", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 81);
  for (const bookId of STORY_BOOK_IDS) {
    assert.equal(hasGrammarPracticeTopic(bookId, "story-g-1"), true);
    assert.equal(hasGrammarPracticeTopic(bookId, "story-g-2"), true);
    assert.equal(hasGrammarPracticeTopic(bookId, "story-g-3"), true);
    assert.equal(getGrammarPracticeTopic(bookId, "story-g-2")?.bookId, bookId);
  }
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("hill-intro", "story-g-2");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 2);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 4);
  assert.equal(topic.completionRule.minCorrect, 5);

  const lesson = synthesizeGrammarLessonsForBook("hill-intro").find((l) => l.id === "story-g-2");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "story-g-2-q3");
  const q8 = topic.items.find((i) => i.id === "story-g-2-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.equal(topic.examples.filter((e) => e.origin === "textbook").length, 2);
  assert.equal(topic.examples.filter((e) => e.origin === "supplementary").length >= 4, true);
});

test("story-g-2 enforces 4 error codes, optional that, pure LTR fields, and zero raw backticks", () => {
  const topic = getGrammarPracticeTopic("hill-elem", "story-g-2")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase!.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalInput = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput, selectedOptionIndex });

  assert.equal(evalInput("story-g-2-q1", "He said that he is looking for his hat.", 1).errorCode, "story-g-2-no-backshift");
  assert.equal(evalInput("story-g-2-q1", "He said that I was looking for my hat.", 2).errorCode, "story-g-2-pronoun-not-shifted");
  assert.equal(evalInput("story-g-2-q1", "He says that he was looking for his hat.", 3).errorCode, "story-g-2-present-reporting-wrong-backshift");
  assert.equal(evalInput("story-g-2-q2", "She asked him where did he buy the ticket?", 1).errorCode, "story-g-2-question-word-order-kept");
  assert.equal(evalInput("story-g-2-q4", "will").errorCode, "story-g-2-no-backshift");
  assert.equal(evalInput("story-g-2-q4", "would").status, "correct");
  assert.equal(evalInput("story-g-2-q7", "He said he was looking for his hat.").status, "correct");
  assert.equal(evalInput("story-g-2-q7", "He said that he was looking for his hat.").status, "correct");
  assert.equal(evalInput("story-g-2-q4", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase!.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, "Persian char leaked into LTR field: " + s);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in story-g-2 topic JSON");
});

test("story-g-2 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("hill-inter", "story-g-2")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["He said that he was looking for his hat.", 0],
    ["She asked him where he had bought the ticket.", 0],
    ["lived", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "will" });
  assert.equal(s.lastFeedback?.errorCode, "story-g-2-no-backshift");
  s = submitPracticeAnswer(s, topic, { rawInput: "will" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "story-g-2-ref-1": { rawInput: "would", selectedOptionIndex: 0 },
    "story-g-2-ref-2": { rawInput: "He asked if I was tired.", selectedOptionIndex: 0 },
    "story-g-2-q4": { rawInput: "would" },
    "story-g-2-q5": { rawInput: "He asked if she was ready." },
    "story-g-2-q6": { rawInput: "could" },
    "story-g-2-q7": { rawInput: "He said he was looking for his hat." },
    "story-g-2-q8": {
      rawInput: "Tom said he could open it, and Anna asked where he had found it.",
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
  s = submitSpecialCaseAnswer(s, topic, {
    rawInput: "He says that he was looking for his hat.",
    selectedOptionIndex: 1,
  });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "He says he is looking for his hat.", selectedOptionIndex: 0 },
    { rawInput: "can" },
    { rawInput: "-" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "story-g-2-ret-stmt": "He said he was looking for his hat.",
      "story-g-2-ret-q": "She asked him where he had bought the ticket.",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("story-g-2 topic files obey line caps and pure TS isolation", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [gp + "registry.ts", 50],
    [gp + "topics/supplementary-topics.ts", 25],
    [gp + "topics/story-g-2-special-case.ts", 135],
    [gp + "topics/story-g-2-rules.ts", 155],
    [gp + "topics/story-g-2-items.ts", 180],
    [gp + "topics/story-g-2-extra-items.ts", 115],
    [gp + "topics/story-g-2.ts", 135],
    [gp + "__tests__/story-g-2.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must remain pure TS");
  }
});
