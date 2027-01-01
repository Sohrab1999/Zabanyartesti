import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { DictEntry, VocabEntry } from "@/data/types";
import {
  pickBookSampleWords,
  resolveDictEnrichError,
} from "../components/book/dictionary/dictionary-helpers";
import { setActiveBookId } from "./book-storage";
import {
  DEFAULT_DICT_GRID_PREFS,
  dictGridPrefsStore,
  parseDictGridPrefs,
  resetDictGridPrefs,
  updateDictGridPrefs,
} from "./dict-grid-prefs-store";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const lines = (rel: string) => read(rel).split("\n").length;

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
      clear: () => { store.clear(); },
    },
  });
}

const SAMPLE_VOCAB: VocabEntry[] = [
  { lesson: 1, lessonLabel: "درس ۱", word: "wildlife", meaning: "حیات وحش", pos: "n.", phonetic: "/ˈwaɪldlaɪf/" },
  { lesson: 1, lessonLabel: "درس ۱", word: "habitat", meaning: "زیستگاه", pos: "n.", phonetic: "/ˈhæbɪtæt/" },
  { lesson: 2, lessonLabel: "درس ۲", word: "solar", meaning: "خورشیدی", pos: "adj.", phonetic: "/ˈsəʊlə/" },
  { lesson: 2, lessonLabel: "درس ۲", word: "planet", meaning: "سیاره", pos: "n.", phonetic: "/ˈplænɪt/" },
  { lesson: 3, lessonLabel: "درس ۳", word: "museum", meaning: "موزه", pos: "n.", phonetic: "/mjuːˈziːəm/" },
  { lesson: 3, lessonLabel: "درس ۳", word: "custom", meaning: "رسم و آیین", pos: "n.", phonetic: "/ˈkʌstəm/" },
];

const SAMPLE_DICT: DictEntry[] = [
  { lesson: 1, word: "gallery", phonetic: "/ˈɡæləri/", pos: "n.", definition: "art room", examples: [] },
  { lesson: 2, word: "journal", phonetic: "/ˈdʒɜːnəl/", pos: "n.", definition: "daily record", examples: [] },
];

describe("Vocab Explorer & Smart Dictionary v2 — Phase 3", () => {
  it("pickBookSampleWords samples dynamically from active book + Persian meaning + fallback", () => {
    const picked = pickBookSampleWords(SAMPLE_DICT, SAMPLE_VOCAB, 6);
    assert.equal(picked.length, 6);
    assert.ok(picked.some((w) => /[\u0600-\u06FF]/.test(w)), "must include at least one Persian sample");
    assert.ok(picked.includes("wildlife"), "must sample from active book vocab");
    assert.equal(new Set(picked.map((w) => w.toLowerCase())).size, picked.length, "must deduplicate");

    const fromDictOnly = pickBookSampleWords(SAMPLE_DICT, [], 3);
    assert.deepEqual(fromDictOnly, ["gallery", "journal"]);

    const fallback = pickBookSampleWords([], [], 4);
    assert.equal(fallback.length, 4);
  });

  it("resolveDictEnrichError maps 429, 5xx, explicit server error, and network failure cleanly", () => {
    assert.equal(resolveDictEnrichError(429, "سقف روزانه تکمیل شده"), "سقف روزانه تکمیل شده");
    assert.ok(resolveDictEnrichError(429).includes("سقف"));
    assert.ok(resolveDictEnrichError(503).includes("موقتاً"));
    assert.ok(resolveDictEnrichError(null).includes("خطا"));
  });

  it("dictGridPrefsStore parses safely and isolates filters per active book", () => {
    assert.deepEqual(parseDictGridPrefs("not-json"), DEFAULT_DICT_GRID_PREFS);
    assert.deepEqual(
      parseDictGridPrefs(JSON.stringify({ lesson: 2, pos: "verb", sortBy: "alpha" })),
      { lesson: 2, pos: "verb", sortBy: "alpha", cefr: "all", bilingualOnly: false, studyFilter: "all", showExampleFa: true },
    );
    assert.deepEqual(
      parseDictGridPrefs(JSON.stringify({ lesson: -5, pos: "unknown", sortBy: "bad" })),
      DEFAULT_DICT_GRID_PREFS,
    );

    installMemoryLocalStorage();
    setActiveBookId("vision-one");
    resetDictGridPrefs();
    updateDictGridPrefs({ lesson: 2, pos: "noun", sortBy: "alpha" });
    dictGridPrefsStore.invalidate();
    assert.deepEqual(dictGridPrefsStore.get(), {
      lesson: 2, pos: "noun", sortBy: "alpha", cefr: "all", bilingualOnly: false, studyFilter: "all", showExampleFa: true,
    });

    setActiveBookId("grade-11");
    dictGridPrefsStore.invalidate();
    assert.deepEqual(dictGridPrefsStore.get(), DEFAULT_DICT_GRID_PREFS);

    setActiveBookId("vision-one");
    dictGridPrefsStore.invalidate();
    assert.deepEqual(dictGridPrefsStore.get(), {
      lesson: 2, pos: "noun", sortBy: "alpha", cefr: "all", bilingualOnly: false, studyFilter: "all", showExampleFa: true,
    });
    resetDictGridPrefs();
  });

  it("Phase 3 architecture invariants: 2-col desktop workbench, combobox ARIA, enrichError & ceilings", () => {
    const dictView = read("src/components/book/dictionary-view.tsx");
    assert.ok(dictView.includes("xl:grid-cols-[minmax(0,1fr)_480px]"), "2-column desktop workbench grid required");
    assert.ok(dictView.includes("xl:sticky"), "sticky entry column required on desktop");
    assert.ok(dictView.includes("window.innerWidth < 1280"), "scrollTo must be restricted to <1280px");
    assert.ok(dictView.includes("UniversalEntrySkeleton") && dictView.includes("UniversalEntryIdleHint"));
    assert.ok(dictView.includes("pickBookSampleWords"));

    const searchBar = read("src/components/book/dictionary/smart-dict-search-bar.tsx");
    assert.ok(searchBar.includes('role="combobox"'));
    assert.ok(searchBar.includes("aria-expanded"));
    assert.ok(searchBar.includes("aria-controls"));
    assert.ok(searchBar.includes("aria-activedescendant"));
    assert.ok(searchBar.includes("pointerdown"), "outside-click handler required");
    assert.ok(!searchBar.includes('"endangered"'), "Vision-1 hardcoded sample must be removed");

    const lookupHook = read("src/components/book/dictionary/use-universal-dict-lookup.ts");
    const entryCard = read("src/components/book/dictionary/universal-entry-card.tsx");
    assert.ok(lookupHook.includes("enrichError") && lookupHook.includes("resolveDictEnrichError"));
    assert.ok(entryCard.includes("enrichError") && entryCard.includes("تلاش مجدد"));

    const ceilings: [string, number][] = [
      ["src/lib/dict-grid-prefs-store.ts", 200],
      ["src/components/book/dictionary/universal-entry-skeleton.tsx", 65],
      ["src/components/book/dictionary/use-universal-dict-lookup.ts", 150],
      ["src/components/book/dictionary-view.tsx", 155],
      ["src/components/book/dictionary/smart-dict-search-bar.tsx", 175],
      ["src/components/book/dictionary/dict-suggestions-listbox.tsx", 80],
      ["src/components/book/dictionary/word-book-badges.tsx", 140],
      ["src/components/book/dictionary/word-book-context-panel.tsx", 140],
      ["src/components/book/dictionary/universal-entry-card.tsx", 200],
      ["src/components/book/dictionary/book-dict-grid.tsx", 200],
      ["src/components/book/dictionary/dictionary-helpers.ts", 200],
      ["src/lib/vocab-dict-v2-phase3.test.ts", 200],
    ];
    for (const [rel, max] of ceilings) {
      const n = lines(rel);
      assert.ok(n <= max, `${rel} has ${n} lines (max ${max})`);
    }
  });
});
