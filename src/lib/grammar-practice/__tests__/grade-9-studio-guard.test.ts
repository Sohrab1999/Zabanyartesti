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

test("Step 3: grade-9 active topics (g9-1-1..g9-6-1) stay isolated from unregistered g9-7-1/collocations and other books", () => {
  const activeG9 = ["g9-1-1", "g9-1-2", "g9-1-3", "g9-1-4", "g9-2-1", "g9-2-2", "g9-3-1", "g9-3-2", "g9-4-1", "g9-4-2", "g9-5-1", "g9-6-1"] as const;
  for (const id of activeG9) assert.equal(hasGrammarPracticeTopic("grade-9", id), true);
  assert.equal(hasGrammarPracticeTopic("grade-8", "g8-7-1"), true);
  assert.equal(hasGrammarPracticeTopic("grade-9", "g9-7-1"), false);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const mkRec = (passedAt: number, err: string, count = 8) => ({
    passed: true, passedAt, correctCount: count,
    formatsPassed: ["mcq", "fill-blank", "word-order"] as const,
    specialCasePassed: true, lastErrorCodes: [err],
  });

  const base = normalizeGrammarStudioState({
    completedByBook: { "grade-8": ["g8-7-1"], "grade-9": [] },
    practiceProgressByBook: {
      "grade-7": { "g7-8-1": mkRec(1700021000000, "g7-8-1-how-about-vs-lets-structure") },
      "grade-8": { "g8-7-1": mkRec(1700040000000, "g8-7-1-base-or-to-verb-after-enjoy") },
      "vision-one": { "l4-g3": mkRec(1700000010000, "l4g3-regularized-irregular-adverb") },
      "grade-11": { "g11-3-3": mkRec(1700000100000, "g11-3-3-to-after-make-let") },
      "grade-12": { "g12-3-2": mkRec(1700001000000, "g12-3-2-missing-be", 10) },
      "grade-9": {
        "g9-1-1": mkRec(1700041000000, "g9-1-1-persian-word-order-time-before-place"),
        "g9-1-2": mkRec(1700042000000, "g9-1-2-i-were-in-past"),
        "g9-1-3": mkRec(1700043000000, "g9-1-3-some-in-negative-sentence"),
        "g9-1-4": mkRec(1700044000000, "g9-1-4-there-are-with-uncountable"),
        "g9-2-1": mkRec(1700045000000, "g9-2-1-keeping-final-e-before-ing"),
        "g9-2-2": mkRec(1700046000000, "g9-2-2-using-of-for-people"),
        "g9-3-1": mkRec(1700047000000, "g9-3-1-s-retained-with-does"),
        "g9-3-2": mkRec(1700048000000, "g9-3-2-its-vs-its-apostrophe"),
        "g9-4-1": mkRec(1700049000000, "g9-4-1-splitting-noun-from-group1-wh"),
        "g9-4-2": mkRec(1700050000000, "g9-4-2-adverb-before-to-be"),
        "g9-5-1": mkRec(1700051000000, "g9-5-1-v2-after-did"),
      },
    },
  });

  const withG961 = upsertPracticeRecord(base.practiceProgressByBook, "grade-9", "g9-6-1", {
    passed: true, passedAt: 1700052000000, correctCount: 8,
    formatsPassed: ["mcq", "fill-blank", "word-order", "mcq"], specialCasePassed: true,
    lastErrorCodes: ["g9-6-1-subject-pronoun-after-verb-or-prep"],
  });
  const saved = normalizeGrammarStudioState({ ...base, practiceProgressByBook: withG961 });

  const g961Rec = getPracticeRecordForLesson(saved, "grade-9", "g9-6-1");
  assert.equal(g961Rec?.passed, true);
  assert.deepEqual(g961Rec?.formatsPassed, ["mcq", "fill-blank", "word-order"]);
  for (const id of activeG9) assert.equal(getPracticeRecordForLesson(saved, "grade-9", id)?.passed, true);
  assert.equal(getPracticeRecordForLesson(saved, "grade-9", "g9-7-1"), undefined);
  assert.equal(getPracticeRecordForLesson(saved, "grade-8", "g8-7-1")?.passed, true);
  assert.equal(saved.completedByBook["grade-9"], undefined);

  const toggledCompleted = toggleBookLessonCompleted(saved.completedByBook, "grade-9", "g9-6-1");
  assert.deepEqual(toggledCompleted["grade-9"], ["g9-6-1"]);
  assert.equal(getPracticeRecordForLesson(saved, "grade-9", "g9-6-1")?.passed, true);

  const clearedG961 = removePracticeRecord(saved.practiceProgressByBook, "grade-9", "g9-6-1");
  assert.equal(clearedG961["grade-9"]?.["g9-6-1"], undefined);
  for (const id of activeG9.slice(0, -1)) assert.equal(clearedG961["grade-9"]?.[id]?.passed, true);
  assert.equal(clearedG961["grade-8"]?.["g8-7-1"]?.passed, true);
  assert.equal(clearedG961["grade-7"]?.["g7-8-1"]?.passed, true);
  assert.equal(clearedG961["vision-one"]?.["l4-g3"]?.passed, true);
  assert.equal(clearedG961["grade-11"]?.["g11-3-3"]?.passed, true);
  assert.equal(clearedG961["grade-12"]?.["g12-3-2"]?.passed, true);
});

test("Step 3: all Grade 9 barrels and g9-1-1..g9-6-1 domain/topic/test files obey line caps and pure TS isolation", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35], [`${gp}retrieval-target-types-grade-9.ts`, 25],
    [`${gp}retrieval-dispatch.ts`, 45], [`${gp}retrieval-grade-9.ts`, 35],
    [`${gp}registry.ts`, 50], [`${gp}topics/grade-9-topics.ts`, 25],
    [`${gp}word-order-pronouns-g9.ts`, 155], [`${gp}retrieval-word-order-pronouns-g9.ts`, 150], [`${gp}__tests__/word-order-pronouns-g9-retrieval.test.ts`, 170],
    [`${gp}verb-to-be-g9.ts`, 155], [`${gp}retrieval-verb-to-be-g9.ts`, 150], [`${gp}__tests__/verb-to-be-g9-retrieval.test.ts`, 170],
    [`${gp}articles-g9.ts`, 155], [`${gp}retrieval-articles-g9.ts`, 150], [`${gp}__tests__/articles-g9-retrieval.test.ts`, 170],
    [`${gp}there-demo-plurals-g9.ts`, 155], [`${gp}retrieval-there-demo-plurals-g9.ts`, 150], [`${gp}__tests__/there-demo-plurals-g9-retrieval.test.ts`, 170],
    [`${gp}present-continuous-g9.ts`, 155], [`${gp}retrieval-present-continuous-g9.ts`, 150], [`${gp}__tests__/present-continuous-g9-retrieval.test.ts`, 170],
    [`${gp}possession-g9.ts`, 155], [`${gp}retrieval-possession-g9.ts`, 150], [`${gp}__tests__/possession-g9-retrieval.test.ts`, 170],
    [`${gp}simple-present-g9.ts`, 155], [`${gp}retrieval-simple-present-g9.ts`, 150], [`${gp}__tests__/simple-present-g9-retrieval.test.ts`, 170],
    [`${gp}possessive-adjectives-g9.ts`, 155], [`${gp}retrieval-possessive-adjectives-g9.ts`, 150], [`${gp}__tests__/possessive-adjectives-g9-retrieval.test.ts`, 170],
    [`${gp}wh-questions-g9.ts`, 155], [`${gp}retrieval-wh-questions-g9.ts`, 150], [`${gp}__tests__/wh-questions-g9-retrieval.test.ts`, 170],
    [`${gp}adverbs-of-frequency-g9.ts`, 155], [`${gp}retrieval-adverbs-of-frequency-g9.ts`, 150], [`${gp}__tests__/adverbs-of-frequency-g9-retrieval.test.ts`, 170],
    [`${gp}simple-past-g9.ts`, 155], [`${gp}retrieval-simple-past-g9.ts`, 150], [`${gp}__tests__/simple-past-g9-retrieval.test.ts`, 170],
    [`${gp}object-pronouns-g9.ts`, 155], [`${gp}retrieval-object-pronouns-g9.ts`, 150], [`${gp}__tests__/object-pronouns-g9-retrieval.test.ts`, 170],
    [`${gp}topics/g9-1-1-special-case.ts`, 135], [`${gp}topics/g9-1-1-rules.ts`, 155], [`${gp}topics/g9-1-1-items.ts`, 180], [`${gp}topics/g9-1-1-extra-items.ts`, 115], [`${gp}topics/g9-1-1.ts`, 135], [`${gp}__tests__/g9-1-1.test.ts`, 185],
    [`${gp}topics/g9-1-2-special-case.ts`, 135], [`${gp}topics/g9-1-2-rules.ts`, 155], [`${gp}topics/g9-1-2-items.ts`, 180], [`${gp}topics/g9-1-2-extra-items.ts`, 115], [`${gp}topics/g9-1-2.ts`, 135], [`${gp}__tests__/g9-1-2.test.ts`, 185],
    [`${gp}topics/g9-1-3-special-case.ts`, 135], [`${gp}topics/g9-1-3-rules.ts`, 155], [`${gp}topics/g9-1-3-items.ts`, 180], [`${gp}topics/g9-1-3-extra-items.ts`, 115], [`${gp}topics/g9-1-3.ts`, 135], [`${gp}__tests__/g9-1-3.test.ts`, 185],
    [`${gp}topics/g9-1-4-special-case.ts`, 135], [`${gp}topics/g9-1-4-rules.ts`, 155], [`${gp}topics/g9-1-4-items.ts`, 180], [`${gp}topics/g9-1-4-extra-items.ts`, 115], [`${gp}topics/g9-1-4.ts`, 135], [`${gp}__tests__/g9-1-4.test.ts`, 185],
    [`${gp}topics/g9-2-1-special-case.ts`, 135], [`${gp}topics/g9-2-1-rules.ts`, 155], [`${gp}topics/g9-2-1-items.ts`, 180], [`${gp}topics/g9-2-1-extra-items.ts`, 115], [`${gp}topics/g9-2-1.ts`, 135], [`${gp}__tests__/g9-2-1.test.ts`, 185],
    [`${gp}topics/g9-2-2-special-case.ts`, 135], [`${gp}topics/g9-2-2-rules.ts`, 155], [`${gp}topics/g9-2-2-items.ts`, 180], [`${gp}topics/g9-2-2-extra-items.ts`, 115], [`${gp}topics/g9-2-2.ts`, 135], [`${gp}__tests__/g9-2-2.test.ts`, 185],
    [`${gp}topics/g9-3-1-special-case.ts`, 135], [`${gp}topics/g9-3-1-rules.ts`, 155], [`${gp}topics/g9-3-1-items.ts`, 180], [`${gp}topics/g9-3-1-extra-items.ts`, 115], [`${gp}topics/g9-3-1.ts`, 135], [`${gp}__tests__/g9-3-1.test.ts`, 185],
    [`${gp}topics/g9-3-2-special-case.ts`, 135], [`${gp}topics/g9-3-2-rules.ts`, 155], [`${gp}topics/g9-3-2-items.ts`, 180], [`${gp}topics/g9-3-2-extra-items.ts`, 115], [`${gp}topics/g9-3-2.ts`, 135], [`${gp}__tests__/g9-3-2.test.ts`, 185],
    [`${gp}topics/g9-4-1-special-case.ts`, 135], [`${gp}topics/g9-4-1-rules.ts`, 155], [`${gp}topics/g9-4-1-items.ts`, 180], [`${gp}topics/g9-4-1-extra-items.ts`, 115], [`${gp}topics/g9-4-1.ts`, 135], [`${gp}__tests__/g9-4-1.test.ts`, 185],
    [`${gp}topics/g9-4-2-special-case.ts`, 135], [`${gp}topics/g9-4-2-rules.ts`, 155], [`${gp}topics/g9-4-2-items.ts`, 180], [`${gp}topics/g9-4-2-extra-items.ts`, 115], [`${gp}topics/g9-4-2.ts`, 135], [`${gp}__tests__/g9-4-2.test.ts`, 185],
    [`${gp}topics/g9-5-1-special-case.ts`, 135], [`${gp}topics/g9-5-1-rules.ts`, 155], [`${gp}topics/g9-5-1-items.ts`, 180], [`${gp}topics/g9-5-1-extra-items.ts`, 115], [`${gp}topics/g9-5-1.ts`, 135], [`${gp}__tests__/g9-5-1.test.ts`, 185],
    [`${gp}topics/g9-6-1-special-case.ts`, 135], [`${gp}topics/g9-6-1-rules.ts`, 155], [`${gp}topics/g9-6-1-items.ts`, 180], [`${gp}topics/g9-6-1-extra-items.ts`, 115], [`${gp}topics/g9-6-1.ts`, 135], [`${gp}__tests__/g9-6-1.test.ts`, 185],
    [`${gp}__tests__/grade-9-studio-guard.test.ts`, 155],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, `${rel} has ${lines} lines (> ${cap})`);
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, `${rel} must remain pure TS`);
  }
});
