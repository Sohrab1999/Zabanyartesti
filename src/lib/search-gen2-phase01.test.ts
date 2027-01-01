import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { GET as searchGet, rankSearchMatchScore, resetSearchIndexCache } from "@/app/api/search/route";
import { loadBookData } from "@/data/books/registry";
import { normalizeSearchText, splitHighlightSegments } from "@/lib/search-normalizer";
import type { BookSearchResult } from "@/components/book/global-search-types";

describe("Global Search Gen2 — Phase 0 (Normalizer) & Phase 1 (Deep-Jump + Text Index + Book Scope)", () => {
  it("normalizeSearchText unifies Arabic/Persian letters, diacritics, ZWNJ, and digits", () => {
    assert.equal(normalizeSearchText("كِتابِ  يادگيري"), "کتاب یادگیری");
    assert.equal(normalizeSearchText("می‌خواهم\u200cبروم"), "می خواهم بروم");
    assert.equal(normalizeSearchText("درس ۱۲ — أمل و آرزو و ة"), "درس 12 — امل و ارزو و ه");
    assert.equal(normalizeSearchText("  EnViRoNmEnT  "), "environment");
    assert.equal(normalizeSearchText("٠١٢٣٤٥٦٧٨٩"), "0123456789");
  });

  it("rankSearchMatchScore matches across Arabic/Persian keyboard variants", () => {
    assert.equal(rankSearchMatchScore("محیط زیست", "", "محيط زيست"), 3);
    assert.equal(rankSearchMatchScore("یادگیری زبان", "", "يادگيري"), 2);
    assert.equal(rankSearchMatchScore("می‌خواهم بروم", "", "می خواهم"), 2);
  });

  it("splitHighlightSegments highlights matched substrings safely across normalized variants", () => {
    const segs = splitHighlightSegments("محیط زیست ایران", "زيست");
    assert.ok(segs.some((s) => s.match && s.text === "زیست"));
    assert.equal(segs.map((s) => s.text).join(""), "محیط زیست ایران");

    const enSegs = splitHighlightSegments("Endangered species", "danger");
    assert.ok(enSegs.some((s) => s.match && s.text.toLowerCase() === "danger"));
    assert.equal(enSegs.map((s) => s.text).join(""), "Endangered species");

    assert.deepEqual(splitHighlightSegments("Hello", "a"), [{ text: "Hello", match: false }]);
  });

  it("GET /api/search returns Persian-normalized matches, text hits, and deep-jump target metadata", async () => {
    resetSearchIndexCache();
    const v1 = await loadBookData("vision-one");
    assert.ok(v1);

    // ۱) تست نرمال‌سازی عربی/فارسی روی معنای واژگان واقعی کتاب
    const persianVocab = v1.vocab.all.find((w) => w.meaning.includes("ی") || w.meaning.includes("ک"));
    assert.ok(persianVocab, "vision-one must have Persian meaning containing ی or ک");
    const arabicTyped = persianVocab.meaning
      .split(/[،,]/)[0]
      .trim()
      .replaceAll("ی", "ي")
      .replaceAll("ک", "ك");

    const resNorm = await searchGet(
      new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent(arabicTyped)}&book=vision-one`, {
        headers: { "x-forwarded-for": "10.20.0.1" },
      }),
    );
    assert.equal(resNorm.status, 200);
    const jsonNorm = (await resNorm.json()) as { books: BookSearchResult[]; total: number };
    assert.equal(jsonNorm.books.length, 1);
    assert.equal(jsonNorm.books[0]?.id, "vision-one");
    const vocabHit = jsonNorm.books[0]?.hits.find((h) => h.type === "vocab" && h.targetWord === persianVocab.word);
    assert.ok(vocabHit, `Arabic-typed query "${arabicTyped}" must match "${persianVocab.word}"`);
    assert.equal(typeof vocabHit.lesson, "number");
    assert.ok(vocabHit.lessonLabel);

    // ۲) تست ایندکس متن خوانداری (type: "text") همراه با refId و refKind و lesson
    const reading = v1.readings[0];
    assert.ok(reading);
    const readingQuery = reading.title.split(" ").slice(0, 2).join(" ");
    const resText = await searchGet(
      new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent(readingQuery)}&book=vision-one`, {
        headers: { "x-forwarded-for": "10.20.0.2" },
      }),
    );
    assert.equal(resText.status, 200);
    const jsonText = (await resText.json()) as { books: BookSearchResult[] };
    const textHit = jsonText.books[0]?.hits.find((h) => h.type === "text" && h.refId === reading.id);
    assert.ok(textHit, `Reading "${reading.title}" must be returned as a 'text' hit`);
    assert.equal(textHit.view, "texts");
    assert.equal(textHit.refKind, "reading");
    assert.equal(textHit.lesson, reading.lesson);

    // ۳) تست متادیتای پرش عمیق گرامر (refId + lesson)
    const grammar = v1.grammar.lessons[0];
    assert.ok(grammar);
    const resGrammar = await searchGet(
      new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent(grammar.title.slice(0, 18))}&book=vision-one`, {
        headers: { "x-forwarded-for": "10.20.0.3" },
      }),
    );
    const jsonGrammar = (await resGrammar.json()) as { books: BookSearchResult[] };
    const grammarHit = jsonGrammar.books[0]?.hits.find((h) => h.type === "grammar" && h.refId === grammar.id);
    assert.ok(grammarHit, `Grammar "${grammar.title}" must include refId and lesson`);
    assert.equal(grammarHit.lesson, grammar.lesson);
  });

  it("GET /api/search respects optional ?book= filter and raises per-book vocab cap above 4", async () => {
    const resScoped = await searchGet(
      new NextRequest("http://localhost:3000/api/search?q=in&book=vision-one", {
        headers: { "x-forwarded-for": "10.20.0.4" },
      }),
    );
    assert.equal(resScoped.status, 200);
    const body = (await resScoped.json()) as { books: BookSearchResult[] };
    assert.equal(body.books.length, 1);
    assert.equal(body.books[0]?.id, "vision-one");
    const vocabHits = body.books[0]?.hits.filter((h) => h.type === "vocab") ?? [];
    assert.ok(vocabHits.length > 4 && vocabHits.length <= 8, `Expected 5..8 scoped vocab hits, got ${vocabHits.length}`);
  });
});
