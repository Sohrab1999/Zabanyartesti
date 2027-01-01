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

test("Step 3: grade-8 active topics (g8-0-1..g8-7-1) stay isolated from unregistered g8-8-1/grade-9/collocations and completedByBook", () => {
  const activeG8 = ["g8-0-1", "g8-1-1", "g8-2-1", "g8-2-2", "g8-2-3", "g8-3-1", "g8-3-2", "g8-4-1", "g8-5-1", "g8-6-1", "g8-7-1"] as const;
  for (const id of activeG8) assert.equal(hasGrammarPracticeTopic("grade-8", id), true);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-8-1"), true);
  assert.equal(hasGrammarPracticeTopic("grade-7", "g7-5-2"), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-8-1"), false);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-7-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const mkRec = (passedAt: number, err: string, count = 8) => ({
    passed: true, passedAt, correctCount: count,
    formatsPassed: ["mcq", "fill-blank", "word-order"] as const,
    specialCasePassed: true, lastErrorCodes: [err],
  });

  const base = normalizeGrammarStudioState({
    completedByBook: { "grade-7": ["g7-8-1"], "grade-8": [] },
    practiceProgressByBook: {
      "grade-7": { "g7-8-1": mkRec(1700021000000, "g7-8-1-how-about-vs-lets-structure") },
      "vision-one": { "l4-g3": mkRec(1700000010000, "l4g3-regularized-irregular-adverb") },
      "grade-11": { "g11-3-3": mkRec(1700000100000, "g11-3-3-to-after-make-let") },
      "grade-12": { "g12-3-2": mkRec(1700001000000, "g12-3-2-missing-be", 10) },
      "grade-8": {
        "g8-0-1": mkRec(1700030000000, "g8-0-1-forty-spelling"),
        "g8-1-1": mkRec(1700031000000, "g8-1-1-from-with-nationality"),
        "g8-2-1": mkRec(1700032000000, "g8-2-1-missing-s-for-singular-name"),
        "g8-2-2": mkRec(1700033000000, "g8-2-2-keeping-s-with-does"),
        "g8-2-3": mkRec(1700034000000, "g8-2-3-in-before-days-or-on-before-morning"),
        "g8-3-1": mkRec(1700035000000, "g8-3-1-choosing-their-for-plural-object"),
        "g8-3-2": mkRec(1700036000000, "g8-3-2-ing-or-to-or-s-after-can"),
        "g8-4-1": mkRec(1700037000000, "g8-4-1-missing-a-or-the-before-illness"),
        "g8-5-1": mkRec(1700038000000, "g8-5-1-repeating-like-in-answer"),
        "g8-6-1": mkRec(1700039000000, "g8-6-1-wrong-preposition-before-season"),
      },
    },
  });

  const withG871 = upsertPracticeRecord(base.practiceProgressByBook, "grade-8", "g8-7-1", {
    passed: true, passedAt: 1700040000000, correctCount: 8,
    formatsPassed: ["mcq", "fill-blank", "word-order", "mcq"], specialCasePassed: true,
    lastErrorCodes: ["g8-7-1-base-or-to-verb-after-enjoy"],
  });
  const saved = normalizeGrammarStudioState({ ...base, practiceProgressByBook: withG871 });

  const g871Rec = getPracticeRecordForLesson(saved, "grade-8", "g8-7-1");
  assert.equal(g871Rec?.passed, true);
  assert.deepEqual(g871Rec?.formatsPassed, ["mcq", "fill-blank", "word-order"]);
  for (const id of activeG8) assert.equal(getPracticeRecordForLesson(saved, "grade-8", id)?.passed, true);
  assert.equal(getPracticeRecordForLesson(saved, "grade-8", "g8-8-1"), undefined);
  assert.equal(getPracticeRecordForLesson(saved, "grade-7", "g7-8-1")?.passed, true);
  assert.equal(saved.completedByBook["grade-8"], undefined);

  const toggledCompleted = toggleBookLessonCompleted(saved.completedByBook, "grade-8", "g8-7-1");
  assert.deepEqual(toggledCompleted["grade-8"], ["g8-7-1"]);
  assert.equal(getPracticeRecordForLesson(saved, "grade-8", "g8-7-1")?.passed, true);

  const clearedG871 = removePracticeRecord(saved.practiceProgressByBook, "grade-8", "g8-7-1");
  assert.equal(clearedG871["grade-8"]?.["g8-7-1"], undefined);
  for (const id of activeG8.slice(0, -1)) assert.equal(clearedG871["grade-8"]?.[id]?.passed, true);
  assert.equal(clearedG871["grade-7"]?.["g7-8-1"]?.passed, true);
  assert.equal(clearedG871["vision-one"]?.["l4-g3"]?.passed, true);
  assert.equal(clearedG871["grade-11"]?.["g11-3-3"]?.passed, true);
  assert.equal(clearedG871["grade-12"]?.["g12-3-2"]?.passed, true);
});

test("Step 3: all Grade 8 barrels and g8-0-1..g8-7-1 domain/topic/test files obey line caps and pure TS isolation", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35], [`${gp}retrieval-target-types-grade-8.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45], [`${gp}retrieval-grade-8.ts`, 35],
    [`${gp}registry.ts`, 50], [`${gp}topics/grade-8-topics.ts`, 25],
    [`${gp}appendix-review-g8.ts`, 155], [`${gp}retrieval-appendix-review-g8.ts`, 150], [`${gp}__tests__/appendix-review-g8-retrieval.test.ts`, 170],
    [`${gp}nationalities-g8.ts`, 155], [`${gp}retrieval-nationalities-g8.ts`, 150], [`${gp}__tests__/nationalities-g8-retrieval.test.ts`, 170],
    [`${gp}simple-present-g8.ts`, 155], [`${gp}retrieval-simple-present-g8.ts`, 150], [`${gp}__tests__/simple-present-g8-retrieval.test.ts`, 170],
    [`${gp}do-does-g8.ts`, 155], [`${gp}retrieval-do-does-g8.ts`, 150], [`${gp}__tests__/do-does-g8-retrieval.test.ts`, 170],
    [`${gp}weekly-patterns-g8.ts`, 155], [`${gp}retrieval-weekly-patterns-g8.ts`, 150], [`${gp}__tests__/weekly-patterns-g8-retrieval.test.ts`, 170],
    [`${gp}possessive-adjectives-g8.ts`, 155], [`${gp}retrieval-possessive-adjectives-g8.ts`, 150], [`${gp}__tests__/possessive-adjectives-g8-retrieval.test.ts`, 170],
    [`${gp}expressing-abilities-g8.ts`, 155], [`${gp}retrieval-expressing-abilities-g8.ts`, 150], [`${gp}__tests__/expressing-abilities-g8-retrieval.test.ts`, 170],
    [`${gp}health-advice-g8.ts`, 155], [`${gp}retrieval-health-advice-g8.ts`, 150], [`${gp}__tests__/health-advice-g8-retrieval.test.ts`, 170],
    [`${gp}places-city-g8.ts`, 155], [`${gp}retrieval-places-city-g8.ts`, 150], [`${gp}__tests__/places-city-g8-retrieval.test.ts`, 170],
    [`${gp}weather-village-g8.ts`, 155], [`${gp}retrieval-weather-village-g8.ts`, 150], [`${gp}__tests__/weather-village-g8-retrieval.test.ts`, 170],
    [`${gp}hobbies-free-time-g8.ts`, 155], [`${gp}retrieval-hobbies-free-time-g8.ts`, 150], [`${gp}__tests__/hobbies-free-time-g8-retrieval.test.ts`, 170],
    [`${gp}topics/g8-0-1-special-case.ts`, 135], [`${gp}topics/g8-0-1-rules.ts`, 155], [`${gp}topics/g8-0-1-items.ts`, 180], [`${gp}topics/g8-0-1-extra-items.ts`, 115], [`${gp}topics/g8-0-1.ts`, 135], [`${gp}__tests__/g8-0-1.test.ts`, 185],
    [`${gp}topics/g8-1-1-special-case.ts`, 135], [`${gp}topics/g8-1-1-rules.ts`, 155], [`${gp}topics/g8-1-1-items.ts`, 180], [`${gp}topics/g8-1-1-extra-items.ts`, 115], [`${gp}topics/g8-1-1.ts`, 135], [`${gp}__tests__/g8-1-1.test.ts`, 185],
    [`${gp}topics/g8-2-1-special-case.ts`, 135], [`${gp}topics/g8-2-1-rules.ts`, 155], [`${gp}topics/g8-2-1-items.ts`, 180], [`${gp}topics/g8-2-1-extra-items.ts`, 115], [`${gp}topics/g8-2-1.ts`, 135], [`${gp}__tests__/g8-2-1.test.ts`, 185],
    [`${gp}topics/g8-2-2-special-case.ts`, 135], [`${gp}topics/g8-2-2-rules.ts`, 155], [`${gp}topics/g8-2-2-items.ts`, 180], [`${gp}topics/g8-2-2-extra-items.ts`, 115], [`${gp}topics/g8-2-2.ts`, 135], [`${gp}__tests__/g8-2-2.test.ts`, 185],
    [`${gp}topics/g8-2-3-special-case.ts`, 135], [`${gp}topics/g8-2-3-rules.ts`, 155], [`${gp}topics/g8-2-3-items.ts`, 180], [`${gp}topics/g8-2-3-extra-items.ts`, 115], [`${gp}topics/g8-2-3.ts`, 135], [`${gp}__tests__/g8-2-3.test.ts`, 185],
    [`${gp}topics/g8-3-1-special-case.ts`, 135], [`${gp}topics/g8-3-1-rules.ts`, 155], [`${gp}topics/g8-3-1-items.ts`, 180], [`${gp}topics/g8-3-1-extra-items.ts`, 115], [`${gp}topics/g8-3-1.ts`, 135], [`${gp}__tests__/g8-3-1.test.ts`, 185],
    [`${gp}topics/g8-3-2-special-case.ts`, 135], [`${gp}topics/g8-3-2-rules.ts`, 155], [`${gp}topics/g8-3-2-items.ts`, 180], [`${gp}topics/g8-3-2-extra-items.ts`, 115], [`${gp}topics/g8-3-2.ts`, 135], [`${gp}__tests__/g8-3-2.test.ts`, 185],
    [`${gp}topics/g8-4-1-special-case.ts`, 135], [`${gp}topics/g8-4-1-rules.ts`, 155], [`${gp}topics/g8-4-1-items.ts`, 180], [`${gp}topics/g8-4-1-extra-items.ts`, 115], [`${gp}topics/g8-4-1.ts`, 135], [`${gp}__tests__/g8-4-1.test.ts`, 185],
    [`${gp}topics/g8-5-1-special-case.ts`, 135], [`${gp}topics/g8-5-1-rules.ts`, 155], [`${gp}topics/g8-5-1-items.ts`, 180], [`${gp}topics/g8-5-1-extra-items.ts`, 115], [`${gp}topics/g8-5-1.ts`, 135], [`${gp}__tests__/g8-5-1.test.ts`, 185],
    [`${gp}topics/g8-6-1-special-case.ts`, 135], [`${gp}topics/g8-6-1-rules.ts`, 155], [`${gp}topics/g8-6-1-items.ts`, 180], [`${gp}topics/g8-6-1-extra-items.ts`, 115], [`${gp}topics/g8-6-1.ts`, 135], [`${gp}__tests__/g8-6-1.test.ts`, 185],
    [`${gp}topics/g8-7-1-special-case.ts`, 135], [`${gp}topics/g8-7-1-rules.ts`, 155], [`${gp}topics/g8-7-1-items.ts`, 180], [`${gp}topics/g8-7-1-extra-items.ts`, 115], [`${gp}topics/g8-7-1.ts`, 135], [`${gp}__tests__/g8-7-1.test.ts`, 185],
    [`${gp}__tests__/grade-8-studio-guard.test.ts`, 155],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
