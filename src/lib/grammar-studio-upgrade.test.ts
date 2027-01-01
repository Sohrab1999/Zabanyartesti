import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildGrammarMiniCloze,
  classifyIrregularVerbPattern,
  DEFAULT_GRAMMAR_PREFS,
  filterGrammarByQuery,
  getVerbPatternLabel,
  normalizeGrammarPrefs,
  toggleCompletedLessonId,
} from "../components/book/grammar/grammar-prefs";
import {
  getPracticeRecordForLesson,
  normalizeGrammarStudioState,
  removePracticeRecord,
  toggleBookLessonCompleted,
  upsertPracticeRecord,
} from "../components/book/grammar/grammar-state-model";
import { STANDARD_IRREGULAR_VERBS, synthesizeGrammarLessonsForBook } from "./grammar-verbs-synthesizer";

test("Phase 1 & 4: normalizeGrammarPrefs and toggleCompletedLessonId handle preferences deterministically", () => {
  assert.deepEqual(normalizeGrammarPrefs(null), DEFAULT_GRAMMAR_PREFS);
  assert.deepEqual(normalizeGrammarPrefs("invalid"), DEFAULT_GRAMMAR_PREFS);

  const valid = normalizeGrammarPrefs({
    completedLessonIds: ["g-1", "g-2"],
    hideExampleTranslations: true,
    verbMaskMode: "both",
    verbPatternFilter: "ABB",
  });
  assert.deepEqual(valid.completedLessonIds, ["g-1", "g-2"]);
  assert.equal(valid.hideExampleTranslations, true);
  assert.equal(valid.verbMaskMode, "both");
  assert.equal(valid.verbPatternFilter, "ABB");

  const step1 = toggleCompletedLessonId([], "g-1");
  assert.deepEqual(step1, ["g-1"]);
  const step2 = toggleCompletedLessonId(step1, "g-2");
  assert.deepEqual(step2, ["g-1", "g-2"]);
  const step3 = toggleCompletedLessonId(step2, "g-1");
  assert.deepEqual(step3, ["g-2"]);
});

test("Phase 1, 3 & 4: classifyIrregularVerbPattern accurately categorizes AAA, ABB, ABA, and ABC irregular verbs", () => {
  assert.equal(
    classifyIrregularVerbPattern({ base: "put", past: "put", participle: "put", meaning: "گذاشتن" }),
    "AAA",
  );
  assert.equal(
    classifyIrregularVerbPattern({ base: "buy", past: "bought", participle: "bought", meaning: "خریدن" }),
    "ABB",
  );
  assert.equal(
    classifyIrregularVerbPattern({ base: "come", past: "came", participle: "come", meaning: "آمدن" }),
    "ABA",
  );
  assert.equal(
    classifyIrregularVerbPattern({ base: "go", past: "went", participle: "gone", meaning: "رفتن" }),
    "ABC",
  );
  assert.equal(
    classifyIrregularVerbPattern({ base: "get", past: "got", participle: "got / gotten", meaning: "گرفتن" }),
    "ABB",
  );

  for (const v of STANDARD_IRREGULAR_VERBS) {
    const pattern = classifyIrregularVerbPattern(v);
    assert.ok(["AAA", "ABB", "ABA", "ABC"].includes(pattern));
    assert.ok(getVerbPatternLabel(pattern).length > 0);
  }
});

test("Phase 1, 2 & 4: buildGrammarMiniCloze and filterGrammarByQuery work across synthesized and textbook grammar lessons", () => {
  const storyLessons = synthesizeGrammarLessonsForBook("hill-intro");
  assert.ok(storyLessons.length >= 3);

  for (const lesson of storyLessons) {
    const cloze = buildGrammarMiniCloze(lesson);
    assert.ok(cloze !== null, `Expected non-null mini-cloze for lesson ${lesson.id}`);
    assert.ok(cloze.promptEn.includes("_____"));
    assert.equal(cloze.options.length, 3);
    assert.ok(cloze.options.includes(cloze.answerWord));
  }

  const matched = filterGrammarByQuery(storyLessons, "Past Perfect");
  assert.ok(matched.length >= 1);
  const noMatch = filterGrammarByQuery(storyLessons, "zzzz_nonexistent_token_999");
  assert.equal(noMatch.length, 0);
});

test("Step 4: normalizeGrammarStudioState stays backward-compatible and separates practice progress from completedByBook", () => {
  // Legacy v2 payload without practiceProgressByBook must load safely with {}
  const legacy = normalizeGrammarStudioState({
    completedLessonIds: ["r1"],
    completedByBook: { "vision-one": ["r1"] },
    lastLessonByBook: { "vision-one": "r1" },
    masteredVerbs: ["go"],
    weakVerbs: ["eat"],
  });
  assert.deepEqual(legacy.completedByBook, { "vision-one": ["r1"] });
  assert.deepEqual(legacy.practiceProgressByBook, {});

  // Upserting practice progress never mutates completedByBook ("مطالعه شد")
  const updatedProgress = upsertPracticeRecord(legacy.practiceProgressByBook, "vision-one", "r1", {
    passed: true,
    passedAt: 1700000000000,
    correctCount: 5,
    formatsPassed: ["mcq", "fill-blank", "mcq"],
    specialCasePassed: true,
    lastErrorCodes: ["r1-tense-confusion"],
  });
  const saved = normalizeGrammarStudioState({ ...legacy, practiceProgressByBook: updatedProgress });
  const rec = getPracticeRecordForLesson(saved, "vision-one", "r1");
  assert.equal(rec?.passed, true);
  assert.deepEqual(rec?.formatsPassed, ["mcq", "fill-blank"]);

  // r2..l4-g3 persist independently of r1 and completedByBook
  const extraTopics: Array<[string, number, string]> = [
    ["r2", 6, "r2-past-after-did"],
    ["l1-g1", 7, "l1g1-timetable-missed"],
    ["l1-g2", 8, "l1g2-adjective-order-jamersak"],
    ["l2-g1", 8, "l2g1-very-before-comparative"],
    ["l3-g1", 8, "l3g1-state-verb-in-continuous"],
    ["l3-g2", 8, "l3g2-nonstandard-form"],
    ["l3-g3", 8, "l3g3-continuous-on-pure-state-verb"],
    ["l4-g1", 8, "l4g1-mustnt-instead-of-cant-deduction"],
    ["l4-g2", 8, "l4g2-prep-before-last-next-every"],
    ["l4-g3", 8, "l4g3-regularized-irregular-adverb"],
  ];
  let progress = saved.practiceProgressByBook;
  extraTopics.forEach(([id, correctCount, err], idx) => {
    progress = upsertPracticeRecord(progress, "vision-one", id, {
      passed: true, passedAt: 1700000001000 + idx * 1000, correctCount,
      formatsPassed: ["mcq", "fill-blank", "word-order"], specialCasePassed: true, lastErrorCodes: [err],
    });
  });
  const savedAll = normalizeGrammarStudioState({ ...saved, practiceProgressByBook: progress });
  for (const id of ["r1", "r2", "l1-g1", "l1-g2", "l2-g1", "l3-g1", "l3-g2", "l3-g3", "l4-g1", "l4-g2", "l4-g3"]) {
    assert.equal(getPracticeRecordForLesson(savedAll, "vision-one", id)?.passed, true);
  }
  assert.equal(savedAll.completedByBook["vision-one"]?.includes("l4-g3") ?? false, false);

  // Unchecking "مطالعه شد" keeps practice records intact; resetting r1 keeps r2..l4-g3 and completedByBook intact
  assert.deepEqual(toggleBookLessonCompleted(savedAll.completedByBook, "vision-one", "r1"), {});
  const clearedR1 = removePracticeRecord(savedAll.practiceProgressByBook, "vision-one", "r1");
  assert.equal(clearedR1["vision-one"]?.r1, undefined);
  for (const id of ["r2", "l1-g1", "l1-g2", "l2-g1", "l3-g1", "l3-g2", "l3-g3", "l4-g1", "l4-g2", "l4-g3"]) {
    assert.equal(clearedR1["vision-one"]?.[id]?.passed, true);
  }
  assert.deepEqual(savedAll.completedByBook, { "vision-one": ["r1"] });
});

test("Phase 4: all Grammar Studio & Irregular Verbs Lab files strictly obey the <= 190/200 raw lines ceiling", () => {
  const gp = "src/lib/grammar-practice/";
  const ui = "src/components/book/grammar/";
  const files = [
    `${ui}grammar-prefs.ts`, `${ui}grammar-state-model.ts`, `${ui}grammar-practice-progress.ts`, `${ui}grammar-studio-store.ts`,
    `${ui}grammar-mini-check.tsx`, `${ui}grammar-topic-card.tsx`, `${ui}practice/diagnostic-check-card.tsx`, `${ui}practice/word-order-builder.tsx`,
    `${ui}practice/practice-item-views.tsx`, `${ui}practice/reasoning-check-box.tsx`, `${ui}practice/feedback-and-reasoning.tsx`,
    `${ui}practice/special-case-cycle.tsx`, `${ui}practice/remediation-card.tsx`, `${ui}practice/completion-retrieval.tsx`,
    `${ui}practice/grammar-practice-panel.tsx`, `${gp}module-types.ts`, `${gp}irregular-verb-detector.ts`, `${gp}jamersak-order.ts`,
    `${gp}retrieval-dispatch.ts`, `${gp}retrieval-past-simple.ts`, `${gp}retrieval-future-simple.ts`, `${gp}retrieval-nouns-determiners.ts`,
    `${gp}retrieval-adjectives.ts`, `${gp}retrieval-past-continuous.ts`, `${gp}retrieval-reflexive.ts`, `${gp}retrieval-state-action.ts`,
    `${gp}retrieval-modals.ts`, `${gp}retrieval-prepositions.ts`, `${gp}retrieval-adverbs.ts`,
    `${gp}topics/v1-r2-special-case.ts`, `${gp}topics/v1-r2-rules.ts`, `${gp}topics/v1-r2-items.ts`, `${gp}topics/v1-r2-extra-items.ts`, `${gp}topics/v1-r2.ts`,
    `${gp}topics/v1-l1-g1-special-cases.ts`, `${gp}topics/v1-l1-g1-rules.ts`, `${gp}topics/v1-l1-g1-items.ts`, `${gp}topics/v1-l1-g1-extra-items.ts`, `${gp}topics/v1-l1-g1.ts`,
    `${gp}topics/v1-l1-g2-special-cases.ts`, `${gp}topics/v1-l1-g2-rules.ts`, `${gp}topics/v1-l1-g2-items.ts`, `${gp}topics/v1-l1-g2-extra-items.ts`, `${gp}topics/v1-l1-g2.ts`,
    `${gp}topics/v1-l2-g1-special-cases.ts`, `${gp}topics/v1-l2-g1-rules.ts`, `${gp}topics/v1-l2-g1-items.ts`, `${gp}topics/v1-l2-g1-extra-items.ts`, `${gp}topics/v1-l2-g1.ts`,
    `${gp}topics/v1-l3-g1-special-cases.ts`, `${gp}topics/v1-l3-g1-rules.ts`, `${gp}topics/v1-l3-g1-items.ts`, `${gp}topics/v1-l3-g1-extra-items.ts`, `${gp}topics/v1-l3-g1.ts`,
    `${gp}topics/v1-l3-g2-special-cases.ts`, `${gp}topics/v1-l3-g2-rules.ts`, `${gp}topics/v1-l3-g2-items.ts`, `${gp}topics/v1-l3-g2-extra-items.ts`, `${gp}topics/v1-l3-g2.ts`,
    `${gp}topics/v1-l3-g3-special-cases.ts`, `${gp}topics/v1-l3-g3-rules.ts`, `${gp}topics/v1-l3-g3-items.ts`, `${gp}topics/v1-l3-g3-extra-items.ts`, `${gp}topics/v1-l3-g3.ts`,
    `${gp}topics/v1-l4-g1-special-cases.ts`, `${gp}topics/v1-l4-g1-rules.ts`, `${gp}topics/v1-l4-g1-items.ts`, `${gp}topics/v1-l4-g1-extra-items.ts`, `${gp}topics/v1-l4-g1.ts`,
    `${gp}topics/v1-l4-g2-special-case.ts`, `${gp}topics/v1-l4-g2-rules.ts`, `${gp}topics/v1-l4-g2-items.ts`, `${gp}topics/v1-l4-g2-extra-items.ts`, `${gp}topics/v1-l4-g2.ts`,
    `${gp}topics/v1-l4-g3-special-cases.ts`, `${gp}topics/v1-l4-g3-rules.ts`, `${gp}topics/v1-l4-g3-items.ts`, `${gp}topics/v1-l4-g3-extra-items.ts`, `${gp}topics/v1-l4-g3.ts`,
    "src/components/book/grammar-library.tsx", "src/components/book/grammar-view.tsx", "src/components/book/verbs-view.tsx",
  ];
  for (const rel of files) {
    const rawLines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
    const maxLines = rel.includes("/practice/") || rel.startsWith(gp) ? 190 : 200;
    assert.ok(rawLines <= maxLines, `${rel} has ${rawLines} lines (exceeds ${maxLines} line ceiling)`);
  }
});
