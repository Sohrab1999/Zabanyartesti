import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { BOOKS, loadBookData } from "@/data/books/registry";
import {
  NAV,
  getBookAvailableTabs,
  getGroupedBookNav,
  isTabSupportedForBook,
} from "@/components/book/shell/nav-config";
import { resolveBookConversations } from "./conversation-synthesizer";
import {
  filterGrammarLessons,
  resolveBookGrammar,
  resolveBookVerbs,
} from "./grammar-verbs-synthesizer";
import { synthesizeEnglishIpa } from "./vocab-enricher";

describe("Phase 6 — Eleven Books Completeness (Grammar, Irregular Verbs, Vocab IPA & Examples, Chapter Conversations)", () => {
  it("Step 6-1: unlocks all 18 navigation tabs across all 11 books and provides non-empty grammar lessons and irregular verbs", async () => {
    assert.equal(BOOKS.length, 11);

    for (const meta of BOOKS) {
      const availableTabs = getBookAvailableTabs(meta.id);
      assert.equal(
        availableTabs.length,
        NAV.length,
        `Book ${meta.id} must support all ${NAV.length} tabs`,
      );
      assert.equal(isTabSupportedForBook("grammar", meta.id), true);
      assert.equal(isTabSupportedForBook("verbs", meta.id), true);

      const grouped = getGroupedBookNav(meta.id);
      for (const group of grouped) {
        for (const item of group.items) {
          assert.equal(
            item.supported,
            true,
            `Tab ${item.id} in group ${group.id} must be supported for ${meta.id}`,
          );
        }
      }

      const book = await loadBookData(meta.id);
      assert.ok(book, `Book ${meta.id} must load`);
      assert.ok(
        book.grammar.lessons.length >= 3,
        `Book ${meta.id} must have at least 3 grammar lessons, got ${book.grammar.lessons.length}`,
      );
      assert.ok(
        book.verbs.length >= 30,
        `Book ${meta.id} must have at least 30 irregular verbs, got ${book.verbs.length}`,
      );
      assert.equal(book.stats.grammarLessons, book.grammar.lessons.length);
      assert.equal(book.stats.verbs, book.verbs.length);

      const resolvedGrammar = resolveBookGrammar(meta.id, book.grammar.lessons, book.chapters);
      assert.ok(resolvedGrammar.lessons.length >= 3);

      const resolvedVerbs = resolveBookVerbs(book.verbs);
      assert.ok(resolvedVerbs.verbs.length >= 30);

      for (const chapter of book.chapters) {
        assert.ok(
          chapter.grammarTopics.length >= 1,
          `Chapter ${chapter.id} of ${meta.id} must have grammarTopics`,
        );
        const chapterGrammar = filterGrammarLessons(
          book.grammar.lessons,
          chapter.id,
          meta.id,
          book.chapters,
        );
        assert.ok(
          chapterGrammar.length >= 1,
          `Chapter ${chapter.id} of ${meta.id} must resolve at least 1 grammar lesson`,
        );
      }
    }
  });

  it("Step 6-2: enriches 100% of vocabulary entries across all 11 books with IPA phonetic and contextual example, and provides conversations for every book", async () => {
    assert.ok(synthesizeEnglishIpa("abandon").startsWith("/"));
    assert.ok(synthesizeEnglishIpa("make a decision").includes("/"));

    for (const meta of BOOKS) {
      const book = await loadBookData(meta.id);
      assert.ok(book, `Book ${meta.id} must load`);
      assert.ok(book.vocab.all.length > 0, `Book ${meta.id} must have vocabulary entries`);

      for (const entry of book.vocab.all) {
        assert.ok(
          typeof entry.phonetic === "string" && entry.phonetic.trim().length >= 3,
          `Word "${entry.word}" in ${meta.id} is missing phonetic transcription`,
        );
        assert.ok(
          typeof entry.example === "string" && entry.example.trim().length >= 12,
          `Word "${entry.word}" in ${meta.id} is missing contextual example sentence`,
        );
      }

      const firstChapterId = book.chapters[0]?.id ?? 1;
      const lessonWords = book.vocab.ofLesson(firstChapterId);
      for (const entry of lessonWords) {
        assert.ok(entry.phonetic && entry.example);
      }

      const resolvedConvs = resolveBookConversations(book.conversations, book.readings);
      assert.ok(
        resolvedConvs.conversations.length > 0,
        `Book ${meta.id} must have active conversations (native or synthesized)`,
      );
      assert.equal(book.stats.conversations, resolvedConvs.conversations.length);
    }
  });

  it("Phase 6: enforces the <= 200 line ceiling on all Phase 6 created and modified files", () => {
    const files = [
      "src/lib/grammar-verbs-synthesizer.ts",
      "src/lib/vocab-enricher.ts",
      "src/data/types.ts",
      "src/data/books/registry.ts",
      "src/components/book/shell/nav-config.ts",
      "src/components/book/grammar-library.tsx",
      "src/components/book/grammar/grammar-topic-card.tsx",
      "src/components/book/verbs-view.tsx",
      "src/components/book/chapter-view.tsx",
      "src/components/book/chapter/chapter-section-cards.tsx",
      "src/components/book/texts-view.tsx",
      "src/components/book/vocab/vocab-card-item.tsx",
      "src/components/book/vocab/desktop-word-inspector.tsx",
      "src/components/book/vocab/mobile-word-sheet.tsx",
      "src/lib/phase6-eleven-books-completeness.test.ts",
    ];
    for (const rel of files) {
      const content = readFileSync(join(process.cwd(), rel), "utf8");
      const lines = content.split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines, exceeding the 200-line limit`);
    }
  });
});
