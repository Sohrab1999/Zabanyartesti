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

test("colloc-g-2 is registered (88 keys) and isolates colloc-g-4", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 88);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-2"), true);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("collocations", "colloc-g-2");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 2);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 3);
  assert.equal(topic.completionRule.minCorrect, 5);

  const lesson = synthesizeGrammarLessonsForBook("collocations").find((l) => l.id === "colloc-g-2");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "colloc-g-2-q3");
  const q8 = topic.items.find((i) => i.id === "colloc-g-2-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.equal(topic.examples.filter((e) => e.origin === "textbook").length, 2);
  assert.equal(topic.examples.filter((e) => e.origin === "supplementary").length >= 4, true);
});

test("colloc-g-2 enforces 3 error codes, special case weather contrast, pure LTR fields, and zero raw backticks", () => {
  const topic = getGrammarPracticeTopic("collocations", "colloc-g-2")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase!.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalInput = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput, selectedOptionIndex });

  assert.equal(evalInput("colloc-g-2-q1", "big", 1).errorCode, "colloc-g-2-adj-noun-literal-swap");
  assert.equal(evalInput("colloc-g-2-q2", "strongly", 1).errorCode, "colloc-g-2-wrong-intensifier-adv");
  assert.equal(evalInput("colloc-g-2-q2", "high", 2).errorCode, "colloc-g-2-adj-instead-of-adv");
  assert.equal(evalInput("colloc-g-2-q4", "deep").errorCode, "colloc-g-2-adj-instead-of-adv");
  assert.equal(evalInput("colloc-g-2-q4", "very").errorCode, "colloc-g-2-wrong-intensifier-adv");
  assert.equal(evalInput("colloc-g-2-q4", "deeply").status, "correct");
  assert.equal(evalInput("colloc-g-2-q6", "bitter").status, "correct");
  assert.equal(evalInput("colloc-g-2-q7", "highly, deeply").status, "correct");
  assert.equal(evalInput("colloc-g-2-sc1-c1", "heavy, strong").status, "correct");
  assert.equal(evalInput("colloc-g-2-sc1-c1", "strong, heavy").errorCode, "colloc-g-2-adj-noun-literal-swap");
  assert.equal(evalInput("colloc-g-2-sc1-c2", "heavy").status, "correct");
  assert.equal(evalInput("colloc-g-2-q4", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase!.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, "Persian char leaked into LTR field: " + s);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in colloc-g-2 topic JSON");
});

test("colloc-g-2 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("collocations", "colloc-g-2")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["heavy", 0],
    ["highly", 0],
    ["heavy rain", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "deep" });
  assert.equal(s.lastFeedback?.errorCode, "colloc-g-2-adj-instead-of-adv");
  s = submitPracticeAnswer(s, topic, { rawInput: "deep" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "colloc-g-2-ref-1": { rawInput: "strictly", selectedOptionIndex: 0 },
    "colloc-g-2-ref-2": { rawInput: "bitter" },
    "colloc-g-2-q4": { rawInput: "deeply" },
    "colloc-g-2-q5": { rawInput: "Smoking is strictly forbidden inside the building." },
    "colloc-g-2-q6": { rawInput: "bitter" },
    "colloc-g-2-q7": { rawInput: "highly, deeply" },
    "colloc-g-2-q8": {
      rawInput: "Despite heavy rain and bitter cold, officials were deeply concerned and entry was strictly forbidden.",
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
    rawInput: "The flight was delayed because of strong rain and heavy wind.",
    selectedOptionIndex: 1,
  });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "The flight was delayed because of heavy rain and strong wind.", selectedOptionIndex: 0 },
    { rawInput: "heavy, strong" },
    { rawInput: "heavy" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "colloc-g-2-ret-an": "We were caught in heavy traffic on our way home.",
      "colloc-g-2-ret-aa": "It is highly unlikely that smoking is allowed; it is strictly forbidden.",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("colloc-g-2 topic files obey line caps and pure TS isolation", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [gp + "registry.ts", 50],
    [gp + "retrieval-dispatch.ts", 45],
    [gp + "topics/supplementary-topics.ts", 25],
    [gp + "topics/colloc-g-2-special-case.ts", 135],
    [gp + "topics/colloc-g-2-rules.ts", 155],
    [gp + "topics/colloc-g-2-items.ts", 180],
    [gp + "topics/colloc-g-2-extra-items.ts", 115],
    [gp + "topics/colloc-g-2.ts", 135],
    [gp + "__tests__/colloc-g-2.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must remain pure TS");
  }
});
