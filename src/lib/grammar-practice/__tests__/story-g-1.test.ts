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

test("story-g-1 is registered across all 4 hill-* story books (>= 77 keys) and isolates colloc-g-1", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 77);
  for (const bookId of STORY_BOOK_IDS) {
    assert.equal(hasGrammarPracticeTopic(bookId, "story-g-1"), true);
    assert.equal(hasGrammarPracticeTopic(bookId, "story-g-3"), true);
    assert.equal(getGrammarPracticeTopic(bookId, "story-g-1")?.bookId, bookId);
  }
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("hill-intro", "story-g-1");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 1);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 4);
  assert.equal(topic.completionRule.minCorrect, 5);

  const lesson = synthesizeGrammarLessonsForBook("hill-intro").find((l) => l.id === "story-g-1");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "story-g-1-q3");
  const q8 = topic.items.find((i) => i.id === "story-g-1-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.equal(topic.examples.filter((e) => e.origin === "textbook").length, 2);
  assert.equal(topic.examples.filter((e) => e.origin === "supplementary").length >= 3, true);
});

test("story-g-1 enforces 4 error codes, pure LTR fields, and zero raw backticks", () => {
  const topic = getGrammarPracticeTopic("hill-elem", "story-g-1")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase!.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalInput = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput, selectedOptionIndex });

  assert.equal(evalInput("story-g-1-q1", "walked", 1).errorCode, "story-g-1-simple-past-for-background-while");
  assert.equal(evalInput("story-g-1-q1", "was realizing", 3).errorCode, "story-g-1-stative-in-past-continuous");
  assert.equal(evalInput("story-g-1-q2", "already left", 1).errorCode, "story-g-1-continuous-or-simple-for-flashback");
  assert.equal(evalInput("story-g-1-q2", "had already went", 3).errorCode, "story-g-1-v2-after-had");
  assert.equal(evalInput("story-g-1-q4", "rained").errorCode, "story-g-1-simple-past-for-background-while");
  assert.equal(evalInput("story-g-1-q6", "had already went").errorCode, "story-g-1-v2-after-had");
  assert.equal(evalInput("story-g-1-q7", "were walking, were realizing").errorCode, "story-g-1-stative-in-past-continuous");
  assert.equal(evalInput("story-g-1-q4", "was raining").status, "correct");
  assert.equal(evalInput("story-g-1-q6", "had already gone").status, "correct");
  assert.equal(evalInput("story-g-1-q7", "were walking, realized").status, "correct");
  assert.equal(evalInput("story-g-1-q4", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase!.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, "Persian char leaked into LTR field: " + s);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in story-g-1 topic JSON");
});

test("story-g-1 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("hill-inter", "story-g-1")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["was walking", 0],
    ["had already left", 0],
    ["Main events in sequence (Past Simple)", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "rained" });
  assert.equal(s.lastFeedback?.errorCode, "story-g-1-simple-past-for-background-while");
  s = submitPracticeAnswer(s, topic, { rawInput: "rained" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "story-g-1-ref-1": { rawInput: "were playing", selectedOptionIndex: 0 },
    "story-g-1-ref-2": { rawInput: "had already started" },
    "story-g-1-q4": { rawInput: "was raining" },
    "story-g-1-q5": { rawInput: "After the traveler had rested, he continued his journey." },
    "story-g-1-q6": { rawInput: "had already gone" },
    "story-g-1-q7": { rawInput: "were walking, realized" },
    "story-g-1-q8": {
      rawInput: "While Sara was opening the door, she saw that someone had broken the mirror.",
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
    rawInput: "While she was walking home, she was realizing she lost her bag.",
    selectedOptionIndex: 1,
  });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "While she was walking home, she realized she had lost her bag.", selectedOptionIndex: 0 },
    { rawInput: "knew" },
    { rawInput: "had left" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "story-g-1-ret-bg": "While the old man was walking through the park, he found a small key.",
      "story-g-1-ret-fb": "When they arrived at the station, the train had already left.",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("story-g-1 topic files obey line caps and pure TS isolation", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [gp + "registry.ts", 50],
    [gp + "topics/supplementary-topics.ts", 25],
    [gp + "topics/story-g-1-special-case.ts", 135],
    [gp + "topics/story-g-1-rules.ts", 155],
    [gp + "topics/story-g-1-items.ts", 180],
    [gp + "topics/story-g-1-extra-items.ts", 115],
    [gp + "topics/story-g-1.ts", 135],
    [gp + "__tests__/story-g-1.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must remain pure TS");
  }
});
