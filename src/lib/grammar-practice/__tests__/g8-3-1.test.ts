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

test("g8-3-1 is registered (>= 61 topics), starts Lesson 3 of Grade 8, isolates g8-8-1/collocations, and separates textbook vs supplementary", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 61);
  for (const id of ["g8-0-1", "g8-1-1", "g8-2-1", "g8-2-2", "g8-2-3", "g8-3-1", "g8-3-2", "g8-4-1", "g8-5-1", "g8-6-1", "g8-7-1"]) {
    assert.equal(hasGrammarPracticeTopic("grade-8", id), true);
  }
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-8", "g8-3-1");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 3);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 4);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g8-3-1");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "g8-3-1-q3");
  const q8 = topic.items.find((i) => i.id === "g8-3-1-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.equal(topic.examples.filter((e) => e.origin === "textbook").length, 3);
  assert.equal(topic.examples.filter((e) => e.origin === "supplementary").length >= 2, true);
});

test("g8-3-1 enforces 4 error codes, plural-object trap, its vs it's, safe fallback, and LTR hygiene", () => {
  const topic = getGrammarPracticeTopic("grade-8", "g8-3-1")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase!.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalFill = (id: string, rawInput: string) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput });

  assert.equal(evalFill("g8-3-1-q4", "We").errorCode, "g8-3-1-subject-pronoun-instead-of-possessive");
  assert.equal(evalFill("g8-3-1-q4", "Their").errorCode, "g8-3-1-choosing-their-for-plural-object");
  assert.equal(evalFill("g8-3-1-q4", "Our").status, "correct");
  assert.equal(evalFill("g8-3-1-q5", "Her").errorCode, "g8-3-1-his-her-gender-swap");
  assert.equal(evalFill("g8-3-1-q5", "His").status, "correct");
  assert.equal(evalFill("g8-3-1-q6", "it's").errorCode, "g8-3-1-standalone-possessive-adj");
  assert.equal(evalFill("g8-3-1-q6", "its").status, "correct");
  assert.equal(evalFill("g8-3-1-sc1-c1", "it's").errorCode, "g8-3-1-standalone-possessive-adj");
  assert.equal(evalFill("g8-3-1-sc1-c1", "its").status, "correct");
  assert.equal(evalFill("g8-3-1-sc1-c2", "Their").errorCode, "g8-3-1-choosing-their-for-plural-object");
  assert.equal(evalFill("g8-3-1-sc1-c2", "His").status, "correct");
  assert.equal(evalFill("g8-3-1-q4", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase!.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g8-3-1 topic JSON");
});

test("g8-3-1 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-8", "g8-3-1")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["My", 0],
    ["Their", 0],
    ["Her", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "We" });
  assert.equal(s.lastFeedback?.errorCode, "g8-3-1-subject-pronoun-instead-of-possessive");
  s = submitPracticeAnswer(s, topic, { rawInput: "We" });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g8-3-1-ref-1": { rawInput: "My bag is yellow.", selectedOptionIndex: 0 },
    "g8-3-1-ref-2": { rawInput: "Her" },
    "g8-3-1-q4": { rawInput: "Our" },
    "g8-3-1-q5": { rawInput: "His" },
    "g8-3-1-q6": { rawInput: "its" },
    "g8-3-1-q7": { rawInput: "Her pens are on the table." },
    "g8-3-1-q8": { rawInput: "This is my yellow bag.", selectedOptionIndex: 0 },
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
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "Their", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "His", selectedOptionIndex: 0 },
    { rawInput: "its" },
    { rawInput: "His" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g8-3-1-ret-they": "They have a house. Their house is big.",
      "g8-3-1-ret-he": "He has two books. His books are new.",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("g8-3-1 Step 2 files obey line caps and root registry stays within 50 lines", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}registry.ts`, 50],
    [`${gp}topics/grade-8-topics.ts`, 25],
    [`${gp}topics/g8-3-1-special-case.ts`, 135],
    [`${gp}topics/g8-3-1-rules.ts`, 155],
    [`${gp}topics/g8-3-1-items.ts`, 180],
    [`${gp}topics/g8-3-1-extra-items.ts`, 115],
    [`${gp}topics/g8-3-1.ts`, 135],
    [`${gp}__tests__/g8-3-1.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
