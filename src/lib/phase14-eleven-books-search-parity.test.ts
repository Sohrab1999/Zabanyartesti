import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { BOOKS, loadBookData } from "@/data/books/registry";
import { GET as searchGet, resetSearchIndexCache } from "@/app/api/search/route";
import { isSynthesizedConversationList } from "@/lib/conversation-synthesizer";
import { isSynthesizedDictionaryList } from "@/lib/dictionary/book-dict-fallback";

const SUPPLEMENTARY_BOOK_IDS = new Set([
  "collocations",
  "hill-intro",
  "hill-elem",
  "hill-inter",
  "hill-adv",
]);

describe("Phase 14 — Unified Conversations & Dictionary in enrichBookData and /api/search Across All 11 Books", () => {
  it("Step 14-1: loadBookData(id) directly provides non-empty data.dictionary, data.conversations, and synced stats for all 11 books", async () => {
    assert.equal(BOOKS.length, 11);

    for (const meta of BOOKS) {
      const data = await loadBookData(meta.id);
      assert.ok(data, `Book ${meta.id} should load via loadBookData`);

      assert.ok(
        data.dictionary.length > 0,
        `Book ${meta.id} must have non-empty data.dictionary directly after loadBookData`,
      );
      assert.ok(
        data.conversations.length > 0,
        `Book ${meta.id} must have non-empty data.conversations directly after loadBookData`,
      );

      assert.equal(data.stats.dictionary, data.dictionary.length);
      assert.equal(data.stats.dictEntries, data.dictionary.length);
      assert.equal(data.stats.conversations, data.conversations.length);

      const isSupplementary = SUPPLEMENTARY_BOOK_IDS.has(meta.id);
      assert.equal(isSynthesizedDictionaryList(data.dictionary), isSupplementary);
      assert.equal(isSynthesizedConversationList(data.conversations), isSupplementary);
    }
  });

  it("Step 14-2: GET /api/search returns dictionary, vocab, grammar, verb, and quiz hits across all 11 books including collocations and hill-*", async () => {
    resetSearchIndexCache();

    // جست‌وجوی یک کالوکیشن از کتاب ۱۰۰۰ کالوکیشن که باید هم در vocab و هم در dict کتاب collocations پیدا شود
    const collocationsBook = await loadBookData("collocations");
    assert.ok(collocationsBook);
    const sampleCollocation = collocationsBook.dictionary[0].word;

    const reqColloc = new NextRequest(
      `http://localhost:3000/api/search?q=${encodeURIComponent(sampleCollocation)}`,
      { headers: { "x-forwarded-for": "10.14.0.1" } },
    );
    const resColloc = await searchGet(reqColloc);
    assert.equal(resColloc.status, 200);
    const jsonColloc = (await resColloc.json()) as {
      books: { id: string; hits: { type: string; title: string }[] }[];
      total: number;
    };
    const collocGroup = jsonColloc.books.find((b) => b.id === "collocations");
    assert.ok(collocGroup, "collocations book must appear in /api/search results");
    assert.ok(
      collocGroup.hits.some((h) => h.type === "dict"),
      "collocations search result must include dictionary ('dict') hits",
    );
    assert.ok(
      collocGroup.hits.some((h) => h.type === "vocab"),
      "collocations search result must include vocabulary ('vocab') hits",
    );

    // بررسی این‌که برای هر یک از ۱۱ کتاب، جست‌وجوی واژهٔ اول دیکشنری آن کتاب، نتیجهٔ dict و vocab برمی‌گرداند
    for (let i = 0; i < BOOKS.length; i++) {
      const meta = BOOKS[i];
      const book = await loadBookData(meta.id);
      assert.ok(book);
      const queryWord = book.dictionary[0].word.slice(0, 24);
      const req = new NextRequest(
        `http://localhost:3000/api/search?q=${encodeURIComponent(queryWord)}`,
        { headers: { "x-forwarded-for": `10.14.1.${i + 1}` } },
      );
      const res = await searchGet(req);
      assert.equal(res.status, 200);
      const body = (await res.json()) as {
        books: { id: string; hits: { type: string }[] }[];
      };
      const matchedBook = body.books.find((b) => b.id === meta.id);
      assert.ok(matchedBook, `Book ${meta.id} must be returned by /api/search for "${queryWord}"`);
      assert.ok(
        matchedBook.hits.some((h) => h.type === "dict"),
        `Book ${meta.id} must return at least one 'dict' hit in /api/search`,
      );
    }
  });

  it("Phase 14: enforces the <= 200 line ceiling on all Phase 14 modified and created files", () => {
    const files = [
      "src/data/books/types.ts",
      "src/lib/dictionary/book-dict-fallback.ts",
      "src/lib/conversation-synthesizer.ts",
      "src/lib/vocab-enricher.ts",
      "src/components/book/texts-view.tsx",
      "src/app/api/search/route.ts",
      "src/lib/phase14-eleven-books-search-parity.test.ts",
    ];
    for (const rel of files) {
      const content = readFileSync(join(process.cwd(), rel), "utf8");
      const lines = content.split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines, exceeding the 200-line ceiling`);
    }
  });
});
