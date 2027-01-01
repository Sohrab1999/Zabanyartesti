import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { BookSearchResult } from "@/components/book/global-search-types";
import {
  clearRecentSearches,
  filterAndPrioritizeSearchResults,
  loadRecentSearches,
  matchQuickNavCommands,
  removeRecentSearch,
  saveRecentSearch,
  shouldTriggerGlobalSearchSlash,
} from "@/components/book/shell/global-search-helpers";

const SAMPLE_RESULTS: BookSearchResult[] = [
  {
    id: "grade-12",
    title: "پایه دوازدهم",
    emoji: "🎓",
    gradeLabel: "پایه دوازدهم",
    hits: [
      { type: "vocab", title: "environment", subtitle: "محیط زیست — درس ۱", view: "vocab", targetWord: "environment", lesson: 1 },
      { type: "grammar", title: "مجهول", subtitle: "Passive Voice", view: "grammar", refId: "g12-1", lesson: 1 },
      { type: "text", title: "Save Nature", subtitle: "متن خوانداری — Save Nature", view: "texts", refId: "r12-1", refKind: "reading", lesson: 1 },
      { type: "quiz", title: "Sample quiz question", subtitle: "درس ۱", view: "quiz", lesson: 1 },
    ],
  },
  {
    id: "vision-one",
    title: "پایه دهم",
    emoji: "📘",
    gradeLabel: "پایه دهم",
    hits: [
      { type: "vocab", title: "endangered", subtitle: "در خطر انقراض — درس ۱", view: "vocab", targetWord: "endangered", lesson: 1 },
      { type: "verb", title: "go · went · gone", subtitle: "رفتن", view: "verbs", targetWord: "go" },
    ],
  },
];

const ALL_GEN2_SEARCH_FILES = [
  "src/lib/search-normalizer.ts",
  "src/lib/search-index-builder.ts",
  "src/lib/search-index.ts",
  "src/app/api/search/route.ts",
  "src/components/book/global-search-types.ts",
  "src/components/book/shell/global-search-helpers.ts",
  "src/components/book/shell/global-search-commands.ts",
  "src/components/book/shell/global-search-suggestions.ts",
  "src/components/book/shell/global-search-actions.ts",
  "src/components/book/shell/global-search-command-group.tsx",
  "src/components/book/shell/global-search-filter-bar.tsx",
  "src/components/book/shell/global-search-results.tsx",
  "src/components/book/shell/global-search-panels.tsx",
  "src/components/book/shell/use-global-search.ts",
  "src/components/book/dictionary/global-search-dict-card.tsx",
  "src/components/book/global-search.tsx",
  "src/components/ui/command.tsx",
  "src/lib/global-search-upgrade.test.ts",
  "src/lib/search-gen2-phase01.test.ts",
  "src/lib/search-gen2-phase2.test.ts",
  "src/lib/search-gen2-phase3.test.ts",
];

describe("Global Search, Command Palette & Quick Navigation Studio Upgrade (Phases 0 to 4)", () => {
  it("filterAndPrioritizeSearchResults pins active book, supports text hits, and filters by scope and type", () => {
    const allOut = filterAndPrioritizeSearchResults(SAMPLE_RESULTS, "vision-one", "all", "all");
    assert.equal(allOut.books.length, 2);
    assert.equal(allOut.books[0]?.id, "vision-one", "Active book must be pinned to the first position");
    assert.equal(allOut.books[0]?.isActiveBook, true);
    assert.equal(allOut.activeBookHitsCount, 2);
    assert.equal(allOut.totalHits, 6);
    assert.equal(allOut.typeCounts.vocab, 2);
    assert.equal(allOut.typeCounts.grammar, 1);
    assert.equal(allOut.typeCounts.text, 1);

    const activeBookOnly = filterAndPrioritizeSearchResults(SAMPLE_RESULTS, "vision-one", "active-book", "all");
    assert.equal(activeBookOnly.books.length, 1);
    assert.equal(activeBookOnly.books[0]?.id, "vision-one");
    assert.equal(activeBookOnly.totalHits, 2);

    const textOnly = filterAndPrioritizeSearchResults(SAMPLE_RESULTS, "vision-one", "all", "text");
    assert.equal(textOnly.books.length, 1);
    assert.equal(textOnly.books[0]?.id, "grade-12");
    assert.equal(textOnly.totalHits, 1);
  });

  it("saveRecentSearch, removeRecentSearch (single-item delete), and clearRecentSearches manage history cleanly", () => {
    const store = new Map<string, string>();
    const prevWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => { store.set(k, v); },
        removeItem: (k: string) => { store.delete(k); },
      },
    };
    try {
      saveRecentSearch("environment");
      saveRecentSearch("محیط زیست");
      saveRecentSearch("endangered");
      saveRecentSearch("Environment"); // case-insensitive dedupe moves to front
      assert.deepEqual(loadRecentSearches(), ["Environment", "endangered", "محیط زیست"]);

      const afterSingleRemove = removeRecentSearch("endangered");
      assert.deepEqual(afterSingleRemove, ["Environment", "محیط زیست"]);
      assert.deepEqual(loadRecentSearches(), ["Environment", "محیط زیست"]);

      clearRecentSearches();
      assert.deepEqual(loadRecentSearches(), []);
    } finally {
      if (prevWindow === undefined) delete (globalThis as { window?: unknown }).window;
      else (globalThis as { window?: unknown }).window = prevWindow;
    }
  });

  it("matchQuickNavCommands returns default zero-query studios and matches Persian/English keywords", () => {
    const zeroQuery = matchQuickNavCommands("", 6);
    assert.equal(zeroQuery.length, 6);
    assert.ok(zeroQuery.some((c) => c.id === "review"));
    assert.ok(zeroQuery.some((c) => c.id === "games"));
    assert.ok(matchQuickNavCommands("معلم", 4).some((c) => c.id === "tutor"));
    assert.ok(matchQuickNavCommands("تلفظ", 4).some((c) => c.id === "speaking"));
  });

  it("shouldTriggerGlobalSearchSlash activates on '/' only outside form fields", () => {
    assert.equal(shouldTriggerGlobalSearchSlash({ key: "/" }, "DIV", false), true);
    assert.equal(shouldTriggerGlobalSearchSlash({ key: "/" }, "INPUT", false), false);
    assert.equal(shouldTriggerGlobalSearchSlash({ key: "/" }, "TEXTAREA", false), false);
    assert.equal(shouldTriggerGlobalSearchSlash({ key: "/" }, "DIV", true), false);
    assert.equal(shouldTriggerGlobalSearchSlash({ key: "/", ctrlKey: true }, "DIV", false), false);
  });

  it("GlobalSearchButton, useGlobalSearch, and panels wire deep-jump, shouldFilter=false, error alert, and slash shortcut", () => {
    const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const searchSrc = read("src/components/book/global-search.tsx");
    const actionsSrc = read("src/components/book/shell/global-search-actions.ts");
    const cmdGroupSrc = read("src/components/book/shell/global-search-command-group.tsx");
    const hookSrc = read("src/components/book/shell/use-global-search.ts");
    const panelsSrc = read("src/components/book/shell/global-search-panels.tsx");
    const resultsSrc = read("src/components/book/shell/global-search-results.tsx");

    assert.ok(hookSrc.includes("shouldTriggerGlobalSearchSlash"));
    assert.ok(hookSrc.includes("Promise.allSettled"));
    assert.ok(searchSrc.includes("shouldFilter={false}"));
    assert.ok(searchSrc.includes("LiveCommandPaletteGroup"));
    assert.ok(actionsSrc.includes("requestCrossBookJump"));
    assert.ok(cmdGroupSrc.includes('role="alert"'));
    assert.ok(searchSrc.includes("SearchFilterBar"));
    assert.ok(searchSrc.includes("ZeroQueryCommandPanel"));
    assert.ok(searchSrc.includes("BookSearchResultsList"));
    assert.ok(resultsSrc.includes("کتاب فعال شما"));
    assert.ok(panelsSrc.includes("جست‌وجوهای اخیر"));
    assert.ok(panelsSrc.includes("پرش سریع به استودیوها و ابزارها"));
  });

  it("All 21 Global Search Gen2 files strictly obey the <= 185 line ceiling (and global-search.tsx <= 150)", () => {
    for (const rel of ALL_GEN2_SEARCH_FILES) {
      const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 185, `${rel} has ${lines} lines (> 185)`);
    }
    const mainLines = fs.readFileSync(path.join(process.cwd(), "src/components/book/global-search.tsx"), "utf8").split("\n").length;
    assert.ok(mainLines <= 150, `global-search.tsx has ${mainLines} lines (> 150)`);
  });
});
