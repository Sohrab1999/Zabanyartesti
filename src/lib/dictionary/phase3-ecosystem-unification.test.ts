import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BOOKS, loadBookData } from "@/data/books/registry";
import { parseDictGridPrefs } from "@/lib/dict-grid-prefs-store";
import { filterAndSortBookDictionaryAdvanced } from "@/lib/dictionary/dictionary-filters";
import { buildBookExampleFaMap, resolveAnyExampleFa } from "@/lib/dictionary/example-translation-resolver";
import { buildPool as buildSentencePool } from "@/components/book/games/sentence-builder/engine";
import { collectSentences as collectClozeSentences } from "@/components/book/games/cloze/engine";

const PERSIAN_RE = /[\u0600-\u06FF]/;

test("resolveAnyExampleFa resolves from both offline vault and cached active book corpus", () => {
  const miniBook = {
    info: { title: "Mini Test" },
    readings: [
      {
        lesson: 1,
        paragraphs: [
          {
            en: "The astronomer observed the red planet carefully.",
            fa: "ستاره‌شناس سیاره سرخ را با دقت رصد کرد.",
          },
        ],
      },
    ],
  };

  const fromBook = resolveAnyExampleFa("The astronomer observed the red planet carefully.", miniBook);
  assert.equal(fromBook, "ستاره‌شناس سیاره سرخ را با دقت رصد کرد.");
  assert.strictEqual(buildBookExampleFaMap(miniBook), buildBookExampleFaMap(miniBook));

  assert.equal(resolveAnyExampleFa("", miniBook), undefined);
  assert.equal(resolveAnyExampleFa(undefined, miniBook), undefined);
});

test("resolveAnyExampleFa achieves 100% coverage across all 11 real books' dictionary and vocab examples", async () => {
  for (const meta of BOOKS) {
    const book = await loadBookData(meta.id);
    assert.ok(book, `expected book ${meta.id} to load`);
    for (const d of book.dictionary) {
      for (const ex of d.examples) {
        const fa = resolveAnyExampleFa(ex, book);
        assert.ok(fa && PERSIAN_RE.test(fa), `missing Persian translation for ${meta.id} dict example: ${ex}`);
      }
    }
    for (const v of book.vocab.all) {
      if (!v.example) continue;
      const fa = resolveAnyExampleFa(v.example, book);
      assert.ok(fa && PERSIAN_RE.test(fa), `missing Persian translation for ${meta.id} vocab example: ${v.example}`);
    }
  }
});

test("sentence-builder and cloze engines attach Persian translations to dictionary and vocab.example items", async () => {
  const v1 = await loadBookData("vision-one");
  assert.ok(v1);

  const sentenceItems = buildSentencePool(v1, -1);
  const dictSentenceItems = sentenceItems.filter((item) => item.kind === "example");
  assert.ok(dictSentenceItems.length > 0, "expected example items in sentence-builder pool");
  assert.ok(
    dictSentenceItems.every((item) => PERSIAN_RE.test(item.fa)),
    "every example sentence in sentence-builder should carry a Persian translation",
  );

  const clozeItems = collectClozeSentences(v1, -1);
  const fromExamples = clozeItems.filter((s) => Boolean(s.rawWord));
  assert.ok(fromExamples.length > 0, "expected vocab/dictionary examples in cloze sentence pool");
  assert.ok(
    fromExamples.every((s) => PERSIAN_RE.test(s.fa)),
    "every vocab/dictionary sentence in cloze should carry a Persian translation",
  );
});

test("parseDictGridPrefs defaults showExampleFa to true and respects explicit false", () => {
  assert.equal(parseDictGridPrefs("{}").showExampleFa, true);
  assert.equal(parseDictGridPrefs(JSON.stringify({ showExampleFa: false })).showExampleFa, false);
  assert.equal(parseDictGridPrefs(JSON.stringify({ showExampleFa: true })).showExampleFa, true);
});

test("filterAndSortBookDictionaryAdvanced supports Persian search and bilingualOnly via resolved example translations", () => {
  const entries = [
    {
      word: "observe",
      phonetic: "/əbˈzɜːrv/",
      pos: "verb",
      definition: "to watch carefully",
      examples: ["The astronomer observed the red planet carefully."],
      lesson: 1,
    },
  ];
  const resolveExampleFa = (en: string) =>
    en.includes("astronomer") ? "ستاره‌شناس سیارهٔ سرخ را با دقت رصد کرد." : undefined;

  const bilingualRes = filterAndSortBookDictionaryAdvanced(entries, {
    query: "",
    lesson: "all",
    pos: "all",
    sortBy: "lesson",
    cefr: "all",
    bilingualOnly: true,
    studyFilter: "all",
    resolveExampleFa,
  });
  assert.equal(bilingualRes.length, 1);

  const faQueryRes = filterAndSortBookDictionaryAdvanced(entries, {
    query: "ستاره‌شناس",
    lesson: "all",
    pos: "all",
    sortBy: "lesson",
    cefr: "all",
    bilingualOnly: false,
    studyFilter: "all",
    resolveExampleFa,
  });
  assert.equal(faQueryRes.length, 1);
});

test("Phase 3 modified files respect <= 200 line ceiling and zero-pill discipline", () => {
  const files = [
    "src/lib/dictionary/example-translation-resolver.ts",
    "src/lib/dictionary/dictionary-filters.ts",
    "src/lib/dict-grid-prefs-store.ts",
    "src/components/book/dictionary/dict-sense-list.tsx",
    "src/components/book/dictionary/book-dict-grid.tsx",
    "src/components/book/dictionary/book-dict-filter-bar.tsx",
    "src/components/book/lookup/lookup-meaning-tab.tsx",
    "src/components/book/lookup/lookup-verb-and-srs-cards.tsx",
    "src/components/book/games/sentence-builder/engine.ts",
    "src/components/book/games/cloze/engine.ts",
    "src/components/book/flashcard/flashcard-context-back.tsx",
    "src/components/book/flashcard/print-flashcard-preview.tsx",
    "src/components/book/flashcard/print-flashcard-sheet.tsx",
    "src/components/book/flashcard/print-template-builder.ts",
  ];

  for (const rel of files) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= 200, `${rel} has ${lines} lines (> 200 ceiling)`);
    assert.ok(!content.includes("rounded-full"), `${rel} contains disallowed rounded-full`);
  }
});
