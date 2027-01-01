import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { loadBookData } from "@/data/books/registry";
import {
  computeChapterUnifiedStatus,
  resolveChapterCapabilities,
} from "../components/book/chapter/chapter-capabilities";
import { filterChaptersList } from "../components/book/contents-filter-bar";

const ALL_MODULE_FILES: [string, number][] = [
  ["src/components/book/contents-view.tsx", 145],
  ["src/components/book/contents-filter-bar.tsx", 125],
  ["src/components/book/chapter/contents-filter-logic.ts", 90],
  ["src/components/book/chapter/contents-chapter-card.tsx", 120],
  ["src/components/book/chapter/contents-header.tsx", 90],
  ["src/components/book/chapter-view.tsx", 145],
  ["src/components/book/chapter/chapter-capabilities.ts", 110],
  ["src/components/book/chapter/chapter-progress.ts", 190],
  ["src/components/book/chapter/chapter-hero.tsx", 110],
  ["src/components/book/chapter/chapter-section-cards.tsx", 140],
  ["src/components/book/chapter/chapter-sample-words.tsx", 80],
  ["src/components/book/chapter/chapter-step-footer.tsx", 85],
];

const UI_FILES = ALL_MODULE_FILES.map(([p]) => p).filter((p) => p.endsWith(".tsx"));
const RAW_EMOJI_RE = /[\u{1F300}-\u{1FAFF}]/u;

function readRel(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

test("Audit 4-1: every Chapter Studio & Syllabus module obeys its v2 ceiling, <= 200 cap, and single-source-of-truth isolation", () => {
  for (const [rel, maxLines] of ALL_MODULE_FILES) {
    const src = readRel(rel);
    const lines = src.split("\n").length;
    assert.ok(lines <= maxLines && lines <= 200, `${rel} exceeded cap (${lines} > ${maxLines})`);
    assert.equal(src.includes("daily-mission-stepper"), false, `${rel} imports orphan daily-mission-stepper`);

    if (!rel.endsWith("chapter-capabilities.ts")) {
      assert.equal(src.includes("resolveBookConversations"), false, `${rel} duplicates resolveBookConversations`);
      assert.equal(src.includes("filterGrammarLessons"), false, `${rel} duplicates filterGrammarLessons`);
    }
  }
});

test("Audit 4-2: enforces DS_CLEAN_ZERO and WCAG 2.1 native button hygiene across all 9 UI files", () => {
  for (const rel of UI_FILES) {
    const src = readRel(rel);
    assert.equal(src.includes("Sparkles"), false, `${rel} must not use Sparkles`);
    assert.equal(src.includes("<Badge"), false, `${rel} must not use <Badge`);
    assert.equal(src.includes("rounded-full"), false, `${rel} must not use rounded-full`);
    assert.equal(src.includes("text-[10px]"), false, `${rel} must not use text-[10px]`);
    assert.equal(src.includes("font-black"), false, `${rel} must not use font-black`);
    assert.equal(RAW_EMOJI_RE.test(src), false, `${rel} must not contain raw UI emojis`);
    assert.equal(src.includes('role="button"'), false, `${rel} must use native <button>, not role="button"`);
    assert.equal(src.includes("stopPropagation"), false, `${rel} must not nest interactive buttons`);
  }

  const contentsView = readRel("src/components/book/contents-view.tsx");
  const chapterView = readRel("src/components/book/chapter-view.tsx");
  assert.match(contentsView, /scopedBookId !== bookId/);
  assert.match(contentsView, /resolveContentsBucketId\(/);
  assert.match(chapterView, /scopedKey !== scopeKey/);
  assert.match(chapterView, /resolveChapterTab\(/);
  assert.match(chapterView, /flex-nowrap[\s\S]*overflow-x-auto/);
});

test("Audit 4-3: verifies zero phantom reading steps and unified status integration across real textbook and 50-chapter books", async () => {
  for (const bookId of ["vision-one", "collocations"] as const) {
    const data = await loadBookData(bookId);
    assert.ok(data, `Expected book data for ${bookId}`);
    for (const ch of data.chapters) {
      const caps = resolveChapterCapabilities(bookId, data, ch.id);
      assert.ok(caps.orderedSteps.length >= 2, `${bookId} ch ${ch.id} should have >= 2 steps`);
      assert.equal(
        caps.orderedSteps.some((s) => s.id === "reading"),
        caps.hasReadings,
        `${bookId} ch ${ch.id} reading step must match hasReadings`,
      );
    }

    const firstId = data.chapters[0]!.id;
    const filtered = filterChaptersList(data.chapters, {
      query: "",
      status: "learning",
      bucketId: "all",
      buckets: [],
      getLearnedPct: () => 0,
      getChapterStatus: (id) => (id === firstId ? computeChapterUnifiedStatus(0, 1, 4) : "not-started"),
    });
    assert.deepEqual(filtered.map((c) => c.id), [firstId]);
  }
});
