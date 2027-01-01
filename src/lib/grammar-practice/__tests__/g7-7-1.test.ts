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

test("g7-7-1 is registered (>= 47 topics), isolates g7-5-2/other books, and aligns with Lesson 7 p.95", () => {
  assert.ok(listRegisteredPracticeTopicKeys().length >= 47);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-7-1"), true);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-7", "g7-7-1");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 7);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 4);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-7-1");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "g7-7-1-q3");
  const q8 = topic.items.find((i) => i.id === "g7-7-1-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(topic.examples.some((ex) => ex.origin === "supplementary" && ex.en.includes("o'clock")));
});

test("g7-7-1 enforces grammar-over-spelling priority, quarter/a quarter, all 4 error codes, safe fallback, and LTR hygiene", () => {
  const topic = getGrammarPracticeTopic("grade-7", "g7-7-1")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalFill = (id: string, rawInput: string) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput });

  assert.equal(evalFill("g7-7-1-q5", "twenty to four").status, "grammar-error");
  assert.equal(evalFill("g7-7-1-q5", "twenty to four").errorCode, "g7-7-1-hour-not-incremented-with-to");
  assert.equal(evalFill("g7-7-1-q5", "forty to five").errorCode, "g7-7-1-minute-not-subtracted-with-to");
  assert.equal(evalFill("g7-7-1-q6", "5:40").errorCode, "g7-7-1-hour-not-incremented-with-to");
  assert.equal(evalFill("g7-7-1-q6", "4:20").errorCode, "g7-7-1-minute-not-subtracted-with-to");
  assert.equal(evalFill("g7-7-1-ref-2", "ten to ten").errorCode, "g7-7-1-hour-not-incremented-with-to");
  assert.equal(evalFill("g7-7-1-sc1-c1", "quarter to seven").errorCode, "g7-7-1-hour-not-incremented-with-to");
  assert.equal(evalFill("g7-7-1-sc1-c1", "It's quarter to eight.").status, "correct");
  assert.equal(evalFill("g7-7-1-sc1-c1", "It's a quarter to eight.").status, "correct");
  assert.equal(evalFill("g7-7-1-sc1-c2", "seven forty-five o'clock").errorCode, "g7-7-1-mixing-two-methods");
  assert.equal(evalFill("g7-7-1-q5", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g7-7-1 topic JSON");
});

test("g7-7-1 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case with step 5, 9/9 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-7", "g7-7-1")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["It's ten ten.", 0],
    ["It's half past two.", 0],
    ["It's quarter past nine.", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "It's ten to ten.", selectedOptionIndex: 1 });
  assert.equal(s.lastFeedback?.errorCode, "g7-7-1-hour-not-incremented-with-to");
  s = submitPracticeAnswer(s, topic, { rawInput: "It's ten to nine.", selectedOptionIndex: 2 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-7-1-ref-1": { rawInput: "It's ten to seven.", selectedOptionIndex: 0 },
    "g7-7-1-ref-2": { rawInput: "It's ten to eleven." },
    "g7-7-1-q4": { rawInput: "It's ten to eleven.", selectedOptionIndex: 0 },
    "g7-7-1-q5": { rawInput: "twenty to five" },
    "g7-7-1-q6": { rawInput: "4:40" },
    "g7-7-1-q7": { rawInput: "It's quarter past two." },
    "g7-7-1-q8": { rawInput: "It's quarter to twelve. / It's eleven forty-five.", selectedOptionIndex: 0 },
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
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "It's ten to six.", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "It's ten to seven.", selectedOptionIndex: 0 },
    { rawInput: "It's a quarter to eight." },
    { rawInput: "It's seven forty-five." },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-7-1-ret-315": "It's quarter past three. / It's three fifteen.",
      "g7-7-1-ret-830": "It's half past eight. / It's eight thirty.",
      "g7-7-1-ret-940": "It's twenty to ten. / It's nine forty.",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 9);
});

test("g7-7-1 Step 2 files obey line caps and locked topics barrel remains untouched", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}topics/grade-7-topics.ts`, 20],
    [`${gp}topics/grade-7-topics-part2.ts`, 35],
    [`${gp}topics/g7-7-1-special-case.ts`, 135],
    [`${gp}topics/g7-7-1-rules.ts`, 155],
    [`${gp}topics/g7-7-1-items.ts`, 180],
    [`${gp}topics/g7-7-1-extra-items.ts`, 115],
    [`${gp}topics/g7-7-1.ts`, 135],
    [`${gp}__tests__/g7-7-1.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
