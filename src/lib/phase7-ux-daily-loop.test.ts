import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { loadBookData } from "@/data/books/registry";
import {
  buildChapterDecadeBuckets,
  filterChaptersList,
} from "@/components/book/contents-filter-bar";
import { computeDailyMissionState } from "@/components/book/home/daily-mission-logic";

describe("Phase 7 — ContentsView 50-Chapter UX & HomeView Guided 3-Step Daily Loop", () => {
  it("Step 7-1: builds 10-chapter decade buckets for books with >10 chapters and filters by query, status, and bucket", async () => {
    const visionBook = await loadBookData("vision-one");
    assert.ok(visionBook);
    const visionBuckets = buildChapterDecadeBuckets(visionBook.chapters);
    assert.equal(visionBuckets.length, 0, "Books with <= 10 chapters should not show decade tabs");

    const collocBook = await loadBookData("collocations");
    assert.ok(collocBook);
    assert.equal(collocBook.chapters.length, 50);
    const collocBuckets = buildChapterDecadeBuckets(collocBook.chapters);
    assert.equal(collocBuckets.length, 5, "50-chapter book must have 5 decade buckets");
    assert.equal(collocBuckets[0]?.id, "1-10");
    assert.equal(collocBuckets[4]?.id, "41-50");

    const hillIntro = await loadBookData("hill-intro");
    assert.ok(hillIntro);
    assert.equal(hillIntro.chapters.length, 27);
    const hillBuckets = buildChapterDecadeBuckets(hillIntro.chapters);
    assert.equal(hillBuckets.length, 3, "27-chapter book must have 3 decade buckets");
    assert.equal(hillBuckets[2]?.id, "21-27");

    // Filter by decade bucket "11-20"
    const bucket11to20 = filterChaptersList(collocBook.chapters, {
      query: "",
      status: "all",
      bucketId: "11-20",
      buckets: collocBuckets,
      getLearnedPct: () => 0,
    });
    assert.equal(bucket11to20.length, 10);
    assert.equal(bucket11to20[0]?.id, 11);
    assert.equal(bucket11to20[9]?.id, 20);

    // Search query overrides bucket restriction so users find chapters across the entire 50-chapter book
    const searchChapter35 = filterChaptersList(collocBook.chapters, {
      query: collocBook.chapters[34]!.title.slice(0, 6),
      status: "all",
      bucketId: "1-10",
      buckets: collocBuckets,
      getLearnedPct: () => 0,
    });
    assert.ok(searchChapter35.some((c) => c.id === 35));

    // Filter by progress status ("learning" vs "completed")
    const pctMap = new Map<number, number>([
      [1, 100],
      [2, 100],
      [3, 45],
      [4, 80],
    ]);
    const learningOnly = filterChaptersList(collocBook.chapters, {
      query: "",
      status: "learning",
      bucketId: "all",
      buckets: collocBuckets,
      getLearnedPct: (id) => pctMap.get(id) ?? 0,
    });
    assert.deepEqual(
      learningOnly.map((c) => c.id),
      [3, 4],
    );

    const completedOnly = filterChaptersList(collocBook.chapters, {
      query: "",
      status: "completed",
      bucketId: "all",
      buckets: collocBuckets,
      getLearnedPct: (id) => pctMap.get(id) ?? 0,
    });
    assert.deepEqual(
      completedOnly.map((c) => c.id),
      [1, 2],
    );
  });

  it("Step 7-2: computes Guided 3-Step Daily Loop progression and next-step navigation targets", () => {
    const initial = computeDailyMissionState({
      todayWordsCount: 2,
      srsDoneToday: 1,
      textReadToday: false,
      quizDoneToday: false,
    });
    assert.equal(initial.completedCount, 0);
    assert.equal(initial.isAllDone, false);
    assert.equal(initial.nextStep?.id, "vocab");
    assert.equal(initial.nextStep?.targetView, "flashcards");

    const afterVocab = computeDailyMissionState({
      todayWordsCount: 3,
      srsDoneToday: 2,
      textReadToday: false,
      quizDoneToday: false,
    });
    assert.equal(afterVocab.completedCount, 1);
    assert.equal(afterVocab.steps[0].done, true);
    assert.equal(afterVocab.nextStep?.id, "texts");
    assert.equal(afterVocab.nextStep?.targetView, "texts");

    const afterText = computeDailyMissionState({
      todayWordsCount: 5,
      srsDoneToday: 0,
      textReadToday: true,
      quizDoneToday: false,
    });
    assert.equal(afterText.completedCount, 2);
    assert.equal(afterText.nextStep?.id, "quiz");
    assert.equal(afterText.nextStep?.targetView, "quiz");

    const completedAll = computeDailyMissionState({
      todayWordsCount: 5,
      srsDoneToday: 3,
      textReadToday: true,
      quizDoneToday: true,
    });
    assert.equal(completedAll.completedCount, 3);
    assert.equal(completedAll.progressPct, 100);
    assert.equal(completedAll.isAllDone, true);
    assert.equal(completedAll.nextStep, null);
  });

  it("Phase 7: enforces the <= 200 line ceiling on all Phase 7 created and modified files", () => {
    const files = [
      "src/components/book/contents-filter-bar.tsx",
      "src/components/book/contents-view.tsx",
      "src/components/book/home/daily-mission-logic.ts",
      "src/components/book/home-view.tsx",
      "src/lib/phase7-ux-daily-loop.test.ts",
    ];
    for (const rel of files) {
      const content = readFileSync(join(process.cwd(), rel), "utf8");
      const lines = content.split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines, exceeding the 200-line limit`);
    }
  });
});
