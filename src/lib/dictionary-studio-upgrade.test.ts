import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { DictEntry } from "@/data/types";
import {
  classifyDictPos,
  extractDictLessons,
  filterAndSortBookDictionary,
  stepSuggestionIndex,
} from "../components/book/dictionary/dictionary-helpers";
import {
  clearRecentDictSearches,
  pushRecentDictSearch,
  recentDictStore,
} from "../components/book/dictionary/dict-recent-store";

const ROOT = process.cwd();

function readFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function lineCount(relPath: string): number {
  return readFile(relPath).split("\n").length;
}

const SAMPLE_DICT: DictEntry[] = [
  {
    lesson: 2,
    word: "zebra",
    phonetic: "/ˈzebrə/",
    pos: "n.",
    definition: "an African wild animal with black and white stripes",
    examples: ["Zebras live in herds."],
  },
  {
    lesson: 1,
    word: "protect",
    phonetic: "/prəˈtekt/",
    pos: "v.",
    definition: "to keep someone or something safe from injury or damage",
    examples: ["We must protect nature."],
  },
  {
    lesson: 1,
    word: "endangered",
    phonetic: "/ɪnˈdeɪndʒəd/",
    pos: "adj.",
    definition: "in danger of being harmed, lost, or extinct",
    examples: ["The Iranian cheetah is an endangered animal."],
  },
  {
    lesson: 2,
    word: "carefully",
    phonetic: "/ˈkeəfəli/",
    pos: "adv.",
    definition: "with great attention",
    examples: ["Drive carefully."],
  },
];

describe("Universal Dictionary & Word Lookup Studio Upgrade (Phases 1 to 4)", () => {
  it("Phase 1: classifyDictPos, extractDictLessons, and filterAndSortBookDictionary work accurately", () => {
    assert.equal(classifyDictPos("n."), "noun");
    assert.equal(classifyDictPos("Verb"), "verb");
    assert.equal(classifyDictPos("adj."), "adj");
    assert.equal(classifyDictPos("adverb"), "adv");
    assert.equal(classifyDictPos(""), "other");

    assert.deepEqual(extractDictLessons(SAMPLE_DICT), [1, 2]);

    const lesson1 = filterAndSortBookDictionary(SAMPLE_DICT, {
      query: "",
      lesson: 1,
      pos: "all",
      sortBy: "lesson",
    });
    assert.deepEqual(lesson1.map((d) => d.word), ["endangered", "protect"]);

    const verbsOnly = filterAndSortBookDictionary(SAMPLE_DICT, {
      query: "",
      lesson: "all",
      pos: "verb",
      sortBy: "lesson",
    });
    assert.deepEqual(verbsOnly.map((d) => d.word), ["protect"]);

    const alphaSorted = filterAndSortBookDictionary(SAMPLE_DICT, {
      query: "",
      lesson: "all",
      pos: "all",
      sortBy: "alpha",
    });
    assert.deepEqual(alphaSorted.map((d) => d.word), ["carefully", "endangered", "protect", "zebra"]);
  });

  it("Phase 1 & 2: stepSuggestionIndex cycles keyboard selection and clearRecentDictSearches empties history", () => {
    assert.equal(stepSuggestionIndex(-1, 4, 1), 0);
    assert.equal(stepSuggestionIndex(0, 4, 1), 1);
    assert.equal(stepSuggestionIndex(3, 4, 1), 0);
    assert.equal(stepSuggestionIndex(0, 4, -1), 3);
    assert.equal(stepSuggestionIndex(-1, 0, 1), -1);

    pushRecentDictSearch("protect");
    assert.ok(recentDictStore.get().includes("protect"));
    clearRecentDictSearches();
    assert.deepEqual(recentDictStore.get(), []);
  });

  it("Phase 2 & 3: SmartDictSearchBar, UniversalEntryCard, WordBookBadges, and BookDictGrid wire upgraded UX", () => {
    const searchBar = readFile("src/components/book/dictionary/smart-dict-search-bar.tsx");
    const entryCard = readFile("src/components/book/dictionary/universal-entry-card.tsx");
    const badges = readFile("src/components/book/dictionary/word-book-badges.tsx");
    const grid = readFile("src/components/book/dictionary/book-dict-grid.tsx");

    assert.ok(searchBar.includes("stepSuggestionIndex"), "SmartDictSearchBar must support keyboard arrow navigation");
    assert.ok(searchBar.includes("clearRecentDictSearches"), "SmartDictSearchBar must allow clearing recent searches");
    assert.ok(entryCard.includes("useLearnedWords"), "UniversalEntryCard must support marking words as learned");
    assert.ok(entryCard.includes("<SentenceCheckWidget"), "UniversalEntryCard must embed SentenceCheckWidget");
    assert.ok(badges.includes("requestCrossBookJump") && badges.includes("setBook"), "WordBookBadges must allow switching to target book");
    assert.ok(grid.includes("filterAndSortBookDictionary"), "BookDictGrid must filter by lesson/POS and sort");
  });

  it("Phase 4: All dictionary studio files strictly obey the <= 200 line ceiling", () => {
    const files = [
      "src/components/book/dictionary-view.tsx",
      "src/components/book/dictionary/dictionary-helpers.ts",
      "src/components/book/dictionary/dict-recent-store.ts",
      "src/components/book/dictionary/smart-dict-search-bar.tsx",
      "src/components/book/dictionary/universal-entry-card.tsx",
      "src/components/book/dictionary/use-universal-dict-lookup.ts",
      "src/components/book/dictionary/word-book-badges.tsx",
      "src/components/book/dictionary/word-relations-panel.tsx",
      "src/components/book/dictionary/book-dict-grid.tsx",
      "src/lib/dictionary-studio-upgrade.test.ts",
    ];
    for (const rel of files) {
      const lines = lineCount(rel);
      assert.ok(lines <= 200, `${rel} has ${lines} lines (strict ceiling is 200)`);
    }
  });
});
