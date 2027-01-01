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

test("Step 3 (Part 2): grade-7 Lesson 4-8 active topics (g7-4-1..g7-8-1) stay isolated from unregistered topics, other books, and completedByBook", () => {
  const part2Active = ["g7-4-1", "g7-4-2", "g7-5-1", "g7-5-2", "g7-5-3", "g7-6-1", "g7-7-1", "g7-7-2", "g7-8-1"] as const;
  const priorActive = [
    "g7-0-1", "g7-0-2", "g7-0-3", "g7-1-1", "g7-1-2", "g7-1-3",
    "g7-2-1", "g7-2-2", "g7-2-3", "g7-3-1", "g7-3-2", "g7-3-3",
  ] as const;

  for (const id of [...priorActive, ...part2Active]) {
    assert.equal(hasGrammarPracticeTopic("grade-7", id), true);
  }
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const mkRec = (passedAt: number, err: string, count = 8) => ({
    passed: true, passedAt, correctCount: count,
    formatsPassed: ["mcq", "fill-blank", "word-order"] as const,
    specialCasePassed: true, lastErrorCodes: [err],
  });

  const base = normalizeGrammarStudioState({
    completedByBook: { "vision-one": ["l4-g3"], "grade-11": ["g11-3-3"], "grade-12": ["g12-3-2"], "grade-7": ["g7-3-3"] },
    practiceProgressByBook: {
      "vision-one": { "l4-g3": mkRec(1700000010000, "l4g3-regularized-irregular-adverb") },
      "grade-11": { "g11-3-3": mkRec(1700000100000, "g11-3-3-to-after-make-let") },
      "grade-12": { "g12-3-2": mkRec(1700001000000, "g12-3-2-missing-be", 10) },
      "grade-7": {
        "g7-4-1": mkRec(1700015000000, "g7-4-1-a-an-checks-noun-not-adj"),
        "g7-5-1": mkRec(1700016000000, "g7-5-1-singular-verb-with-pair-item"),
        "g7-5-3": mkRec(1700017000000, "g7-5-3-missing-to-be"),
        "g7-6-1": mkRec(1700018000000, "g7-6-1-keeping-place-in-question"),
        "g7-7-1": mkRec(1700019000000, "g7-7-1-hour-not-incremented-with-to"),
        "g7-7-2": mkRec(1700020000000, "g7-7-2-persian-address-order"),
      },
    },
  });

  const withG781 = upsertPracticeRecord(base.practiceProgressByBook, "grade-7", "g7-8-1", {
    passed: true, passedAt: 1700021000000, correctCount: 8,
    formatsPassed: ["mcq", "fill-blank", "word-order", "mcq"], specialCasePassed: true,
    lastErrorCodes: ["g7-8-1-how-about-vs-lets-structure"],
  });
  const saved = normalizeGrammarStudioState({ ...base, practiceProgressByBook: withG781 });

  const g781Rec = getPracticeRecordForLesson(saved, "grade-7", "g7-8-1");
  assert.equal(g781Rec?.passed, true);
  assert.deepEqual(g781Rec?.formatsPassed, ["mcq", "fill-blank", "word-order"]);
  assert.equal(getPracticeRecordForLesson(saved, "grade-7", "g7-7-2")?.passed, true);
  assert.equal(getPracticeRecordForLesson(saved, "grade-7", "g7-5-2"), undefined);
  assert.equal(getPracticeRecordForLesson(saved, "vision-one", "l4-g3")?.passed, true);
  assert.equal(getPracticeRecordForLesson(saved, "grade-11", "g11-3-3")?.passed, true);
  assert.equal(getPracticeRecordForLesson(saved, "grade-12", "g12-3-2")?.passed, true);
  assert.deepEqual(saved.completedByBook["grade-7"], ["g7-3-3"]);

  const toggledCompleted = toggleBookLessonCompleted(saved.completedByBook, "grade-7", "g7-8-1");
  assert.deepEqual(toggledCompleted["grade-7"], ["g7-3-3", "g7-8-1"]);
  assert.equal(getPracticeRecordForLesson(saved, "grade-7", "g7-8-1")?.passed, true);

  const clearedG781 = removePracticeRecord(saved.practiceProgressByBook, "grade-7", "g7-8-1");
  assert.equal(clearedG781["grade-7"]?.["g7-8-1"], undefined);
  for (const prev of ["g7-7-2", "g7-7-1", "g7-6-1", "g7-5-3", "g7-5-1", "g7-4-1"]) {
    assert.equal(clearedG781["grade-7"]?.[prev]?.passed, true);
  }
  assert.equal(clearedG781["vision-one"]?.["l4-g3"]?.passed, true);
  assert.equal(clearedG781["grade-11"]?.["g11-3-3"]?.passed, true);
  assert.equal(clearedG781["grade-12"]?.["g12-3-2"]?.passed, true);
  assert.deepEqual(saved.completedByBook["grade-7"], ["g7-3-3"]);
});

test("Step 3 (Part 2): all Grade 7 Lesson 4-8 domain/content files and part2 barrels obey line caps and pure TS isolation", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types-grade-7-part2.ts`, 35],
    [`${gp}retrieval-grade-7-part2.ts`, 40],
    [`${gp}topics/grade-7-topics-part2.ts`, 35],
    [`${gp}a-an-plural-rules.ts`, 145],
    [`${gp}retrieval-a-an-plural-rules.ts`, 155],
    [`${gp}__tests__/a-an-plural-rules-retrieval.test.ts`, 165],
    [`${gp}topics/g7-4-1-special-case.ts`, 125],
    [`${gp}topics/g7-4-1-rules.ts`, 145],
    [`${gp}topics/g7-4-1-items.ts`, 175],
    [`${gp}topics/g7-4-1-extra-items.ts`, 105],
    [`${gp}topics/g7-4-1.ts`, 125],
    [`${gp}__tests__/g7-4-1.test.ts`, 185],
    [`${gp}always-plural-pair-items.ts`, 145],
    [`${gp}retrieval-always-plural-pair-items.ts`, 155],
    [`${gp}__tests__/always-plural-pair-items-retrieval.test.ts`, 165],
    [`${gp}topics/g7-5-1-special-case.ts`, 125],
    [`${gp}topics/g7-5-1-rules.ts`, 145],
    [`${gp}topics/g7-5-1-items.ts`, 175],
    [`${gp}topics/g7-5-1-extra-items.ts`, 105],
    [`${gp}topics/g7-5-1.ts`, 125], [`${gp}__tests__/g7-5-1.test.ts`, 185],
    [`${gp}present-simple-g7.ts`, 155], [`${gp}retrieval-present-simple-g7.ts`, 155], [`${gp}__tests__/present-simple-g7-retrieval.test.ts`, 170],
    [`${gp}topics/g7-5-2-special-case.ts`, 130], [`${gp}topics/g7-5-2-rules.ts`, 155], [`${gp}topics/g7-5-2-items.ts`, 180],
    [`${gp}topics/g7-5-2-extra-items.ts`, 115], [`${gp}topics/g7-5-2.ts`, 135], [`${gp}__tests__/g7-5-2.test.ts`, 185],
    [`${gp}present-continuous-adjectives.ts`, 155], [`${gp}retrieval-present-continuous-adjectives.ts`, 160],
    [`${gp}__tests__/present-continuous-adjectives-retrieval.test.ts`, 170],
    [`${gp}topics/g7-5-3-special-case.ts`, 130], [`${gp}topics/g7-5-3-rules.ts`, 155],
    [`${gp}topics/g7-5-3-items.ts`, 180], [`${gp}topics/g7-5-3-extra-items.ts`, 110],
    [`${gp}topics/g7-5-3.ts`, 135], [`${gp}__tests__/g7-5-3.test.ts`, 185],
    [`${gp}where-and-what-questions.ts`, 155], [`${gp}retrieval-where-and-what-questions.ts`, 160],
    [`${gp}__tests__/where-and-what-questions-retrieval.test.ts`, 170],
    [`${gp}topics/g7-6-1-special-case.ts`, 135], [`${gp}topics/g7-6-1-rules.ts`, 155],
    [`${gp}topics/g7-6-1-items.ts`, 180], [`${gp}topics/g7-6-1-extra-items.ts`, 115],
    [`${gp}topics/g7-6-1.ts`, 135], [`${gp}__tests__/g7-6-1.test.ts`, 185],
    [`${gp}telling-the-time.ts`, 160], [`${gp}retrieval-telling-the-time.ts`, 155],
    [`${gp}__tests__/telling-the-time-retrieval.test.ts`, 170],
    [`${gp}topics/g7-7-1-special-case.ts`, 135], [`${gp}topics/g7-7-1-rules.ts`, 155],
    [`${gp}topics/g7-7-1-items.ts`, 180], [`${gp}topics/g7-7-1-extra-items.ts`, 115],
    [`${gp}topics/g7-7-1.ts`, 135], [`${gp}__tests__/g7-7-1.test.ts`, 185],
    [`${gp}phone-numbers-and-addresses.ts`, 155], [`${gp}retrieval-phone-numbers-and-addresses.ts`, 155],
    [`${gp}__tests__/phone-numbers-and-addresses-retrieval.test.ts`, 170],
    [`${gp}topics/g7-7-2-special-case.ts`, 130], [`${gp}topics/g7-7-2-rules.ts`, 145],
    [`${gp}topics/g7-7-2-items.ts`, 180], [`${gp}topics/g7-7-2-extra-items.ts`, 110],
    [`${gp}topics/g7-7-2.ts`, 130], [`${gp}__tests__/g7-7-2.test.ts`, 185],
    [`${gp}making-suggestions.ts`, 155], [`${gp}retrieval-making-suggestions.ts`, 155], [`${gp}__tests__/making-suggestions-retrieval.test.ts`, 170],
    [`${gp}topics/g7-8-1-special-case.ts`, 135], [`${gp}topics/g7-8-1-rules.ts`, 145], [`${gp}topics/g7-8-1-items.ts`, 180],
    [`${gp}topics/g7-8-1-extra-items.ts`, 115], [`${gp}topics/g7-8-1.ts`, 135], [`${gp}__tests__/g7-8-1.test.ts`, 185],
    [`${gp}__tests__/grade-7-part2-studio-guard.test.ts`, 165],
  ];

  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
