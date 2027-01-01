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

test("Step 3: all 9 Grade 11 topics (g11-1-1..g11-3-3, 100% Grade 11) stay isolated from vision-one, collocations:colloc-g-1, and completedByBook", () => {
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);
  const base = normalizeGrammarStudioState({
    completedByBook: { "vision-one": ["l4-g3"], "grade-12": ["g12-1-1"] },
    practiceProgressByBook: {
      "vision-one": {
        "l4-g3": {
          passed: true, passedAt: 1700000010000, correctCount: 8,
          formatsPassed: ["mcq", "fill-blank", "word-order"], specialCasePassed: true,
          lastErrorCodes: ["l4g3-regularized-irregular-adverb"],
        },
      },
    },
  });

  const g11Samples: readonly [string, number, string][] = [
    ["g11-1-1", 1700000020000, "g11-1-1-pluralizing-noun-instead-of-measure-unit"],
    ["g11-1-2", 1700000030000, "g11-1-2-much-in-positive-or-a-lot-of-years"],
    ["g11-1-3", 1700000040000, "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun"],
    ["g11-2-1", 1700000050000, "g11-2-1-past-adverb-with-perfect"],
    ["g11-2-2", 1700000060000, "g11-2-2-pronoun-after-separable"],
    ["g11-2-3", 1700000070000, "g11-2-3-singular-verb-for-two"],
    ["g11-3-1", 1700000080000, "g11-3-1-will-in-if-clause"],
    ["g11-3-2", 1700000090000, "g11-3-2-adverb-after-linking"],
    ["g11-3-3", 1700000100000, "g11-3-3-to-after-make-let"],
  ];
  let progress = base.practiceProgressByBook;
  for (const [id, passedAt, errCode] of g11Samples) {
    assert.equal(hasGrammarPracticeTopic("grade-11", id), true);
    progress = upsertPracticeRecord(progress, "grade-11", id, {
      passed: true, passedAt, correctCount: 8,
      formatsPassed: ["mcq", "fill-blank", "word-order", "mcq"], specialCasePassed: true,
      lastErrorCodes: [errCode],
    });
  }
  const savedAll = normalizeGrammarStudioState({ ...base, practiceProgressByBook: progress });
  const allIds = g11Samples.map(([id]) => id);

  for (const lessonId of allIds) {
    const rec = getPracticeRecordForLesson(savedAll, "grade-11", lessonId);
    assert.equal(rec?.passed, true);
    assert.deepEqual(rec?.formatsPassed, ["mcq", "fill-blank", "word-order"]);
  }
  assert.equal(getPracticeRecordForLesson(savedAll, "vision-one", "l4-g3")?.passed, true);
  assert.deepEqual(savedAll.completedByBook["grade-12"], ["g12-1-1"]);

  // Toggling "مطالعه شد" for grade-11:g11-3-3 does not alter practiceProgressByBook
  const completedNext = toggleBookLessonCompleted(savedAll.completedByBook, "grade-11", "g11-3-3");
  assert.deepEqual(completedNext["grade-11"], ["g11-3-3"]);
  assert.equal(getPracticeRecordForLesson(savedAll, "grade-11", "g11-3-3")?.passed, true);

  // Removing grade-11:g11-3-3 keeps g11-1-1..g11-3-2, vision-one, and completedByBook untouched
  const clearedNinth = removePracticeRecord(savedAll.practiceProgressByBook, "grade-11", "g11-3-3");
  assert.equal(clearedNinth["grade-11"]?.["g11-3-3"], undefined);
  for (const id of allIds.slice(0, 8)) assert.equal(clearedNinth["grade-11"]?.[id]?.passed, true);
  assert.equal(clearedNinth["vision-one"]?.["l4-g3"]?.passed, true);
  assert.deepEqual(savedAll.completedByBook, { "vision-one": ["l4-g3"], "grade-12": ["g12-1-1"] });

  // Removing remaining Grade 11 records cleans up grade-11 bucket while keeping vision-one intact
  let clearedAllG11 = clearedNinth;
  for (const id of allIds.slice(0, 8).reverse()) clearedAllG11 = removePracticeRecord(clearedAllG11, "grade-11", id);
  assert.equal(clearedAllG11["grade-11"], undefined);
  assert.equal(clearedAllG11["vision-one"]?.["l4-g3"]?.passed, true);

  // Removing vision-one:l4-g3 keeps all 9 grade-11 records untouched
  const clearedV1 = removePracticeRecord(savedAll.practiceProgressByBook, "vision-one", "l4-g3");
  assert.equal(clearedV1["vision-one"], undefined);
  for (const id of allIds) assert.equal(clearedV1["grade-11"]?.[id]?.passed, true);
});

test("Step 3: all Grade 11 domain files and registry barrels obey raw-line caps and pure TS isolation", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [`${gp}retrieval-target-types.ts`, 35], [`${gp}module-types.ts`, 110],
    [`${gp}retrieval-dispatch.ts`, 45], [`${gp}retrieval-grade-11.ts`, 35],
    [`${gp}retrieval-checker.ts`, 175], [`${gp}retrieval-countable-uncountable.ts`, 160],
    [`${gp}retrieval-quantifiers.ts`, 165], [`${gp}retrieval-numbers-word-order.ts`, 160],
    [`${gp}retrieval-present-perfect.ts`, 165], [`${gp}phrasal-verbs-lexicon.ts`, 105],
    [`${gp}retrieval-phrasal-verbs.ts`, 165], [`${gp}gerund-lexicon.ts`, 110],
    [`${gp}retrieval-gerund.ts`, 165], [`${gp}conditional-clauses.ts`, 115],
    [`${gp}retrieval-first-conditional.ts`, 165], [`${gp}ed-ing-adjectives.ts`, 130],
    [`${gp}retrieval-ed-ing.ts`, 155], [`${gp}infinitive-with-to.ts`, 135],
    [`${gp}retrieval-infinitive.ts`, 155], [`${gp}registry.ts`, 50],
    [`${gp}topics/vision-one-topics.ts`, 25], [`${gp}topics/grade-11-topics.ts`, 15],
    [`${gp}topics/g11-1-1-special-case.ts`, 165], [`${gp}topics/g11-1-1-rules.ts`, 165],
    [`${gp}topics/g11-1-1-items.ts`, 185], [`${gp}topics/g11-1-1-extra-items.ts`, 100], [`${gp}topics/g11-1-1.ts`, 155],
    [`${gp}topics/g11-1-2-special-case-keys.ts`, 135], [`${gp}topics/g11-1-2-special-case-dual.ts`, 135],
    [`${gp}topics/g11-1-2-rules.ts`, 165], [`${gp}topics/g11-1-2-items.ts`, 185],
    [`${gp}topics/g11-1-2-extra-items.ts`, 115], [`${gp}topics/g11-1-2.ts`, 165],
    [`${gp}topics/g11-1-3-special-case.ts`, 155], [`${gp}topics/g11-1-3-rules.ts`, 165],
    [`${gp}topics/g11-1-3-items.ts`, 185], [`${gp}topics/g11-1-3-extra-items.ts`, 110], [`${gp}topics/g11-1-3.ts`, 165],
    [`${gp}topics/g11-2-1-special-case-since.ts`, 140], [`${gp}topics/g11-2-1-special-case-past.ts`, 140],
    [`${gp}topics/g11-2-1-rules.ts`, 165], [`${gp}topics/g11-2-1-items.ts`, 185],
    [`${gp}topics/g11-2-1-extra-items.ts`, 115], [`${gp}topics/g11-2-1.ts`, 165],
    [`${gp}topics/g11-2-2-special-case-look-up.ts`, 140], [`${gp}topics/g11-2-2-special-case-pronouns.ts`, 140],
    [`${gp}topics/g11-2-2-rules.ts`, 165], [`${gp}topics/g11-2-2-items.ts`, 185],
    [`${gp}topics/g11-2-2-extra-items.ts`, 115], [`${gp}topics/g11-2-2.ts`, 165],
    [`${gp}topics/g11-2-3-special-case-subject.ts`, 145], [`${gp}topics/g11-2-3-special-case-sensory.ts`, 145],
    [`${gp}topics/g11-2-3-rules.ts`, 165], [`${gp}topics/g11-2-3-items.ts`, 185],
    [`${gp}topics/g11-2-3-extra-items.ts`, 115], [`${gp}topics/g11-2-3.ts`, 165],
    [`${gp}topics/g11-3-1-special-case-variants.ts`, 145], [`${gp}topics/g11-3-1-special-case-order-question.ts`, 145],
    [`${gp}topics/g11-3-1-rules.ts`, 165], [`${gp}topics/g11-3-1-items.ts`, 185],
    [`${gp}topics/g11-3-1-extra-items.ts`, 115], [`${gp}topics/g11-3-1.ts`, 165],
    [`${gp}topics/g11-3-2-special-case-human-ing.ts`, 145], [`${gp}topics/g11-3-2-special-case-linking-verbs.ts`, 145],
    [`${gp}topics/g11-3-2-rules.ts`, 165], [`${gp}topics/g11-3-2-items.ts`, 185],
    [`${gp}topics/g11-3-2-extra-items.ts`, 115], [`${gp}topics/g11-3-2.ts`, 165],
    [`${gp}topics/g11-3-3-special-case-make-let-help.ts`, 145], [`${gp}topics/g11-3-3-special-case-stop-purpose.ts`, 145],
    [`${gp}topics/g11-3-3-rules.ts`, 165], [`${gp}topics/g11-3-3-items.ts`, 185],
    [`${gp}topics/g11-3-3-extra-items.ts`, 115], [`${gp}topics/g11-3-3.ts`, 170],
    [`${gp}__tests__/grade-11-studio-guard.test.ts`, 165],
  ];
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
