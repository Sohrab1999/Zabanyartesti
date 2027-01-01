import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BOOKS, loadBookData } from "@/data/books/registry";
import {
  isSynthesizedConversationList,
  resolveBookConversations,
} from "@/lib/conversation-synthesizer";
import {
  BOOK_META,
  COMPARE_FILTER_TABS,
  filterCompareBookMeta,
} from "@/components/book/compare/compare-types";
import { VALID_BOOKS, isValidCompareBook } from "@/app/api/compare/route";

test("Phase 2.1: resolveBookConversations provides playable two-person dialogues for all 11 books", async () => {
  for (const meta of BOOKS) {
    const bookData = await loadBookData(meta.id);
    assert.ok(bookData, `BookData for ${meta.id} should load`);
    const resolved = resolveBookConversations(
      bookData.conversations,
      bookData.readings,
    );
    assert.ok(
      resolved.conversations.length > 0,
      `Book ${meta.id} must have > 0 resolved conversations`,
    );

    if (!isSynthesizedConversationList(bookData.conversations)) {
      assert.equal(resolved.isSynthesized, false);
      assert.equal(resolved.conversations.length, bookData.conversations.length);
    } else {
      assert.equal(resolved.isSynthesized, true);
      assert.equal(resolved.conversations.length, bookData.readings.length);
      for (const conv of resolved.conversations) {
        assert.ok(
          conv.lines.length >= 2,
          `Synthesized conversation ${conv.id} must have at least 2 dialogue lines`,
        );
      }
    }
  }
});

test("Phase 2.2: CompareView and /api/compare cover all 11 books with category filter groups", () => {
  assert.equal(BOOK_META.length, 11);
  assert.equal(VALID_BOOKS.length, 11);

  for (const meta of BOOKS) {
    assert.equal(isValidCompareBook(meta.id), true);
    assert.ok(
      BOOK_META.some((m) => m.id === meta.id),
      `${meta.id} must exist in BOOK_META`,
    );
  }

  assert.equal(filterCompareBookMeta("all").length, 11);
  assert.equal(filterCompareBookMeta("school").length, 6);
  assert.equal(filterCompareBookMeta("supplementary").length, 5);
  assert.equal(COMPARE_FILTER_TABS.length, 3);
});

test("Phase 2: enforces the <= 200 line ceiling on all Phase 2 modified and created files", () => {
  const files = [
    "src/lib/conversation-synthesizer.ts",
    "src/components/book/texts/lesson-toolbar.tsx",
    "src/components/book/texts-view.tsx",
    "src/components/book/speaking/roleplay-view.tsx",
    "src/app/api/compare/route.ts",
    "src/components/book/compare/compare-types.ts",
    "src/components/book/compare-view.tsx",
  ];
  for (const rel of files) {
    const fullPath = path.join(process.cwd(), rel);
    const lineCount = fs.readFileSync(fullPath, "utf8").split("\n").length;
    assert.ok(lineCount <= 200, `${rel} has ${lineCount} lines (> 200)`);
  }
});
