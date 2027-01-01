import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { QUESTIONS_LESSON_1 } from "../../../data/grade-7/questions-lesson-1";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G7_1_2_TOPIC } from "../topics/g7-1-2";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 34 topics including grade-7:g7-0-1..g7-1-2 while isolating g7-1-3 and other books", () => {
  for (const id of ["g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2"] as const) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-1-2"), G7_1_2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 34, `Expected >= 34 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-1-2"));
});

test("g7-1-2 aligns with page 48-49 source examples & 8-row table, covers all 4 Lesson 1 to-be tests, and has zero backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-1-2");
  assert.ok(sourceLesson, "Expected g7-1-2 in src/data/grade-7/grammar.ts");
  const tableBlock = sourceLesson.blocks.find((b) => b.kind === "table");
  assert.ok(tableBlock && tableBlock.kind === "table" && tableBlock.rows?.length === 8);
  const examplesBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(examplesBlock && examplesBlock.kind === "examples" && examplesBlock.items);

  const textbookEn = G7_1_2_TOPIC.examples.filter((e) => e.origin === "textbook").map((e) => e.en);
  const supplementaryEn = G7_1_2_TOPIC.examples.filter((e) => e.origin === "supplementary").map((e) => e.en);
  assert.deepEqual(textbookEn, examplesBlock.items.map((ex) => ex.en));
  assert.equal(supplementaryEn.length, 3);

  const toBeSourceTests = QUESTIONS_LESSON_1.filter((q) =>
    /I ________ a student\.|She ________ my English teacher\.|We ________ in the classroom\.|مخفف درست «They are»/.test(q.text),
  );
  assert.equal(toBeSourceTests.length, 4, "Expected 4 g7-1-2 source tests in Lesson 1");

  const serialized = JSON.stringify(G7_1_2_TOPIC);
  for (const cue of ["I am a student.", "She is my English teacher.", "We are in the classroom.", "They're", "Tell me your name.", "Let's talk to him.", "many friends"]) {
    assert.ok(serialized.includes(cue), `Expected source cue '${cue}' in g7-1-2 topic`);
  }
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in g7-1-2 topic copy");
});

test("g7-1-2 evaluator covers all 4 error codes, accepts full/contracted forms, guards Its as grammar-error (not typo), and keeps fallback safe", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) => {
    const item = findPracticeItemById(G7_1_2_TOPIC, id)!;
    return evaluatePracticeAnswer({ item, topicErrorRules: G7_1_2_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });
  };

  assert.equal(ev("g7-1-2-q1", "is", 1).errorCode, "g7-1-2-be-agreement");
  assert.equal(ev("g7-1-2-q3", "They is", 0).errorCode, "g7-1-2-be-agreement");
  assert.equal(ev("g7-1-2-q7", "Tell I your name. I have many friends.", 0).errorCode, "g7-1-2-subject-pronoun-after-verb-prep");
  assert.equal(ev("g7-1-2-q7", "Tell me your name. I have many friend.", 1).errorCode, "g7-1-2-singular-after-many");
  assert.equal(ev("g7-1-2-q7", "Its my book. Tell me your name.", 2).errorCode, "g7-1-2-its-vs-it-is");

  for (const [id, raw] of [
    ["g7-1-2-q5", "is"], ["g7-1-2-q5", "IS"], ["g7-1-2-q5", "'s"],
    ["g7-1-2-q6", "am"], ["g7-1-2-q6", "'m"],
    ["g7-1-2-q8", "Let's talk to him."], ["g7-1-2-q8", "Let's talk to him"],
    ["g7-1-2-ref-2", "are"], ["g7-1-2-ref-2", "'re"],
    ["g7-1-2-sc1-c1", "You are"], ["g7-1-2-sc1-c1", "you're"],
    ["g7-1-2-sc1-c2", "It is"], ["g7-1-2-sc1-c2", "It's"],
  ] as const) {
    assert.equal(ev(id, raw).status, "correct", `${id} should accept "${raw}"`);
  }

  const itsGuard = ev("g7-1-2-sc1-c2", "Its");
  assert.equal(itsGuard.status, "grammar-error");
  assert.equal(itsGuard.errorCode, "g7-1-2-its-vs-it-is");
  assert.equal(ev("g7-1-2-sc1-c1", "you is").errorCode, "g7-1-2-be-agreement");
  assert.equal(ev("g7-1-2-q5", "are").errorCode, "g7-1-2-be-agreement");
  assert.equal(ev("g7-1-2-q5", "banana").status, "ambiguous");
});

test("full g7-1-2 session covers diagnostic, 3-column remediation (pure LTR), 6-step You/It's cycle, retrieval, and line caps", () => {
  for (const b of G7_1_2_TOPIC.remediation.decisionBranches ?? []) {
    assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  }
  for (const row of G7_1_2_TOPIC.remediation.comparisonRows) {
    assert.equal(PERSIAN_RE.test(row.leftFormulaEn + row.rightFormulaEn), false);
  }
  assert.ok(G7_1_2_TOPIC.specialCase);
  for (const pair of G7_1_2_TOPIC.specialCase.comparisons) {
    assert.equal(PERSIAN_RE.test(pair.generalEn + pair.specialEn), false);
  }

  let s = createPracticeSession(G7_1_2_TOPIC);
  for (const d of G7_1_2_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  for (const [raw, idx] of [["am", 0], ["are", 2], ["They're", 2]] as const) {
    s = submitPracticeAnswer(s, G7_1_2_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_1_2_TOPIC);
  }

  // Trigger 3-column am/is/are remediation with 2 consecutive be-agreement errors on q4
  s = submitPracticeAnswer(s, G7_1_2_TOPIC, { rawInput: "She are a student and they are friends.", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-1-2-be-agreement");
  s = submitPracticeAnswer(s, G7_1_2_TOPIC, { rawInput: "She is a student and they is friends.", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-1-2-ref-1": { rawInput: "is", selectedOptionIndex: 1 },
    "g7-1-2-ref-2": { rawInput: "'re" },
    "g7-1-2-q4": { rawInput: "She is a student and they are friends.", selectedOptionIndex: 3 },
    "g7-1-2-q5": { rawInput: "'s" },
    "g7-1-2-q6": { rawInput: "'m" },
    "g7-1-2-q7": { rawInput: "Tell me your name. I have many friends.", selectedOptionIndex: 3 },
    "g7-1-2-q8": { rawInput: "Let's talk to him." },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_1_2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_1_2_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_1_2_TOPIC)?.id, "g7-1-2-sc-you-are-and-its-apostrophe");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_1_2_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_1_2_TOPIC, { rawInput: "You are my friend. / Its a pen.", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_1_2_TOPIC);
  for (const ans of [
    { rawInput: "You are my friend. / It's a pen.", selectedOptionIndex: 3 },
    { rawInput: "You're" },
    { rawInput: "It's" },
  ]) s = submitSpecialCaseAnswer(s, G7_1_2_TOPIC, ans);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_1_2_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    {
      "g7-1-2-ret-intro": "I am Reza. My sister is Sara. We are students.",
      "g7-1-2-ret-pos": "It's my school and we have many books.",
    },
    G7_1_2_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.equal(ret.every((r) => r.isReady), true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g7-1-2-special-case.ts", 125],
    ["src/lib/grammar-practice/topics/g7-1-2-rules.ts", 155],
    ["src/lib/grammar-practice/topics/g7-1-2-items.ts", 175],
    ["src/lib/grammar-practice/topics/g7-1-2-extra-items.ts", 105],
    ["src/lib/grammar-practice/topics/g7-1-2.ts", 125],
    ["src/lib/grammar-practice/topics/grade-7-topics.ts", 20],
    ["src/lib/grammar-practice/__tests__/g7-1-2.test.ts", 185],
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
