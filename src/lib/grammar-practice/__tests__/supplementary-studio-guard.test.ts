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
import { STORY_BOOK_IDS } from "../topics/supplementary-topics";

test("supplementary story-g-1..story-g-3 progress stays isolated per hill-* book and away from collocations", () => {
  for (const bookId of STORY_BOOK_IDS) {
    assert.equal(hasGrammarPracticeTopic(bookId, "story-g-1"), true);
    assert.equal(hasGrammarPracticeTopic(bookId, "story-g-2"), true);
    assert.equal(hasGrammarPracticeTopic(bookId, "story-g-3"), true);
  }
  for (const lessonId of ["colloc-g-1", "colloc-g-2", "colloc-g-3"]) {
    assert.equal(hasGrammarPracticeTopic("collocations", lessonId), true);
  }
  assert.equal(hasGrammarPracticeTopic("collocations", "colloc-g-4"), false);

  const mkRec = (passedAt: number, err: string, count = 8) => ({
    passed: true, passedAt, correctCount: count,
    formatsPassed: ["mcq", "fill-blank", "word-order"] as const,
    specialCasePassed: true, lastErrorCodes: [err],
  });

  const base = normalizeGrammarStudioState({
    completedByBook: { "grade-9": ["g9-6-1"] },
    practiceProgressByBook: {
      "grade-9": { "g9-6-1": mkRec(1700052000000, "g9-6-1-subject-pronoun-after-verb-or-prep") },
      "hill-intro": { "story-g-1": mkRec(1700060000000, "story-g-1-simple-past-for-background-while") },
    },
  });

  const withElem = upsertPracticeRecord(base.practiceProgressByBook, "hill-elem", "story-g-1", {
    passed: true, passedAt: 1700061000000, correctCount: 8,
    formatsPassed: ["mcq", "fill-blank", "word-order", "mcq"], specialCasePassed: true,
    lastErrorCodes: ["story-g-1-v2-after-had"],
  });
  const saved = normalizeGrammarStudioState({ ...base, practiceProgressByBook: withElem });

  assert.equal(getPracticeRecordForLesson(saved, "hill-intro", "story-g-1")?.passed, true);
  assert.equal(getPracticeRecordForLesson(saved, "hill-elem", "story-g-1")?.passed, true);
  assert.equal(getPracticeRecordForLesson(saved, "hill-inter", "story-g-1"), undefined);
  assert.equal(getPracticeRecordForLesson(saved, "hill-adv", "story-g-1"), undefined);
  assert.equal(getPracticeRecordForLesson(saved, "grade-9", "g9-6-1")?.passed, true);

  const toggled = toggleBookLessonCompleted(saved.completedByBook, "hill-elem", "story-g-1");
  assert.deepEqual(toggled["hill-elem"], ["story-g-1"]);
  assert.equal(toggled["hill-intro"], undefined);

  const clearedElem = removePracticeRecord(saved.practiceProgressByBook, "hill-elem", "story-g-1");
  assert.equal(clearedElem["hill-elem"]?.["story-g-1"], undefined);
  assert.equal(clearedElem["hill-intro"]?.["story-g-1"]?.passed, true);
  assert.equal(clearedElem["grade-9"]?.["g9-6-1"]?.passed, true);
});

test("supplementary barrels and story-g-1 domain/topic/test files obey line caps and pure TS isolation", () => {
  const gp = "src/lib/grammar-practice/";
  const caps: readonly [string, number][] = [
    [gp + "retrieval-target-types.ts", 35],
    [gp + "retrieval-target-types-supplementary.ts", 25],
    [gp + "retrieval-dispatch.ts", 45],
    [gp + "retrieval-supplementary.ts", 35],
    [gp + "registry.ts", 50],
    [gp + "topics/supplementary-topics.ts", 25],
    [gp + "narrative-tenses-story.ts", 155],
    [gp + "retrieval-narrative-tenses-story.ts", 150],
    [gp + "__tests__/narrative-tenses-story-retrieval.test.ts", 170],
    [gp + "topics/story-g-1-special-case.ts", 135],
    [gp + "topics/story-g-1-rules.ts", 155],
    [gp + "topics/story-g-1-items.ts", 180],
    [gp + "topics/story-g-1-extra-items.ts", 115],
    [gp + "topics/story-g-1.ts", 135],
    [gp + "__tests__/story-g-1.test.ts", 185],
    [gp + "reported-speech-story.ts", 155],
    [gp + "retrieval-reported-speech-story.ts", 150],
    [gp + "__tests__/reported-speech-story-retrieval.test.ts", 170],
    [gp + "topics/story-g-2-special-case.ts", 135],
    [gp + "topics/story-g-2-rules.ts", 155],
    [gp + "topics/story-g-2-items.ts", 180],
    [gp + "topics/story-g-2-extra-items.ts", 115],
    [gp + "topics/story-g-2.ts", 135],
    [gp + "__tests__/story-g-2.test.ts", 185],
    [gp + "relative-connectors-story.ts", 155],
    [gp + "retrieval-relative-connectors-story.ts", 150],
    [gp + "__tests__/relative-connectors-story-retrieval.test.ts", 170],
    [gp + "topics/story-g-3-special-case.ts", 135],
    [gp + "topics/story-g-3-rules.ts", 155],
    [gp + "topics/story-g-3-items.ts", 180],
    [gp + "topics/story-g-3-extra-items.ts", 115],
    [gp + "topics/story-g-3.ts", 135],
    [gp + "__tests__/story-g-3.test.ts", 185],
    [gp + "__tests__/supplementary-studio-guard.test.ts", 155],
  ];
  for (const [rel, cap] of caps) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= cap && lines <= 190, rel + " has " + lines + " lines (> " + cap + ")");
    assert.doesNotMatch(content, /from\s+["']react["']|document\.|window\./, rel + " must remain pure TS");
  }
});
