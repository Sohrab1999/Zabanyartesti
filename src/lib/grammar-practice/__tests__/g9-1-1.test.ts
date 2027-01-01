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

test("g9-1-1 is registered (>= 73 topics), starts Grade 9, isolates g9-7-1/collocations, and separates textbook vs supplementary", () => {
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
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-7-1"), true);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const topic = getGrammarPracticeTopic("grade-9", "g9-1-1");
  assert.ok(topic);
  assert.equal(topic.lessonNumber, 1);
  assert.equal(topic.items.length, 8);
  assert.equal(topic.errorTaxonomy.length, 4);

  const lesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g9-1-1");
  assert.ok(lesson);
  assert.equal(topic.titleFa, lesson.titleFa);
  assert.equal(topic.titleEn, lesson.title);

  const q3 = topic.items.find((i) => i.id === "g9-1-1-q3");
  const q8 = topic.items.find((i) => i.id === "g9-1-1-q8");
  assert.ok(q3?.reasoningQuestionFa && (q3.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.ok(q8?.reasoningQuestionFa && (q8.reasoningChoicesFa?.length ?? 0) >= 3);
  assert.equal(topic.examples.filter((e) => e.origin === "textbook").length, 7);
  assert.equal(topic.examples.filter((e) => e.origin === "supplementary").length >= 2, true);
});

test("g9-1-1 enforces 4 error codes, M->P->T word order, 4-way 'it', compound subjects, aux inversion, safe fallback, and LTR hygiene", () => {
  const topic = getGrammarPracticeTopic("grade-9", "g9-1-1")!;
  const byId = (id: string) =>
    [...topic.items, ...topic.reinforcementItems, ...topic.transferItems, ...topic.specialCase!.consolidationItems].find(
      (x) => x.id === id,
    )!;
  const evalInput = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: byId(id), topicErrorRules: topic.errorTaxonomy, rawInput, selectedOptionIndex });

  assert.equal(evalInput("g9-1-1-q2", "He").errorCode, "g9-1-1-he-she-for-unknown-animal");
  assert.equal(evalInput("g9-1-1-q2", "It").status, "correct");
  assert.equal(evalInput("g9-1-1-q5", "Me").errorCode, "g9-1-1-singular-pronoun-for-compound-subject");
  assert.equal(evalInput("g9-1-1-q5", "We").status, "correct");
  assert.equal(evalInput("g9-1-1-q7", "He drives every morning in the city.").errorCode, "g9-1-1-persian-word-order-time-before-place");
  assert.equal(evalInput("g9-1-1-q7", "He drives carefully in the city every morning.").status, "correct");
  assert.equal(evalInput("g9-1-1-q6", "Do you are going to the cinema tonight?", 1).errorCode, "g9-1-1-wrong-auxiliary-question-or-negative");
  assert.equal(evalInput("g9-1-1-q6", "Are you going to the cinema tonight?", 0).status, "correct");
  assert.equal(evalInput("g9-1-1-q5", "banana").status, "ambiguous");

  const ltrFields = [
    ...topic.remediation.decisionBranches.flatMap((b) => [b.choiceEn, b.exampleEn]),
    ...topic.remediation.comparisonRows.flatMap((r) => [r.leftFormulaEn, r.rightFormulaEn]),
    ...topic.specialCase!.comparisons.flatMap((c) => [c.generalEn, c.specialEn]),
  ];
  for (const s of ltrFields) {
    assert.doesNotMatch(s, /[\u0600-\u06FF]/, `Persian char leaked into LTR field: ${s}`);
  }
  assert.doesNotMatch(JSON.stringify(topic), /`/, "No raw backticks allowed in g9-1-1 topic JSON");
});

test("g9-1-1 completes full session-engine lifecycle (diagnostic, remediation, 6-step special case, 6/6 retrieval)", () => {
  const topic = getGrammarPracticeTopic("grade-9", "g9-1-1")!;
  let s = createPracticeSession(topic);
  for (const d of topic.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [
    ["They", 0],
    ["It", undefined],
    ["We are going to the cinema tonight.", 0],
  ] as const) {
    s = submitPracticeAnswer(s, topic, idx !== undefined ? { rawInput: raw, selectedOptionIndex: idx } : { rawInput: raw });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, topic);
  }

  s = submitPracticeAnswer(s, topic, { rawInput: "I every night English study." });
  assert.equal(s.lastFeedback?.errorCode, "g9-1-1-persian-word-order-time-before-place");
  s = submitPracticeAnswer(s, topic, { rawInput: "I every night English study." });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g9-1-1-ref-1": { rawInput: "she", selectedOptionIndex: 0 },
    "g9-1-1-ref-2": { rawInput: "He plays in the park every day." },
    "g9-1-1-q4": { rawInput: "I study English every night." },
    "g9-1-1-q5": { rawInput: "We" },
    "g9-1-1-q6": { rawInput: "Are you going to the cinema tonight?", selectedOptionIndex: 0 },
    "g9-1-1-q7": { rawInput: "He drives carefully in the city every morning." },
    "g9-1-1-q8": { rawInput: "Can he speak English well in class every day?", selectedOptionIndex: 0 },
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
  s = submitSpecialCaseAnswer(s, topic, { rawInput: "He", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, topic);
  for (const ans of [
    { rawInput: "It", selectedOptionIndex: 0 },
    { rawInput: "She writes her homework carefully at school every morning." },
    { rawInput: "It" },
  ]) {
    s = submitSpecialCaseAnswer(s, topic, ans);
  }
  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(checkCompletionCriteria(s, topic).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g9-1-1-ret-mpt": "He drives carefully in the city every morning.",
      "g9-1-1-ret-aux": "Can he drive carefully in the city every morning?",
    },
    topic.retrievalPrompt.prompts,
  );
  assert.equal(ret.every((r) => r.isReady), true);
  assert.equal(ret.reduce((n, r) => n + r.checks.filter((c) => c.passed).length, 0), 6);
});

test("g9-1-1 Step 2 files obey line caps and root registry stays within 50 lines", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}registry.ts`, 50],
    [`${gp}topics/grade-9-topics.ts`, 25],
    [`${gp}topics/g9-1-1-special-case.ts`, 135],
    [`${gp}topics/g9-1-1-rules.ts`, 155],
    [`${gp}topics/g9-1-1-items.ts`, 180],
    [`${gp}topics/g9-1-1-extra-items.ts`, 115],
    [`${gp}topics/g9-1-1.ts`, 135],
    [`${gp}__tests__/g9-1-1.test.ts`, 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
