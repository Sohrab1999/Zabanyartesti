import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST } from "../../../data/grade-7/grammar";
import { evaluatePracticeAnswer } from "../evaluator";
import { getGrammarPracticeTopic, hasGrammarPracticeTopic, listRegisteredPracticeTopicKeys } from "../registry";
import { checkRetrievalSubmission } from "../retrieval-checker";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, findPracticeItemById,
  getActiveSpecialCase, submitPracticeAnswer, submitSpecialCaseAnswer,
} from "../session-engine";
import { G7_0_2_TOPIC } from "../topics/g7-0-2";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("registry resolves 31+ topics including grade-7:g7-0-1 and g7-0-2 while isolating g7-1-1 and other books", () => {
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-0-1"), true);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-0-2"), true);
  assert.equal(getGrammarPracticeTopic("grade-7", "g7-0-2"), G7_0_2_TOPIC);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const keys = listRegisteredPracticeTopicKeys();
  assert.ok(keys.length >= 31, `Expected >= 31 topics, got ${keys.length}`);
  assert.ok(keys.includes("grade-7:g7-0-2"));
});

test("g7-0-2 aligns with the 18-row source table & notes, guards ghost erratum, and has zero raw backticks", () => {
  const sourceLesson = GRAMMAR_LESSON_LIST.find((l) => l.id === "g7-0-2");
  assert.ok(sourceLesson, "Expected g7-0-2 in src/data/grade-7/grammar.ts");
  const tableBlock = sourceLesson.blocks.find((b) => b.kind === "table");
  assert.ok(tableBlock && tableBlock.kind === "table" && tableBlock.rows);
  assert.equal(tableBlock.rows.length, 18);

  const textbookExamples = G7_0_2_TOPIC.examples.filter((e) => e.origin === "textbook");
  const supplementaryExamples = G7_0_2_TOPIC.examples.filter((e) => e.origin === "supplementary");
  assert.equal(textbookExamples.length, 5);
  assert.equal(supplementaryExamples.length, 3);
  const serialized = JSON.stringify(G7_0_2_TOPIC);
  for (const w of ["cheap", "shine", "photo", "think", "khazar", "zhila", "station", "Television", "Match", "natural", "ghost", "tough", "cup", "ceremony"]) {
    assert.ok(serialized.includes(w), `Expected textbook word '${w}' in g7-0-2 topic`);
  }
  assert.equal(/«غ»|صدای\s*«?غ»?|ghost[^.,]{0,25}\sغ(?:\s|$)/.test(serialized), false, "Must never teach ghost with print-erratum sound «غ»");
  assert.equal(serialized.includes("`"), false, "No raw backticks allowed in topic copy");
});

test("g7-0-2 supports case-insensitive digraph input, covers all 4 error codes, and keeps ambiguous fallback safe", () => {
  const ev = (id: string, rawInput: string, selectedOptionIndex?: number) => {
    const item = findPracticeItemById(G7_0_2_TOPIC, id)!;
    return evaluatePracticeAnswer({ item, topicErrorRules: G7_0_2_TOPIC.errorTaxonomy, rawInput, selectedOptionIndex });
  };

  assert.equal(ev("g7-0-2-q1", "چ و ش", 0).errorCode, "g7-0-2-ch-sh-swap");
  assert.equal(ev("g7-0-2-q2", "صدای جداگانهٔ پ + ه", 0).errorCode, "g7-0-2-ph-as-p-h");
  assert.equal(ev("g7-0-2-q5", "f").errorCode, "g7-0-2-ph-as-p-h");
  assert.equal(ev("g7-0-2-q5", "p h").errorCode, "g7-0-2-ph-as-p-h");
  assert.equal(ev("g7-0-2-sc1-diag", "cup", 0).errorCode, "g7-0-2-c-single-sound");
  assert.equal(ev("g7-0-2-sc1-c1", "ghost / tough", 0).errorCode, "g7-0-2-gh-position-missed");

  for (const [id, raw] of [["g7-0-2-q5", "PH"], ["g7-0-2-q5", "ph"], ["g7-0-2-q6", "TION"], ["g7-0-2-ref-2", "SH"], ["g7-0-2-sc1-c2", "GH"]] as const) {
    assert.equal(ev(id, raw).status, "correct", `${id} should accept ${raw}`);
  }
  const ambig = ev("g7-0-2-q5", "xyz");
  assert.equal(ambig.status, "ambiguous");
});

test("g7-0-2 full session completes with 6-h-digraph remediation, 6-step c/gh special case, 2-axis retrieval, pure LTR, and line caps", () => {
  const { decisionBranches = [], comparisonRows } = G7_0_2_TOPIC.remediation;
  assert.equal(decisionBranches.length, 3);
  assert.equal(comparisonRows.length, 4);
  for (const b of decisionBranches) assert.equal(PERSIAN_RE.test(b.choiceEn + b.exampleEn), false);
  for (const r of comparisonRows) assert.equal(PERSIAN_RE.test(r.leftFormulaEn + r.rightFormulaEn), false);
  assert.ok(G7_0_2_TOPIC.specialCase);
  for (const c of G7_0_2_TOPIC.specialCase.comparisons) assert.equal(PERSIAN_RE.test(c.generalEn + c.specialEn), false);

  let s = createPracticeSession(G7_0_2_TOPIC);
  for (const d of G7_0_2_TOPIC.diagnosticItems) s = answerDiagnosticItem(s, d.id, d.correctIndex);
  s = completeDiagnosticPhase(s);

  const firstThree = [
    { rawInput: "ش و چ", selectedOptionIndex: 1 },
    { rawInput: "ف (فوتو)", selectedOptionIndex: 1 },
    { rawInput: "tion -> station (شِن)", selectedOptionIndex: 2 },
  ];
  for (const ans of firstThree) s = advancePracticeQueue(submitPracticeAnswer(s, G7_0_2_TOPIC, ans), G7_0_2_TOPIC);

  s = submitPracticeAnswer(s, G7_0_2_TOPIC, { rawInput: "ch: shine | sh: cheap | ph: photo | th: think", selectedOptionIndex: 0 });
  assert.equal(s.lastFeedback?.errorCode, "g7-0-2-ch-sh-swap");
  s = submitPracticeAnswer(s, G7_0_2_TOPIC, { rawInput: "ch: cheap | sh: think | ph: photo | th: shine", selectedOptionIndex: 1 });
  assert.equal(s.phase, "remediation");
  s = acknowledgeRemediation(s);

  const answersById: Record<string, { rawInput: string; selectedOptionIndex?: number }> = {
    "g7-0-2-ref-1": { rawInput: "kh: خ | zh: ژ", selectedOptionIndex: 2 },
    "g7-0-2-ref-2": { rawInput: "sh" },
    "g7-0-2-q4": { rawInput: "ch: cheap | sh: shine | ph: photo | th: think", selectedOptionIndex: 3 },
    "g7-0-2-q5": { rawInput: "PH" },
    "g7-0-2-q6": { rawInput: "tion" },
    "g7-0-2-q7": { rawInput: "cheap / Match / natural", selectedOptionIndex: 2 },
    "g7-0-2-q8": { rawInput: "cheap Match cup ceremony" },
  };
  for (let i = 0; i < 10 && s.phase === "practice"; i++) {
    const id = s.queue[s.currentIndex]!;
    s = submitPracticeAnswer(s, G7_0_2_TOPIC, answersById[id]!);
    assert.equal(s.lastFeedback?.status, "correct", `Item ${id} should pass`);
    s = advancePracticeQueue(s, G7_0_2_TOPIC);
  }

  assert.equal(s.phase, "special-case");
  assert.equal(getActiveSpecialCase(s, G7_0_2_TOPIC)?.id, "g7-0-2-sc-c-gh-dual-sounds");
  for (let i = 0; i < 3; i++) s = advanceSpecialCaseStep(s, G7_0_2_TOPIC);
  s = submitSpecialCaseAnswer(s, G7_0_2_TOPIC, { rawInput: "cup", selectedOptionIndex: 0 });
  assert.equal(s.specialCase.step, 5);
  s = advanceSpecialCaseStep(s, G7_0_2_TOPIC);
  for (const a of [
    { rawInput: "ceremony", selectedOptionIndex: 2 },
    { rawInput: "photo / tough", selectedOptionIndex: 2 },
    { rawInput: "GH" },
  ]) s = submitSpecialCaseAnswer(s, G7_0_2_TOPIC, a);

  assert.equal(s.phase, "completed");
  assert.equal(s.specialCase.passed, true);
  assert.equal(s.correctFormats.length, 3);
  assert.equal(checkCompletionCriteria(s, G7_0_2_TOPIC).isComplete, true);

  const ret = checkRetrievalSubmission({
    "g7-0-2-ret-digraphs": "teacher: ch, fish: sh, mouth: th, telephone: ph",
    "g7-0-2-ret-contrast": "cup has k, ceremony has s, tough has f",
  }, G7_0_2_TOPIC.retrievalPrompt.prompts);
  assert.equal(ret.length, 2);
  assert.ok(ret.every((r) => r.isReady));

  const caps: readonly [string, number][] = [
    ["topics/g7-0-2-special-case.ts", 125],
    ["topics/g7-0-2-rules.ts", 145],
    ["topics/g7-0-2-items.ts", 175],
    ["topics/g7-0-2-extra-items.ts", 105],
    ["topics/g7-0-2.ts", 125],
    ["topics/grade-7-topics.ts", 20],
    ["__tests__/g7-0-1.test.ts", 185],
    ["__tests__/g7-0-2.test.ts", 185],
  ];
  for (const [rel, max] of caps) {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/lib/grammar-practice", rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (> ${max})`);
    if (!rel.startsWith("__tests__/")) {
      assert.equal(/from\s+["']react["']|\bwindow\.|\bdocument\./.test(src), false, `${rel} must be pure TS`);
    }
  }
});
