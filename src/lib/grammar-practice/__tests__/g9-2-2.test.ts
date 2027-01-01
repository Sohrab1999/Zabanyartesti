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

test("g9-2-2 is registered (>= 73 topics), completes Grade 9 Lesson 2, isolates g9-7-1/collocations", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 73);
  for (const id of ["g9-1-1", "g9-1-2", "g9-1-3", "g9-1-4", "g9-2-1", "g9-2-2", "g9-3-1", "g9-3-2", "g9-4-1", "g9-4-2", "g9-5-1", "g9-6-1"]) {
    assert.equal(hasGrammarPracticeTopic("grade-9", id), true);
  }
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-7-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-9", "g9-2-2");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 2);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 4);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-2-2");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "g9-2-2-q3");
  const q8 = topic.items.find((i) => i.id === "g9-2-2-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.equal(topic.examples.filter((e) => e.origin === "textbook").length, 6);
  assert.equal(topic.examples.filter((e) => e.origin === "supplementary").length >= 3, true);
});

test("g9-2-2 enforces 4 error codes, Charles variants, pure LTR fields, and zero raw backticks", () => {
  const topic = getGrammarPracticeTopic("grade-9", "g9-2-2")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase!.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalInput = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput, selectedOptionIndex });

  assert.equal(evalInput("g9-2-2-q1", "The table's legs", 1).errorCode, "g9-2-2-using-s-for-inanimate-objects");
  assert.equal(evalInput("g9-2-2-q1", "The table of the legs", 2).errorCode, "g9-2-2-reversed-order-in-of-or-s");
  assert.equal(evalInput("g9-2-2-q3", "Sisters's backpacks", 1).errorCode, "g9-2-2-double-s-on-plural-nouns");
  assert.equal(evalInput("g9-2-2-q5", "Charles's book").status, "correct");
  assert.equal(evalInput("g9-2-2-q5", "Charles' book").status, "correct");
  assert.equal(evalInput("g9-2-2-q5", "the book of Charles").errorCode, "g9-2-2-using-of-for-people");
  assert.equal(evalInput("g9-2-2-q6", "the book of Ali", 1).errorCode, "g9-2-2-using-of-for-people");
  assert.equal(evalInput("g9-2-2-q5", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase!.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g9-2-2 topic JSON");
});

test("g9-2-2 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-9", "g9-2-2")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["The legs of the table", 0],
    ["Dog's collar", 0],
    ["Sisters' backpacks", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "the book of Charles" });
  assert.equal(s.lastFeedback?.errorCode, "g9-2-2-using-of-for-people");
  s = submitPracticeAnswer(s, topic, { rawInput: "the book of Charles" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g9-2-2-ref-1": { rawInput: "The door of the class", selectedOptionIndex: 0 },
    "g9-2-2-ref-2": { rawInput: "Dogs' collars" },
    "g9-2-2-q4": { rawInput: "the name" },
    "g9-2-2-q5": { rawInput: "Charles' book" },
    "g9-2-2-q6": { rawInput: "Ali's book", selectedOptionIndex: 0 },
    "g9-2-2-q7": { rawInput: "I'm on the roof of the house." },
    "g9-2-2-q8": { rawInput: "the legs of the table / the students' books / the roof of the house / Ali's book", selectedOptionIndex: 0 },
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
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "the students's books", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "the students' books", selectedOptionIndex: 0 },
    { rawInput: "the roof of the house" },
    { rawInput: "my brothers' room" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g9-2-2-ret-gen": "Ali's brother and the students' books",
      "g9-2-2-ret-of": "the windows of the room",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("g9-2-2 Step 2 files obey line caps and root registry stays within 50 lines", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}registry.ts`, 50],
    [`${gp}topics/grade-9-topics.ts`, 25],
    [`${gp}topics/g9-2-2-special-case.ts`, 135],
    [`${gp}topics/g9-2-2-rules.ts`, 155],
    [`${gp}topics/g9-2-2-items.ts`, 180],
    [`${gp}topics/g9-2-2-extra-items.ts`, 115],
    [`${gp}topics/g9-2-2.ts`, 135],
    [`${gp}__tests__/g9-2-2.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
