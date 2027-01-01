import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { QUESTIONS_LESSON_2 } from "../../../data/grade-7/questions-lesson-2";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G7_2_2_TOPIC } from "../topics/g7-2-2";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 37 topics including grade-7:g7-0-1..g7-2-2 while isolating g7-2-3 and other books", () => {
  for (const id of ["g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2", "g7-1-3", "g7-2-1", "g7-2-2"] as const) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-2-2"), G7_2_2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 37, `Expected >= 37 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-2-2"));
});

test("g7-2-2 aligns with page 54 notes/examples, all 4 Lesson 2 source tests, honest origins, and zero backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-2-2");
  assert.ok(sourceLesson, "Expected g7-2-2 in src/data/grade-7/grammar.ts");
  const examplesBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock && examplesBlock.kind === "examples");

  const textbookEn = G7_2_2_TOPIC.examples.filter((e) => e.origin === "textbook").map((e) => e.en);
  const supplementaryEn = G7_2_2_TOPIC.examples.filter((e) => e.origin === "supplementary").map((e) => e.en);
  assert.deepEqual(textbookEn, examplesBlock.items.map((item) => item.en));
  assert.equal(supplementaryEn.length, 3);

  const whoCanSourceTests = QUESTIONS_LESSON_2.filter((q) =>
    /Who is that boy\?|Saro ________ play football|Can I help you\?|is your new classmate\? — Erfan\./.test(q.text),
  );
  assert.equal(whoCanSourceTests.length, 4, "Expected 4 g7-2-2 source tests in Lesson 2");

  const serialized = JSON.stringify(G7_2_2_TOPIC);
  for (const cue of [
    "Who is a doctor?", "Saro can play football.", "That's Erfan.",
    "Who is your new classmate?", "Can I help you?", "Who can draw well?",
  ]) {
    assert.ok(serialized.includes(cue), `Expected cue '${cue}' in g7-2-2 topic`);
  }
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in g7-2-2 topic copy");
});

test("g7-2-2 evaluator enforces grammar-over-spelling priority for inflected verbs after can, covers all 3 error codes, and keeps fallback safe", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) => {
    const item = findPracticeItemById(G7_2_2_TOPIC, id)!;
    return evaluatePracticeAnswer({ item, topicErrorRules: G7_2_2_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });
  };

  // Critical grammar-over-spelling priority checks: plays / playing / to play & rides MUST be grammar-error
  for (const wrong of ["plays", "playing", "to play", "played"] as const) {
    const res = ev("g7-2-2-q6", wrong);
    assert.equal(res.status, "grammar-error", `q6 "${wrong}" must be grammar-error`);
    assert.equal(res.errorCode, "g7-2-2-verb-inflected-after-can");
  }
  for (const wrong of ["rides", "riding", "to ride"] as const) {
    const res = ev("g7-2-2-sc1-c1", wrong);
    assert.equal(res.status, "grammar-error", `sc1-c1 "${wrong}" must be grammar-error`);
    assert.equal(res.errorCode, "g7-2-2-verb-inflected-after-can");
  }

  assert.equal(ev("g7-2-2-q5", "what").errorCode, "g7-2-2-who-vs-what");
  assert.equal(ev("g7-2-2-q7", "Who Hani is a doctor?", 0).errorCode, "g7-2-2-who-keeps-subject");
  assert.equal(ev("g7-2-2-q8", "Who Reza can draw well?").errorCode, "g7-2-2-who-keeps-subject");
  assert.equal(ev("g7-2-2-q8", "Who can draws well?").errorCode, "g7-2-2-verb-inflected-after-can");

  for (const [id, raw] of [
    ["g7-2-2-q5", "Who"], ["g7-2-2-q5", "who"],
    ["g7-2-2-q6", "play"], ["g7-2-2-q6", "Play"],
    ["g7-2-2-q8", "Who can draw well?"], ["g7-2-2-q8", "Who can draw well"],
    ["g7-2-2-ref-2", "swim"], ["g7-2-2-sc1-c1", "ride"],
  ] as const) {
    assert.equal(ev(id, raw).status, "correct", `${id} should accept "${raw}"`);
  }

  assert.equal(ev("g7-2-2-q6", "banana").status, "ambiguous");
});

test("full g7-2-2 session covers diagnostic, can+V1 remediation (pure LTR), 6-step special case, retrieval, and line caps", () => {
  for (const b of G7_2_2_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  }
  for (const row of G7_2_2_TOPIC.remediation.comparisonRows) {
    assert.equal(PERSIAN_RE.test(row.leftFormulaEn + row.rightFormulaEn), false);
  }
  assert.ok(G7_2_2_TOPIC.specialCase);
  for (const pair of G7_2_2_TOPIC.specialCase.comparisons) {
    assert.equal(PERSIAN_RE.test(pair.generalEn + pair.specialEn), false);
  }

  let s = createPracticeSession(G7_2_2_TOPIC);
  for (const d of G7_2_2_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [["Who", 0], ["can", 0]] as const) {
    s = submitPracticeAnswer(s, G7_2_2_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_2_2_TOPIC);
  }

  // Trigger remediation with 2 consecutive verb-inflected-after-can errors on q3
  s = submitPracticeAnswer(s, G7_2_2_TOPIC, { rawInput: "plays", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-2-2-verb-inflected-after-can");
  s = submitPracticeAnswer(s, G7_2_2_TOPIC, { rawInput: "to play", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-2-2-ref-1": { rawInput: "speak", selectedOptionIndex: 1 },
    "g7-2-2-ref-2": { rawInput: "swim" },
    "g7-2-2-q3": { rawInput: "play", selectedOptionIndex: 3 },
    "g7-2-2-q4": { rawInput: "That's Erfan.", selectedOptionIndex: 2 },
    "g7-2-2-q5": { rawInput: "Who" },
    "g7-2-2-q6": { rawInput: "play" },
    "g7-2-2-q7": { rawInput: "Who is a doctor?", selectedOptionIndex: 3 },
    "g7-2-2-q8": { rawInput: "Who can draw well?" },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_2_2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_2_2_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_2_2_TOPIC)?.id, "g7-2-2-sc-who-subject-drop-and-can-base");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_2_2_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_2_2_TOPIC, { rawInput: "He can swims.", selectedOptionIndex: 0 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_2_2_TOPIC);
  for (const ans of [
    { rawInput: "He can swim.", selectedOptionIndex: 2 },
    { rawInput: "ride" },
    { rawInput: "Who is our teacher?", selectedOptionIndex: 1 },
  ]) s = submitSpecialCaseAnswer(s, G7_2_2_TOPIC, ans);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_2_2_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-2-2-ret-who": "Who can speak English?",
      "g7-2-2-ret-can": "She can speak English.",
    },
    G7_2_2_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.equal(ret.every((r) => r.isReady), true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g7-2-2-special-case.ts", 125], ["src/lib/grammar-practice/topics/g7-2-2-rules.ts", 145],
    ["src/lib/grammar-practice/topics/g7-2-2-items.ts", 175], ["src/lib/grammar-practice/topics/g7-2-2-extra-items.ts", 105],
    ["src/lib/grammar-practice/topics/g7-2-2.ts", 125], ["src/lib/grammar-practice/topics/grade-7-topics-part2.ts", 30],
    ["src/lib/grammar-practice/topics/grade-7-topics.ts", 20], ["src/lib/grammar-practice/__tests__/g7-2-2.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) {
      assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(content), false, `${rel} must be pure TS`);
    }
  }
});
