import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { computeChapterUnifiedStatus } from "../components/book/chapter/chapter-capabilities";
import {
  buildChapterDecadeBuckets,
  buildSyllabusSubtitle,
  filterChaptersList,
  resolveContentsBucketId,
} from "../components/book/contents-filter-bar";
import type { ChapterMeta } from "../data/types";

const SAMPLE_CHAPTERS: ChapterMeta[] = [
  {
    id: 1, number: "درس ۱", title: "Nature", titleFa: "طبیعت", color: "emerald", minutes: 35,
    quote: { en: "Care for Earth.", fa: "مراقب زمین باش.", source: "Vision" }, grammarTopics: ["Future Will"],
  },
  {
    id: 2, number: "درس ۲", title: "Wonders", titleFa: "شگفتی‌ها", color: "violet", minutes: 40,
    quote: { en: "Stay curious.", fa: "کنجکاو بمان.", source: "Vision" }, grammarTopics: [],
  },
  {
    id: 3, number: "درس ۳", title: "Science", titleFa: "علم", color: "teal", minutes: 30,
    quote: { en: "Learn daily.", fa: "روزانه بیاموز.", source: "Vision" }, grammarTopics: [],
  },
];

function readRel(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

test("Phase 2: filterChaptersList aligns with unified step + vocab progress via getChapterStatus", () => {
  const statusMap = new Map<number, ReturnType<typeof computeChapterUnifiedStatus>>([
    [1, computeChapterUnifiedStatus(0, 1, 4)], // learning via steps even with 0% vocab
    [2, computeChapterUnifiedStatus(40, 4, 4)], // completed via all steps done
    [3, computeChapterUnifiedStatus(0, 0, 4)], // not-started
  ]);

  const learning = filterChaptersList(SAMPLE_CHAPTERS, {
    query: "", status: "learning", bucketId: "all", buckets: [],
    getLearnedPct: () => 0, getChapterStatus: (id) => statusMap.get(id) ?? "not-started",
  });
  assert.deepEqual(learning.map((c) => c.id), [1]);

  const completed = filterChaptersList(SAMPLE_CHAPTERS, {
    query: "", status: "completed", bucketId: "all", buckets: [],
    getLearnedPct: () => 0, getChapterStatus: (id) => statusMap.get(id) ?? "not-started",
  });
  assert.deepEqual(completed.map((c) => c.id), [2]);

  const buckets = buildChapterDecadeBuckets(SAMPLE_CHAPTERS);
  assert.equal(resolveContentsBucketId("1-10", buckets), "all");
});

test("Phase 2: buildSyllabusSubtitle adapts copy to textbook vs supplementary book capabilities", () => {
  const textbook = buildSyllabusSubtitle({
    chapterCount: 5, hasConversations: true, hasReadings: true, hasGrammar: true,
  });
  assert.match(textbook, /واژگان، مکالمه، ریدینگ، گرامر و تمرین اختصاصی/);

  const supplementary = buildSyllabusSubtitle({
    chapterCount: 50, hasConversations: false, hasReadings: true, hasGrammar: false,
  });
  assert.match(supplementary, /واژگان، ریدینگ و تمرین اختصاصی/);
  assert.equal(supplementary.includes("گرامر"), false);
});

test("Phase 2: enforces WCAG native <button>, DS_CLEAN_ZERO, v30-audit contracts, and line ceilings", () => {
  const logicSrc = readRel("src/components/book/chapter/contents-filter-logic.ts");
  const filterSrc = readRel("src/components/book/contents-filter-bar.tsx");
  const cardSrc = readRel("src/components/book/chapter/contents-chapter-card.tsx");
  const headerSrc = readRel("src/components/book/chapter/contents-header.tsx");
  const viewSrc = readRel("src/components/book/contents-view.tsx");

  // Line ceilings
  assert.ok(logicSrc.split("\n").length <= 90, `contents-filter-logic.ts > 90 lines (${logicSrc.split("\n").length})`);
  assert.ok(filterSrc.split("\n").length <= 125, `contents-filter-bar.tsx > 125 lines (${filterSrc.split("\n").length})`);
  assert.ok(cardSrc.split("\n").length <= 120, `contents-chapter-card.tsx > 120 lines (${cardSrc.split("\n").length})`);
  assert.ok(headerSrc.split("\n").length <= 90, `contents-header.tsx > 90 lines (${headerSrc.split("\n").length})`);
  assert.ok(viewSrc.split("\n").length <= 145, `contents-view.tsx > 145 lines (${viewSrc.split("\n").length})`);

  // Preserved v30-audit contracts in contents-view.tsx & overall book progress bar in header
  assert.match(viewSrc, /scopedBookId !== bookId/);
  assert.match(viewSrc, /resolveContentsBucketId\(/);
  assert.match(headerSrc, /درصد پیشرفت کل کتاب/);

  // WCAG native <button> on chapter card (no role="button" hack)
  assert.match(cardSrc, /<button[\s\S]*type="button"/);
  assert.equal(cardSrc.includes('role="button"'), false);
  assert.match(cardSrc, /hasGrammarTopics &&/);
  assert.match(cardSrc, /از \{faNum\(totalSteps\)\} گام/);

  // DS_CLEAN_ZERO across all 4 syllabus UI files
  for (const [name, src] of [
    ["contents-filter-bar.tsx", filterSrc],
    ["contents-chapter-card.tsx", cardSrc],
    ["contents-header.tsx", headerSrc],
    ["contents-view.tsx", viewSrc],
  ] as const) {
    assert.equal(src.includes("Sparkles"), false, `${name} must not use Sparkles`);
    assert.equal(src.includes("<Badge"), false, `${name} must not use <Badge`);
    assert.equal(src.includes("rounded-full"), false, `${name} must not use rounded-full`);
    assert.equal(src.includes("text-[10px]"), false, `${name} must not use text-[10px]`);
    assert.equal(src.includes("font-black"), false, `${name} must not use font-black`);
    assert.match(src, /tabular-nums/, `${name} must use tabular-nums`);
  }
});
