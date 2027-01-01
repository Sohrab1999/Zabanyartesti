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

test("Step 3: all 9 Grade 12 topics (g12-1-1..g12-3-2) stay isolated from vision-one, grade-11, collocations:colloc-g-1, and completedByBook", () => {
  const registeredG12 = ["g12-1-1", "g12-1-2", "g12-1-3", "g12-1-4", "g12-2-1", "g12-2-2", "g12-2-3", "g12-3-1", "g12-3-2"] as const;
  for (const id of registeredG12) assert.equal(hasGrammarPracticeTopic("grade-12", id), true);
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const mkRec = (passedAt: number, err: string, count = 10) => ({
    passed: true, passedAt, correctCount: count,
    formatsPassed: ["mcq", "fill-blank", "word-order"] as const,
    specialCasePassed: true, lastErrorCodes: [err],
  });
  const base = normalizeGrammarStudioState({
    completedByBook: { "vision-one": ["l4-g3"], "grade-11": ["g11-3-3"], "grade-12": ["g12-3-1"] },
    practiceProgressByBook: {
      "vision-one": { "l4-g3": mkRec(1700000010000, "l4g3-regularized-irregular-adverb", 8) },
      "grade-11": { "g11-3-3": mkRec(1700000100000, "g11-3-3-to-after-make-let", 8) },
      "grade-12": {
        "g12-1-1": mkRec(1700000200000, "g12-1-1-intransitive-passivized"),
        "g12-1-2": mkRec(1700000300000, "g12-1-2-double-negative-with-semi-neg"),
        "g12-1-3": mkRec(1700000400000, "g12-1-3-wrong-preposition"),
        "g12-1-4": mkRec(1700000500000, "g12-1-4-nor-no-inversion"),
        "g12-2-1": mkRec(1700000600000, "g12-2-1-resumptive-pronoun"),
        "g12-2-2": mkRec(1700000700000, "g12-2-2-had-single-confused-with-type3"),
        "g12-2-3": mkRec(1700000800000, "g12-2-3-unity-violation-missed"),
        "g12-3-1": mkRec(1700000900000, "g12-3-1-reversed-before-after"),
      },
    },
  });

  const progress = upsertPracticeRecord(base.practiceProgressByBook, "grade-12", "g12-3-2", {
    passed: true, passedAt: 1700001000000, correctCount: 10,
    formatsPassed: ["mcq", "fill-blank", "word-order", "mcq"], specialCasePassed: true,
    lastErrorCodes: ["g12-3-2-missing-be"],
  });
  const saved = normalizeGrammarStudioState({ ...base, practiceProgressByBook: progress });

  const g1232Rec = getPracticeRecordForLesson(saved, "grade-12", "g12-3-2");
  assert.equal(g1232Rec?.passed, true);
  assert.deepEqual(g1232Rec?.formatsPassed, ["mcq", "fill-blank", "word-order"]);
  const priorG12 = ["g12-1-1", "g12-1-2", "g12-1-3", "g12-1-4", "g12-2-1", "g12-2-2", "g12-2-3", "g12-3-1"] as const;
  for (const id of priorG12) assert.equal(getPracticeRecordForLesson(saved, "grade-12", id)?.passed, true);
  assert.equal(getPracticeRecordForLesson(saved, "vision-one", "l4-g3")?.passed, true);
  assert.equal(getPracticeRecordForLesson(saved, "grade-11", "g11-3-3")?.passed, true);
  assert.deepEqual(saved.completedByBook["grade-12"], ["g12-3-1"]);

  const completedNext = toggleBookLessonCompleted(saved.completedByBook, "grade-12", "g12-3-2");
  assert.deepEqual(completedNext["grade-12"], ["g12-3-1", "g12-3-2"]);
  assert.equal(getPracticeRecordForLesson(saved, "grade-12", "g12-3-2")?.passed, true);

  const clearedG1232 = removePracticeRecord(saved.practiceProgressByBook, "grade-12", "g12-3-2");
  assert.equal(clearedG1232["grade-12"]?.["g12-3-2"], undefined);
  for (const id of priorG12) assert.equal(clearedG1232["grade-12"]?.[id]?.passed, true);
  assert.equal(clearedG1232["grade-11"]?.["g11-3-3"]?.passed, true);
  assert.equal(clearedG1232["vision-one"]?.["l4-g3"]?.passed, true);
  assert.deepEqual(saved.completedByBook, {
    "vision-one": ["l4-g3"], "grade-11": ["g11-3-3"], "grade-12": ["g12-3-1"],
  });
});

test("Step 3: all Grade 12 domain files and shared dispatch/registry barrels obey raw-line caps and pure TS isolation", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    ["src/data/grade-12/grammar-lesson-3-past-perfect.ts", 145],
    ["src/data/grade-12/grammar-lesson-3-modal-passive.ts", 145],
    [`${gp}retrieval-target-types.ts`, 38], [`${gp}module-types.ts`, 110],
    [`${gp}retrieval-dispatch.ts`, 45], [`${gp}retrieval-grade-12.ts`, 38],
    [`${gp}retrieval-checker.ts`, 175], [`${gp}registry.ts`, 50], [`${gp}topics/grade-12-topics.ts`, 16],
    [`${gp}passive-voice.ts`, 155], [`${gp}retrieval-passive-voice.ts`, 165],
    [`${gp}tag-questions.ts`, 155], [`${gp}retrieval-tag-questions.ts`, 165],
    [`${gp}collocations.ts`, 155], [`${gp}retrieval-collocations.ts`, 160],
    [`${gp}conjunctions.ts`, 155], [`${gp}retrieval-conjunctions.ts`, 160],
    [`${gp}relative-pronouns.ts`, 155], [`${gp}retrieval-relative-pronouns.ts`, 160],
    [`${gp}second-conditional.ts`, 155], [`${gp}retrieval-second-conditional.ts`, 160],
    [`${gp}paragraph-writing.ts`, 155], [`${gp}retrieval-paragraph-writing.ts`, 160],
    [`${gp}past-perfect-tense-review.ts`, 155], [`${gp}retrieval-past-perfect.ts`, 160],
    [`${gp}modal-passive.ts`, 155], [`${gp}retrieval-modal-passive.ts`, 160],
    [`${gp}topics/g12-1-1-special-case-intransitive-nonfinite.ts`, 145], [`${gp}topics/g12-1-1-special-case-ditransitive-imp-who.ts`, 145],
    [`${gp}topics/g12-1-1-rules.ts`, 165], [`${gp}topics/g12-1-1-items-core.ts`, 145], [`${gp}topics/g12-1-1-items-advanced.ts`, 145], [`${gp}topics/g12-1-1-extra-items.ts`, 125], [`${gp}topics/g12-1-1.ts`, 175],
    [`${gp}topics/g12-1-2-special-case-polar-indef.ts`, 145], [`${gp}topics/g12-1-2-special-case-imp-have-mental.ts`, 145],
    [`${gp}topics/g12-1-2-rules.ts`, 165], [`${gp}topics/g12-1-2-items-core.ts`, 145], [`${gp}topics/g12-1-2-items-advanced.ts`, 145], [`${gp}topics/g12-1-2-extra-items.ts`, 130], [`${gp}topics/g12-1-2.ts`, 175],
    [`${gp}topics/g12-1-3-special-case-intensifier-idiom.ts`, 145], [`${gp}topics/g12-1-3-special-case-travel-health-variants.ts`, 145],
    [`${gp}topics/g12-1-3-rules.ts`, 165], [`${gp}topics/g12-1-3-items-core.ts`, 145], [`${gp}topics/g12-1-3-items-advanced.ts`, 145], [`${gp}topics/g12-1-3-extra-items.ts`, 130], [`${gp}topics/g12-1-3.ts`, 175],
    [`${gp}topics/g12-1-4-special-case-nor-inversion.ts`, 145], [`${gp}topics/g12-1-4-special-case-yet-correlative-although.ts`, 145],
    [`${gp}topics/g12-1-4-rules.ts`, 165], [`${gp}topics/g12-1-4-items-core.ts`, 145], [`${gp}topics/g12-1-4-items-advanced.ts`, 145], [`${gp}topics/g12-1-4-extra-items.ts`, 130], [`${gp}topics/g12-1-4.ts`, 175],
    [`${gp}topics/g12-2-1-special-case-prep-comma-what.ts`, 145], [`${gp}topics/g12-2-1-special-case-where-reduced-clauses.ts`, 145],
    [`${gp}topics/g12-2-1-rules.ts`, 175], [`${gp}topics/g12-2-1-items-core.ts`, 145], [`${gp}topics/g12-2-1-items-advanced.ts`, 145], [`${gp}topics/g12-2-1-extra-items.ts`, 130], [`${gp}topics/g12-2-1.ts`, 175],
    [`${gp}topics/g12-2-2-special-case-were-had-inversion.ts`, 145], [`${gp}topics/g12-2-2-special-case-unless-tag-had-trap.ts`, 145],
    [`${gp}topics/g12-2-2-rules.ts`, 175], [`${gp}topics/g12-2-2-items-core.ts`, 145], [`${gp}topics/g12-2-2-items-advanced.ts`, 145], [`${gp}topics/g12-2-2-extra-items.ts`, 130], [`${gp}topics/g12-2-2.ts`, 175],
    [`${gp}topics/g12-2-3-special-case-topic-pos-thesis.ts`, 145], [`${gp}topics/g12-2-3-special-case-unity-coherence.ts`, 145],
    [`${gp}topics/g12-2-3-rules.ts`, 175], [`${gp}topics/g12-2-3-items-core.ts`, 145], [`${gp}topics/g12-2-3-items-advanced.ts`, 145], [`${gp}topics/g12-2-3-extra-items.ts`, 130], [`${gp}topics/g12-2-3.ts`, 175],
    [`${gp}topics/g12-3-1-special-case-since-while.ts`, 145], [`${gp}topics/g12-3-1-special-case-passive-question.ts`, 145],
    [`${gp}topics/g12-3-1-rules.ts`, 175], [`${gp}topics/g12-3-1-items-core.ts`, 145], [`${gp}topics/g12-3-1-items-advanced.ts`, 145], [`${gp}topics/g12-3-1-extra-items.ts`, 130], [`${gp}topics/g12-3-1.ts`, 175],
    [`${gp}topics/g12-3-2-special-case-parallel-phrasal.ts`, 145], [`${gp}topics/g12-3-2-special-case-have-to-active-contrast.ts`, 145],
    [`${gp}topics/g12-3-2-rules.ts`, 175], [`${gp}topics/g12-3-2-items-core.ts`, 145], [`${gp}topics/g12-3-2-items-advanced.ts`, 145], [`${gp}topics/g12-3-2-extra-items.ts`, 130], [`${gp}topics/g12-3-2.ts`, 175],
    [`${gp}__tests__/passive-voice-retrieval.test.ts`, 165], [`${gp}__tests__/g12-1-1.test.ts`, 185],
    [`${gp}__tests__/tag-questions-retrieval.test.ts`, 165], [`${gp}__tests__/g12-1-2.test.ts`, 185],
    [`${gp}__tests__/collocations-retrieval.test.ts`, 165], [`${gp}__tests__/g12-1-3.test.ts`, 185],
    [`${gp}__tests__/conjunctions-retrieval.test.ts`, 165], [`${gp}__tests__/g12-1-4.test.ts`, 185],
    [`${gp}__tests__/relative-pronouns-retrieval.test.ts`, 165], [`${gp}__tests__/g12-2-1.test.ts`, 185],
    [`${gp}__tests__/second-conditional-retrieval.test.ts`, 165], [`${gp}__tests__/g12-2-2.test.ts`, 185],
    [`${gp}__tests__/paragraph-writing-retrieval.test.ts`, 165], [`${gp}__tests__/g12-2-3.test.ts`, 185],
    [`${gp}__tests__/past-perfect-retrieval.test.ts`, 165], [`${gp}__tests__/g12-3-1.test.ts`, 185],
    [`${gp}__tests__/modal-passive-retrieval.test.ts`, 165], [`${gp}__tests__/g12-3-2.test.ts`, 185],
    [`${gp}__tests__/grade-12-studio-guard.test.ts`, 170],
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
