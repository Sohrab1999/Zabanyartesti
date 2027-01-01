import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  getPracticeRecordForLesson,
  normalizeGrammarStudioState,
  removePracticeRecord,
  toggleBookLessonCompleted,
  upsertPracticeRecord,
} from "../../../components/book/grammar/grammar-state-model";
import { hasGrammarPracticeTopic } from "../registry";

test("Step 3: grade-7 active topics (g7-0-1..g7-3-3, g7-4-2) stay isolated from unregistered topics, other books, and completedByBook", () => {
  const activeG7 = ["g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2", "g7-1-3", "g7-2-1", "g7-2-2", "g7-2-3", "g7-3-1", "g7-3-2", "g7-3-3", "g7-4-2"] as const;
  const prevG7 = ["g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2", "g7-1-3", "g7-2-1", "g7-2-2", "g7-2-3", "g7-3-1", "g7-3-2", "g7-4-2"] as const;
  for (const id of activeG7) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const mkRec = (passedAt: number, err: string, count = 8) => ({
    passed: true, passedAt, correctCount: count,
    formatsPassed: ["mcq", "fill-blank", "word-order"] as const,
    specialCasePassed: true, lastErrorCodes: [err],
  });
  const base = normalizeGrammarStudioState({
    completedByBook: { "vision-one": ["l4-g3"], "grade-11": ["g11-3-3"], "grade-12": ["g12-3-2"], "grade-7": ["g7-0-1"] },
    practiceProgressByBook: {
      "vision-one": { "l4-g3": mkRec(1700000010000, "l4g3-regularized-irregular-adverb") },
      "grade-11": { "g11-3-3": mkRec(1700000100000, "g11-3-3-to-after-make-let") },
      "grade-12": { "g12-3-2": mkRec(1700001000000, "g12-3-2-missing-be", 10) },
      "grade-7": {
        "g7-0-1": mkRec(1700002000000, "g7-0-1-lowercase-proper-noun"),
        "g7-0-2": mkRec(1700003000000, "g7-0-2-ch-sh-swap"),
        "g7-0-3": mkRec(1700004000000, "g7-0-3-subject-instead-of-possessive"),
        "g7-1-1": mkRec(1700005000000, "g7-1-1-your-my-no-shift"),
        "g7-1-2": mkRec(1700006000000, "g7-1-2-its-vs-it-is"),
        "g7-1-3": mkRec(1700007000000, "g7-1-3-miss-mrs-ms-confusion"),
        "g7-2-1": mkRec(1700008000000, "g7-2-1-this-these-spelling"),
        "g7-2-2": mkRec(1700009000000, "g7-2-2-verb-inflected-after-can"),
        "g7-2-3": mkRec(1700010000000, "g7-2-3-plural-apostrophe-position"),
        "g7-3-1": mkRec(1700012000000, "g7-3-1-regularized-ordinal"),
        "g7-3-2": mkRec(1700013000000, "g7-3-2-decimal-as-whole-number"),
        "g7-4-2": mkRec(1700011000000, "g7-4-2-contracted-positive-short-answer"),
      },
    },
  });

  const withG733 = upsertPracticeRecord(base.practiceProgressByBook, "grade-7", "g7-3-3", {
    passed: true, passedAt: 1700014000000, correctCount: 8,
    formatsPassed: ["mcq", "fill-blank", "word-order", "mcq"], specialCasePassed: true,
    lastErrorCodes: ["g7-3-3-in-on-swap"],
  });
  const saved = normalizeGrammarStudioState({ ...base, practiceProgressByBook: withG733 });

  const g733Rec = getPracticeRecordForLesson(saved, "grade-7", "g7-3-3");
  assert.equal(g733Rec?.passed, true);
  assert.deepEqual(g733Rec?.formatsPassed, ["mcq", "fill-blank", "word-order"]);
  for (const id of prevG7) {
    assert.equal(getPracticeRecordForLesson(saved, "grade-7", id)?.passed, true);
  }
  assert.equal(getPracticeRecordForLesson(saved, "grade-7", "g7-5-2"), undefined);
  assert.equal(getPracticeRecordForLesson(saved, "vision-one", "l4-g3")?.passed, true);
  assert.equal(getPracticeRecordForLesson(saved, "grade-11", "g11-3-3")?.passed, true);
  assert.equal(getPracticeRecordForLesson(saved, "grade-12", "g12-3-2")?.passed, true);
  assert.deepEqual(saved.completedByBook["grade-7"], ["g7-0-1"]);

  const toggledCompleted = toggleBookLessonCompleted(saved.completedByBook, "grade-7", "g7-3-3");
  assert.deepEqual(toggledCompleted["grade-7"], ["g7-0-1", "g7-3-3"]);
  assert.equal(getPracticeRecordForLesson(saved, "grade-7", "g7-3-3")?.passed, true);

  const clearedG12 = removePracticeRecord(saved.practiceProgressByBook, "grade-12", "g12-3-2");
  assert.equal(clearedG12["grade-12"]?.["g12-3-2"], undefined);
  for (const id of activeG7) {
    assert.equal(clearedG12["grade-7"]?.[id]?.passed, true);
  }

  const clearedG733 = removePracticeRecord(saved.practiceProgressByBook, "grade-7", "g7-3-3");
  assert.equal(clearedG733["grade-7"]?.["g7-3-3"], undefined);
  for (const id of prevG7) {
    assert.equal(clearedG733["grade-7"]?.[id]?.passed, true);
  }
  assert.equal(clearedG733["vision-one"]?.["l4-g3"]?.passed, true);
  assert.equal(clearedG733["grade-11"]?.["g11-3-3"]?.passed, true);
  assert.equal(clearedG733["grade-12"]?.["g12-3-2"]?.passed, true);
  assert.deepEqual(saved.completedByBook["grade-7"], ["g7-0-1"]);
});

test("Step 3: all Grade 7 domain/content files (g7-0-1..g7-3-3, g7-4-2) and shared barrels obey line caps and pure TS isolation", () => {
  const gp = "src/lib/grammar-practice/";
  const topicSpecs: readonly [string, number, number][] = [
    ["g7-0-1", 145, 120], ["g7-0-2", 145, 125], ["g7-0-3", 145, 125],
    ["g7-1-1", 145, 125], ["g7-1-2", 155, 125], ["g7-1-3", 145, 125],
    ["g7-2-1", 145, 125], ["g7-2-2", 145, 125], ["g7-2-3", 155, 125],
    ["g7-3-1", 155, 125], ["g7-3-2", 145, 125], ["g7-3-3", 145, 125],
    ["g7-4-2", 155, 125],
  ];
  const domainPairs: readonly [string, string, string][] = [
    ["alphabet-capitalization.ts", "retrieval-alphabet.ts", "alphabet-retrieval.test.ts"],
    ["letter-combinations.ts", "retrieval-letter-combinations.ts", "letter-combinations-retrieval.test.ts"],
    ["pronouns-possessives.ts", "retrieval-pronouns-possessives.ts", "pronouns-possessives-retrieval.test.ts"],
    ["introducing-yourself.ts", "retrieval-introducing-yourself.ts", "introducing-yourself-retrieval.test.ts"],
    ["verb-to-be.ts", "retrieval-verb-to-be.ts", "verb-to-be-retrieval.test.ts"],
    ["titles-of-respect.ts", "retrieval-titles-of-respect.ts", "titles-of-respect-retrieval.test.ts"],
    ["demonstratives.ts", "retrieval-demonstratives.ts", "demonstratives-retrieval.test.ts"],
    ["who-and-can.ts", "retrieval-who-and-can.ts", "who-and-can-retrieval.test.ts"],
    ["meeting-possessive-s.ts", "retrieval-meeting-possessive-s.ts", "meeting-possessive-s-retrieval.test.ts"],
    ["cardinal-ordinal-numbers.ts", "retrieval-cardinal-ordinal-numbers.ts", "cardinal-ordinal-numbers-retrieval.test.ts"],
    ["decimals-fractions-percent.ts", "retrieval-decimals-fractions-percent.ts", "decimals-fractions-percent-retrieval.test.ts"],
    ["days-and-months.ts", "retrieval-days-and-months.ts", "days-and-months-retrieval.test.ts"],
    ["to-be-questions-short-answers.ts", "retrieval-to-be-questions-short-answers.ts", "to-be-questions-short-answers-retrieval.test.ts"],
  ];
  const caps: [string, number][] = [
    [`${gp}types.ts`, 120], [`${gp}normalizer.ts`, 140], [`${gp}evaluator.ts`, 175],
    [`${gp}retrieval-target-types-grade-7.ts`, 20], [`${gp}retrieval-target-types-grade-7-part2.ts`, 30],
    [`${gp}retrieval-target-types.ts`, 35], [`${gp}retrieval-grade-7.ts`, 35],
    [`${gp}retrieval-grade-7-part2.ts`, 35], [`${gp}retrieval-dispatch.ts`, 45],
    [`${gp}registry.ts`, 50], [`${gp}topics/grade-7-topics.ts`, 20], [`${gp}topics/grade-7-topics-part2.ts`, 30],
    [`${gp}__tests__/grade-7-studio-guard.test.ts`, 175],
  ];
  for (const [dom, ret, retTest] of domainPairs) {
    caps.push([`${gp}${dom}`, 145], [`${gp}${ret}`, 155], [`${gp}__tests__/${retTest}`, 165]);
  }
  for (const [id, rulesCap, topicCap] of topicSpecs) {
    caps.push(
      [`${gp}topics/${id}-special-case.ts`, 125], [`${gp}topics/${id}-rules.ts`, rulesCap],
      [`${gp}topics/${id}-items.ts`, 175], [`${gp}topics/${id}-extra-items.ts`, 105],
      [`${gp}topics/${id}.ts`, topicCap], [`${gp}__tests__/${id}.test.ts`, 185],
    );
  }
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
  const upgradeTestLines = fs
    .readFileSync(path.resolve(process.cwd(), "src/lib/grammar-studio-upgrade.test.ts"), "utf8")
    .split("\n").length;
  assert.equal(upgradeTestLines, 185);
});
