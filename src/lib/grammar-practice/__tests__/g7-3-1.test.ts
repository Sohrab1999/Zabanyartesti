import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { QUESTIONS_LESSON_3 } from "../../../data/grade-7/questions-lesson-3";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G7_3_1_TOPIC } from "../topics/g7-3-1";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 40 topics including grade-7:g7-0-1..g7-3-1 while isolating g7-3-2 and other books", () => {
  for (const id of ["g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2", "g7-1-3", "g7-2-1", "g7-2-2", "g7-2-3", "g7-3-1", "g7-4-2"] as const) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-3-1"), G7_3_1_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 40, `Expected >= 40 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-3-1"));
});

test("g7-3-1 aligns with page 60-61 examples, Lesson 3 source tests, reasoning boxes, and zero backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-3-1");
  assert.ok(sourceLesson, "Expected g7-3-1 in src/data/grade-7/grammar.ts");
  const exBlock = sourceLesson.blocks.find((b) => b.kind === "examples");
  assert.ok(exBlock && exBlock.kind === "examples");

  const textbookEn = G7_3_1_TOPIC.examples.filter((e) => e.origin === "textbook").map((e) => e.en);
  const supplementaryEn = G7_3_1_TOPIC.examples.filter((e) => e.origin === "supplementary").map((e) => e.en);
  assert.equal(textbookEn.length, 3);
  assert.equal(supplementaryEn.length, 4);
  for (const item of exBlock.items) {
    assert.ok(textbookEn.includes(item.en), `Expected textbook example '${item.en}'`);
  }

  const l3Tests = QUESTIONS_LESSON_3.filter((q) =>
    /Nine________|Six________|«۴۱»|«۲۰»|«سوم»|عدد ترتیبی \(ordinal\)/.test(q.text),
  );
  assert.equal(l3Tests.length, 6, "Expected 6 direct g7-3-1 source tests in Lesson 3");

  const q7 = findPracticeItemById(G7_3_1_TOPIC, "g7-3-1-q7");
  const tr2 = findPracticeItemById(G7_3_1_TOPIC, "g7-3-1-tr-2");
  assert.ok(q7?.reasoningQuestionFa && q7.reasoningChoicesFa && q7.reasoningChoicesFa.length >= 2);
  assert.ok(tr2?.reasoningQuestionFa && tr2.reasoningChoicesFa && tr2.reasoningChoicesFa.length >= 2);

  const serialized = JSON.stringify(G7_3_1_TOPIC);
  for (const cue of ["twenty-one", "twenty-three", "forty-one", "My birthday is on the third of May.", "twelfth", "forty"]) {
    assert.ok(serialized.includes(cue), `Expected cue '${cue}' in g7-3-1 topic`);
  }
  assert.equal(serialized.includes("مجذور ده"), false, "Should use accurate 'ده‌تایی‌ها' phrasing instead of 'مجذور ده'");
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in g7-3-1 topic copy");
});

test("g7-3-1 evaluator enforces grammar-over-spelling priority on fourty, threeth, twenty three, and keeps fallback safe", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) =>
    evaluatePracticeAnswer({ item: findPracticeItemById(G7_3_1_TOPIC, id)!, topicErrorRules: G7_3_1_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });

  for (const wrong of ["twenty and three", "twenty three"] as const) {
    const res = ev("g7-3-1-q5", wrong);
    assert.equal(res.status, "grammar-error", `q5 "${wrong}" must be grammar-error`);
    assert.equal(res.errorCode, "g7-3-1-and-in-two-digit");
  }
  assert.equal(ev("g7-3-1-q5", "twenty-third").errorCode, "g7-3-1-cardinal-vs-ordinal");

  for (const wrong of ["threeth", "three-th"] as const) {
    const res = ev("g7-3-1-q6", wrong);
    assert.equal(res.status, "grammar-error", `q6 "${wrong}" must be grammar-error`);
    assert.equal(res.errorCode, "g7-3-1-regularized-ordinal");
  }
  assert.equal(ev("g7-3-1-q6", "three").errorCode, "g7-3-1-cardinal-vs-ordinal");

  const fourtyRes = ev("g7-3-1-tr-1", "fourty");
  assert.equal(fourtyRes.status, "grammar-error", "fourty must be grammar-error, not spelling-mistake");
  assert.equal(fourtyRes.errorCode, "g7-3-1-teen-ty-confusion");

  const sc1c1 = G7_3_1_TOPIC.specialCase!.consolidationItems[0]!;
  const evItem = (item: typeof sc1c1, rawInput: string) =>
    evaluatePracticeAnswer({ item, topicErrorRules: G7_3_1_TOPIC.errorTaxonomy, rawInput });
  assert.equal(evItem(sc1c1, "thirty-threeth").errorCode, "g7-3-1-regularized-ordinal");
  assert.equal(evItem(sc1c1, "thirty-three").errorCode, "g7-3-1-cardinal-vs-ordinal");
  assert.equal(evItem(sc1c1, "thirty third").errorCode, "g7-3-1-and-in-two-digit");
  assert.equal(evItem(sc1c1, "thirty-third").status, "correct");
  assert.equal(ev("g7-3-1-ref-2", "twentieth-first").errorCode, "g7-3-1-regularized-ordinal");

  for (const [id, raw] of [
    ["g7-3-1-q5", "twenty-three"], ["g7-3-1-q6", "third"], ["g7-3-1-q8", "My birthday is on the third of May."],
    ["g7-3-1-ref-2", "twenty-first"], ["g7-3-1-tr-1", "forty"],
  ] as const) {
    assert.equal(ev(id, raw).status, "correct", `${id} should accept "${raw}"`);
  }
  assert.equal(ev("g7-3-1-q5", "banana").status, "ambiguous");
});

test("full g7-3-1 session covers diagnostic, remediation (pure LTR), 6-step special case, retrieval, and line caps", () => {
  for (const b of G7_3_1_TOPIC.remediation.decisionBranches ?? []) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const row of G7_3_1_TOPIC.remediation.comparisonRows) assert.equal(PERSIAN_RE.test(row.leftFormulaEn + row.rightFormulaEn), false);
  assert.ok(G7_3_1_TOPIC.specialCase);
  for (const pair of G7_3_1_TOPIC.specialCase.comparisons) assert.equal(PERSIAN_RE.test(pair.generalEn + pair.specialEn), false);

  let s = createPracticeSession(G7_3_1_TOPIC);
  for (const d of G7_3_1_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);
  for (const [raw, idx] of [["twenty", 0], ["forty-one", 0], ["third", 0]] as const) {
    s = submitPracticeAnswer(s, G7_3_1_TOPIC, { rawInput: raw, selectedOptionIndex: idx });
    assert.equal(s.lastFeedback?.status, "correct");
    s = advancePracticeQueue(s, G7_3_1_TOPIC);
  }

  s = submitPracticeAnswer(s, G7_3_1_TOPIC, { rawInput: "fiveth", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-3-1-regularized-ordinal");
  s = submitPracticeAnswer(s, G7_3_1_TOPIC, { rawInput: "fifthth", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-3-1-ref-1": { rawInput: "twelfth", selectedOptionIndex: 0 },
    "g7-3-1-ref-2": { rawInput: "twenty-first" },
    "g7-3-1-q4": { rawInput: "fifth", selectedOptionIndex: 2 },
    "g7-3-1-q5": { rawInput: "twenty-three" },
    "g7-3-1-q6": { rawInput: "third" },
    "g7-3-1-q7": { rawInput: "two / second", selectedOptionIndex: 0 },
    "g7-3-1-q8": { rawInput: "My birthday is on the third of May." },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_3_1_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_3_1_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_3_1_TOPIC)?.id, "g7-3-1-sc-compound-ordinals");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_3_1_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_3_1_TOPIC, { rawInput: "twenty-twoth", selectedOptionIndex: 1 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_3_1_TOPIC);
  for (const ans of [{ rawInput: "twenty-second", selectedOptionIndex: 0 }, { rawInput: "thirty-third" }, { rawInput: "twelfth / thirty-first", selectedOptionIndex: 0 }]) {
    s = submitSpecialCaseAnswer(s, G7_3_1_TOPIC, ans);
  }

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_3_1_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission(
    { "g7-3-1-ret-date": "the thirty-first day", "g7-3-1-ret-rank": "the fifth student" },
    G7_3_1_TOPIC.retrievalPrompt.prompts,
  );
  assert.equal(ret.length, 2);
  assert.equal(ret.every((r) => r.isReady && r.checks.length === 3), true);

  const caps: readonly [string, number][] = [
    ["src/lib/grammar-practice/topics/g7-3-1-special-case.ts", 125], ["src/lib/grammar-practice/topics/g7-3-1-rules.ts", 155],
    ["src/lib/grammar-practice/topics/g7-3-1-items.ts", 175], ["src/lib/grammar-practice/topics/g7-3-1-extra-items.ts", 105],
    ["src/lib/grammar-practice/topics/g7-3-1.ts", 125], ["src/lib/grammar-practice/topics/grade-7-topics-part2.ts", 30],
    ["src/lib/grammar-practice/topics/grade-7-topics.ts", 20], ["src/lib/grammar-practice/__tests__/g7-3-1.test.ts", 185],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    if (!rel.includes("__tests__/")) assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(content), false);
  }
});
