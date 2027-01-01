import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { QUESTIONS_LESSON_4 } from "../../../data/grade-7/questions-lesson-4";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G7_4_1_TOPIC } from "../topics/g7-4-1";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves grade-7:g7-4-1 alongside all Lesson 0..4 topics and isolates unregistered topics", () => {
  const active = [
    "g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2", "g7-1-3",
    "g7-2-1", "g7-2-2", "g7-2-3", "g7-3-1", "g7-3-2", "g7-3-3", "g7-4-1", "g7-4-2",
  ] as const;
  for (const id of active) assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-4-1"), G7_4_1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 43, `Expected >= 43 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-4-1"));
});

test("g7-4-1 aligns with page 73 examples, Lesson 4 source tests, reasoning boxes, and zero backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-4-1");
  assert.ok(sourceLesson, "Expected g7-4-1 in src/data/grade-7/grammar.ts");
  const exBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(exBlock && exBlock.kind === "examples");

  const textbookEn = G7_4_1_TOPIC.examples.filter((e) => e.origin === "textbook").map((e) => e.en);
  const supplementaryEn = G7_4_1_TOPIC.examples.filter((e) => e.origin === "supplementary").map((e) => e.en);
  assert.equal(textbookEn.length, 3);
  assert.equal(supplementaryEn.length, 4);
  for (const item of exBlock.items) {
    assert.ok(textbookEn.includes(item.en), `Expected textbook example '${item.en}'`);
  }

  const l4SourceTests = QUESTIONS_LESSON_4.filter((q) =>
    /This is ________ apple\.|She is ________ English teacher\.|جمع کلمهٔ «family»/.test(q.text),
  );
  assert.equal(l4SourceTests.length, 3, "Expected 3 direct g7-4-1 source tests in Lesson 4");

  const q3 = findPracticeItemById(G7_4_1_TOPIC, "g7-4-1-q3");
  const q8 = findPracticeItemById(G7_4_1_TOPIC, "g7-4-1-q8");
  assert.ok(q3?.reasoningQuestionFa && q3.reasoningChoicesFa && q3.reasoningChoicesFa.length >= 2);
  assert.ok(q8?.reasoningQuestionFa && q8.reasoningChoicesFa && q8.reasoningChoicesFa.length >= 2);

  const serialized = JSON.stringify(G7_4_1_TOPIC);
  for (const cue of ["An apple", "An English teacher", "family → families", "a big apple", "an old car", "babies / boys"]) {
    assert.ok(serialized.includes(cue), `Expected cue '${cue}' in g7-4-1 topic`);
  }
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in g7-4-1 topic copy");
});

test("g7-4-1 evaluator enforces grammar-over-spelling priority on familys/citys/babys, covers all 3 error codes, and keeps fallback safe", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G7_4_1_TOPIC, id)!, topicErrorRules: G7_4_1_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });

  for (const [id, wrong] of [
    ["g7-4-1-q5", "familys"], ["g7-4-1-q5", "familyes"], ["g7-4-1-q5", "family"],
    ["g7-4-1-q6", "citys"], ["g7-4-1-q6", "cityes"], ["g7-4-1-q6", "city"],
    ["g7-4-1-tr-1", "babys"], ["g7-4-1-tr-1", "babyes"], ["g7-4-1-tr-1", "baby"],
  ] as const) {
    const res = ev(id, wrong);
    assert.equal(res.status, "grammar-error", `${id} "${wrong}" must be grammar-error, not spelling-mistake`);
    assert.equal(res.errorCode, "g7-4-1-y-not-changed-to-ies");
  }

  assert.equal(ev("g7-4-1-q5", "a families").errorCode, "g7-4-1-a-an-before-plural");
  assert.equal(ev("g7-4-1-ref-2", "an").errorCode, "g7-4-1-a-an-checks-noun-not-adj");
  assert.equal(ev("g7-4-1-sc1-c1", "an").errorCode, "g7-4-1-a-an-checks-noun-not-adj");
  assert.equal(ev("g7-4-1-sc1-c2", "a").errorCode, "g7-4-1-a-an-checks-noun-not-adj");
  assert.equal(ev("g7-4-1-q7", "She has a orange bag.").errorCode, "g7-4-1-a-an-checks-noun-not-adj");
  assert.equal(ev("g7-4-1-tr-2", "a babies / a boys", 3).errorCode, "g7-4-1-a-an-before-plural");

  for (const [id, raw] of [
    ["g7-4-1-q5", "families"], ["g7-4-1-q6", "cities"], ["g7-4-1-q7", "She has an orange bag."],
    ["g7-4-1-q7", "She has an orange bag"], ["g7-4-1-ref-2", "a"], ["g7-4-1-tr-1", "babies"],
    ["g7-4-1-sc1-c1", "a"], ["g7-4-1-sc1-c2", "an"],
  ] as const) {
    assert.equal(ev(id, raw).status, "correct", `${id} should accept "${raw}"`);
  }
  assert.equal(ev("g7-4-1-q5", "banana").status, "ambiguous");
});

test("full g7-4-1 session covers diagnostic, pure-LTR remediation, 6-step special case, 3-part retrieval (9/9), and line caps", () => {
  for (const b of G7_4_1_TOPIC.remediation.decisionBranches ?? []) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const row of G7_4_1_TOPIC.remediation.comparisonRows) assert.equal(PERSIAN_RE.test(row.leftFormulaEn + row.rightFormulaEn), false);
  assert.ok(G7_4_1_TOPIC.specialCase);
  for (const pair of G7_4_1_TOPIC.specialCase.comparisons) assert.equal(PERSIAN_RE.test(pair.generalEn + pair.specialEn), false);

  let s = createPracticeSession(G7_4_1_TOPIC);
  for (const d of G7_4_1_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);
  for (const [raw, idx] of [["an", 0], ["a pen / an orange", 0], ["an", 0]] as const) {
    s = submitPracticeAnswer(s, G7_4_1_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_4_1_TOPIC);
  }

  s = submitPracticeAnswer(s, G7_4_1_TOPIC, { rawInput: "an big apple", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-4-1-a-an-checks-noun-not-adj");
  s = submitPracticeAnswer(s, G7_4_1_TOPIC, { rawInput: "a English teacher", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-4-1-ref-1": { rawInput: "an", selectedOptionIndex: 0 },
    "g7-4-1-ref-2": { rawInput: "a" },
    "g7-4-1-q4": { rawInput: "a big apple", selectedOptionIndex: 2 },
    "g7-4-1-q5": { rawInput: "families" },
    "g7-4-1-q6": { rawInput: "cities" },
    "g7-4-1-q7": { rawInput: "She has an orange bag." },
    "g7-4-1-q8": { rawInput: "an orange bag / two families", selectedOptionIndex: 0 },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_4_1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_4_1_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_4_1_TOPIC)?.id, "g7-4-1-sc-adj-before-noun-article");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_4_1_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_4_1_TOPIC, { rawInput: "a", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_4_1_TOPIC);
  for (const ans of [{ rawInput: "an", selectedOptionIndex: 0 }, { rawInput: "a" }, { rawInput: "an" }]) {
    s = submitSpecialCaseAnswer(s, G7_4_1_TOPIC, ans);
  }

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_4_1_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    { "g7-4-1-ret-vowel-noun": "This is an orange.", "g7-4-1-ret-adj-noun": "an old car", "g7-4-1-ret-y-plural": "There are two families." },
    G7_4_1_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 3);
  assert.equal(ret.reduce((acc, r) => acc + r.checks.filter((c) => c.passed).length, 0), 9);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g7-4-1-special-case.ts", 125], ["src/lib/grammar-practice/topics/g7-4-1-rules.ts", 145],
    ["src/lib/grammar-practice/topics/g7-4-1-items.ts", 175], ["src/lib/grammar-practice/topics/g7-4-1-extra-items.ts", 105],
    ["src/lib/grammar-practice/topics/g7-4-1.ts", 125], ["src/lib/grammar-practice/topics/grade-7-topics-part2.ts", 30],
    ["src/lib/grammar-practice/topics/grade-7-topics.ts", 20], ["src/lib/grammar-practice/__tests__/g7-4-1.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(content), false);
  }
});
