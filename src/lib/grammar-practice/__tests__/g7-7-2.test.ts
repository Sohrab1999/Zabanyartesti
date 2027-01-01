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

test("g7-7-2 is registered (>= 48 topics), isolates g7-5-2/other books, and aligns with Lesson 7 p.96", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 48);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-7-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-7", "g7-7-2");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 7);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 3);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-7-2");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "g7-7-2-q3");
  const q8 = topic.items.find((i) => i.id === "g7-7-2-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(topic.examples.some((ex) => ex.origin === "textbook" && ex.en.includes("15 Shahid Hakim Street, Manzarieh.")));
});

test("g7-7-2 enforces grammar-over-spelling priority, all 3 error codes, zero fallback guidance, safe fallback, and LTR hygiene", () => {
  const topic = getGrammarPracticeTopic("grade-7", "g7-7-2")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalFill = (id: string, rawInput: string) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput });

  assert.equal(evalFill("g7-7-2-q6", "eighty four twenty").status, "grammar-error");
  assert.equal(evalFill("g7-7-2-q6", "eighty four twenty").errorCode, "g7-7-2-reading-phone-as-multi-digit");
  assert.equal(evalFill("g7-7-2-q6", "eight zero four two zero").status, "correct");

  assert.equal(evalFill("g7-7-2-q7", "Shiraz, Hafez Street, 28").status, "grammar-error");
  assert.equal(evalFill("g7-7-2-q7", "Shiraz, Hafez Street, 28").errorCode, "g7-7-2-persian-address-order");
  assert.equal(evalFill("g7-7-2-q7", "28 Street Hafez, Shiraz").status, "grammar-error");
  assert.equal(evalFill("g7-7-2-q7", "28 Street Hafez, Shiraz").errorCode, "g7-7-2-street-before-name");

  assert.equal(evalFill("g7-7-2-ref-2", "Tehran, Azadi Street, 24").errorCode, "g7-7-2-persian-address-order");
  assert.equal(evalFill("g7-7-2-ref-2", "24 Street Azadi, Tehran").errorCode, "g7-7-2-street-before-name");
  assert.equal(evalFill("g7-7-2-sc1-c2", "sixty-five O three").status, "grammar-error");
  assert.equal(evalFill("g7-7-2-sc1-c2", "sixty-five O three").errorCode, "g7-7-2-reading-phone-as-multi-digit");
  assert.equal(evalFill("g7-7-2-q6", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g7-7-2 topic JSON");
});

test("g7-7-2 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case with step 5, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-7", "g7-7-2")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["four three three, seven eight five one", 0],
    ["oh (O)", 0],
    ["15 Shahid Hakim Street, Manzarieh.", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "Tehran, Azadi Street, 24.", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g7-7-2-persian-address-order");
  s = submitPracticeAnswer(s, topic, { rawInput: "Tehran, 24 Azadi Street.", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-7-2-ref-1": { rawInput: "8 Bahar Street, Isfahan.", selectedOptionIndex: 0 },
    "g7-7-2-ref-2": { rawInput: "24 Azadi Street, Tehran." },
    "g7-7-2-q4": { rawInput: "24 Azadi Street, Tehran.", selectedOptionIndex: 0 },
    "g7-7-2-q5": { rawInput: "15 Shahid Hakim Street, Manzarieh." },
    "g7-7-2-q6": { rawInput: "eight O four two O" },
    "g7-7-2-q7": { rawInput: "28 Hafez Street, Shiraz." },
    "g7-7-2-q8": { rawInput: "six – five – O – three – eight – six – O – seven – four", selectedOptionIndex: 0 },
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
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "thirty-nine – fifty – twelve", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "three – O – nine – five – O – one – two", selectedOptionIndex: 0 },
    { rawInput: "12 Ferdowsi Street, Tehran." },
    { rawInput: "six five O three" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-7-2-ret-address": "24 Azadi Street, Tehran.",
      "g7-7-2-ret-phone": "eight - O - four - two - nine - O - one",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("g7-7-2 Step 2 files obey line caps and locked topics barrel remains untouched", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/grade-7-topics.ts`, 20],
    [`${gp}topics/grade-7-topics-part2.ts`, 30],
    [`${gp}topics/g7-7-2-special-case.ts`, 130],
    [`${gp}topics/g7-7-2-rules.ts`, 145],
    [`${gp}topics/g7-7-2-items.ts`, 180],
    [`${gp}topics/g7-7-2-extra-items.ts`, 110],
    [`${gp}topics/g7-7-2.ts`, 130],
    [`${gp}__tests__/g7-7-2.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
