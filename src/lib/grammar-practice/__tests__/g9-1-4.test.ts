import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-9/grammar";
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

test("g9-1-4 is registered (>= 73 topics), completes Grade 9 Lesson 1, isolates g9-7-1/collocations", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 73);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-1-1"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-1-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-1-3"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-1-4"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-2-1"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-2-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-3-1"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-3-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-4-1"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-4-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-5-1"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-6-1"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-7-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-9", "g9-1-4");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 1);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 4);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-1-4");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "g9-1-4-q3");
  const q8 = topic.items.find((i) => i.id === "g9-1-4-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.equal(topic.examples.filter((e) => e.origin === "textbook").length, 6);
  assert.equal(topic.examples.filter((e) => e.origin === "supplementary").length >= 3, true);
});

test("g9-1-4 enforces 4 error codes, safe fallback, pure LTR fields, and zero raw backticks", () => {
  const topic = getGrammarPracticeTopic("grade-9", "g9-1-4")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase!.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalInput = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput, selectedOptionIndex });

  assert.equal(evalInput("g9-1-4-q3", "Are").errorCode, "g9-1-4-there-are-with-uncountable");
  assert.equal(evalInput("g9-1-4-q3", "Is").status, "correct");
  assert.equal(evalInput("g9-1-4-q4", "Those", 1).errorCode, "g9-1-4-there-are-with-uncountable");
  assert.equal(evalInput("g9-1-4-q5", "radioes").errorCode, "g9-1-4-wrong-es-or-radioes");
  assert.equal(evalInput("g9-1-4-q5", "radios").status, "correct");
  assert.equal(evalInput("g9-1-4-q6", "books / cats", 1).errorCode, "g9-1-4-wrong-plural-s-pronunciation");
  assert.equal(evalInput("g9-1-4-q7", "They are two kinds boys, and that money is theirs.", 2).errorCode, "g9-1-4-plural-adjective");
  assert.equal(evalInput("g9-1-4-q5", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase!.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g9-1-4 topic JSON");
});

test("g9-1-4 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-9", "g9-1-4")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["Are there", 0],
    ["Those", 0],
    ["Is", undefined],
  ] as const) {
    s = submitPracticeAnswer(s, topic, idx !== undefined ? { rawInput: raw, selectedOptionIndex: idx } : { rawInput: raw });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "Those", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g9-1-4-there-are-with-uncountable");
  s = submitPracticeAnswer(s, topic, { rawInput: "Those", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g9-1-4-ref-1": { rawInput: "There is", selectedOptionIndex: 0 },
    "g9-1-4-ref-2": { rawInput: "boxes" },
    "g9-1-4-q4": { rawInput: "That", selectedOptionIndex: 0 },
    "g9-1-4-q5": { rawInput: "radios" },
    "g9-1-4-q6": { rawInput: "buses / watches", selectedOptionIndex: 0 },
    "g9-1-4-q7": { rawInput: "They are two kind boys, and that money is theirs.", selectedOptionIndex: 0 },
    "g9-1-4-q8": { rawInput: "/s/ , /z/ , /iz/ , /iz/", selectedOptionIndex: 0 },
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
  s = submitSpecialCaseAnswer(s, topic, {
    rawInput: "Is there any water? / watches / boxes / radioes",
    selectedOptionIndex: 2,
  });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "Is there any water? / watches / boxes / radios", selectedOptionIndex: 0 },
    { rawInput: "Is" },
    { rawInput: "/s/ , /z/ , /iz/", selectedOptionIndex: 0 },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g9-1-4-ret-there": "There isn't any milk in the glass. There are two radios on the table.",
      "g9-1-4-ret-sounds": "maps /s/, teachers /z/, dishes /iz/",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("g9-1-4 Step 2 files obey line caps and root registry stays within 50 lines", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}registry.ts`, 50],
    [`${gp}topics/grade-9-topics.ts`, 25],
    [`${gp}topics/g9-1-4-special-case.ts`, 135],
    [`${gp}topics/g9-1-4-rules.ts`, 155],
    [`${gp}topics/g9-1-4-items.ts`, 180],
    [`${gp}topics/g9-1-4-extra-items.ts`, 115],
    [`${gp}topics/g9-1-4.ts`, 135],
    [`${gp}__tests__/g9-1-4.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
