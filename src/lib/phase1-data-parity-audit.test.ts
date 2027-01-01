import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BOOKS, loadBookData } from "@/data/books/registry";
import { db } from "@/lib/db";
import {
  getStaticBookQuestionsMeta,
  loadStaticBookQuestions,
} from "@/lib/questions-fallback";
import {
  isSynthesizedDictionaryList,
  resolveBookDictionaryEntries,
} from "@/lib/dictionary/book-dict-fallback";

test("Phase 1.1: seeds all 11 books into the SQLite Question table (total 2,598 questions including 336 collocations)", async () => {
  const grouped = await db.question.groupBy({
    by: ["book"],
    _count: { _all: true },
  });
  const map = Object.fromEntries(grouped.map((r) => [r.book, r._count._all]));

  for (const meta of BOOKS) {
    const bookData = await loadBookData(meta.id);
    assert.ok(bookData, `BookData for ${meta.id} should load`);
    const expectedCount = bookData.quiz.seed.length;
    assert.ok(expectedCount > 0);
    assert.equal(map[meta.id], expectedCount);
  }

  assert.equal(map["collocations"], 336);
  const total = Object.values(map).reduce((a, b) => a + b, 0);
  assert.equal(total, 2598);
});

test("Phase 1.1: provides deterministic static seed fallback when DB returns empty for any book", async () => {
  const collocationsPool = await loadStaticBookQuestions({
    book: "collocations",
    lesson: 1,
  });
  assert.ok(collocationsPool.length > 0);
  assert.equal(
    collocationsPool.every((q) => q.lesson === 1),
    true,
  );
  assert.match(collocationsPool[0].id, /^seed-collocations-/);

  const meta = await getStaticBookQuestionsMeta("collocations");
  assert.equal(meta.total, 336);
  assert.equal(meta.byCategory.vocabulary, 336);
});

test("Phase 1.2: resolves non-empty local dictionary entries for all 11 books (synthesizing from vocab+readings when dictionary is empty)", async () => {
  for (const meta of BOOKS) {
    const bookData = await loadBookData(meta.id);
    assert.ok(bookData);
    const resolved = resolveBookDictionaryEntries(
      bookData.dictionary,
      bookData.vocab.all,
      bookData.readings,
    );
    assert.ok(resolved.entries.length > 0);

    if (!isSynthesizedDictionaryList(bookData.dictionary)) {
      assert.equal(resolved.isSynthesizedFromVocab, false);
      assert.equal(resolved.entries.length, bookData.dictionary.length);
    } else {
      assert.equal(resolved.isSynthesizedFromVocab, true);
      const withExamples = resolved.entries.filter((e) => e.examples.length > 0);
      assert.ok(withExamples.length > 0);
    }
  }
});

test("Phase 1: enforces the <= 200 line ceiling on all modified and created files", () => {
  const files = [
    "prisma/seed.ts",
    "src/lib/questions-fallback.ts",
    "src/app/api/questions/route.ts",
    "src/lib/dictionary/book-dict-fallback.ts",
    "src/components/book/dictionary/book-dict-grid.tsx",
    "src/components/book/dictionary-view.tsx",
  ];
  for (const rel of files) {
    const fullPath = path.join(process.cwd(), rel);
    const lineCount = fs.readFileSync(fullPath, "utf8").split("\n").length;
    assert.ok(lineCount <= 200, `${rel} has ${lineCount} lines (> 200)`);
  }
});
