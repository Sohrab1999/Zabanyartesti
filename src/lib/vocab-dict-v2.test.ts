import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { setActiveBookId } from "./book-storage";
import {
  consumePendingDictIntent,
  openWordInUniversalDictionary,
  resetDictIntentStore,
  subscribeDictIntent,
  type DictIntent,
} from "./dict-intent-store";
import { setCurrentNavView } from "./nav-store";
import {
  buildDictEntryKey,
  buildStableEntryKeys,
  buildVocabEntryKey,
} from "./vocab-entry-keys";
import {
  DEFAULT_VOCAB_PREFS,
  parseVocabPrefs,
  resetVocabPrefs,
  updateVocabPrefs,
  vocabPrefsStore,
} from "./vocab-prefs-store";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const mock = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
  };
  Object.defineProperty(globalThis, "localStorage", { value: mock, configurable: true });
  return store;
}

describe("Vocabulary Explorer & Smart Dictionary v2 — Phase 1 Foundation", () => {
  it("1-1: parseVocabPrefs validates fields safely and falls back on malformed JSON", () => {
    assert.deepEqual(parseVocabPrefs("not-json"), DEFAULT_VOCAB_PREFS);
    assert.deepEqual(parseVocabPrefs("null"), DEFAULT_VOCAB_PREFS);
    assert.deepEqual(
      parseVocabPrefs(JSON.stringify({ lesson: -99, statusFilter: "bogus", mode: "grid", sortBy: "x", posFilter: "z" })),
      DEFAULT_VOCAB_PREFS,
    );
    assert.deepEqual(
      parseVocabPrefs(JSON.stringify({ lesson: 2, statusFilter: "unlearned", mode: "table", sortBy: "alpha", posFilter: "verb" })),
      { lesson: 2, statusFilter: "unlearned", mode: "table", sortBy: "alpha", posFilter: "verb" },
    );
  });

  it("1-1: vocabPrefsStore persists and isolates preferences per active book", () => {
    installMemoryLocalStorage();
    setActiveBookId("vision-one");
    resetVocabPrefs();
    updateVocabPrefs({ lesson: 3, statusFilter: "starred", mode: "table" });

    vocabPrefsStore.invalidate();
    assert.deepEqual(vocabPrefsStore.get(), {
      ...DEFAULT_VOCAB_PREFS,
      lesson: 3,
      statusFilter: "starred",
      mode: "table",
    });

    setActiveBookId("grade-11");
    assert.deepEqual(vocabPrefsStore.get(), DEFAULT_VOCAB_PREFS);
    updateVocabPrefs({ lesson: 1, mode: "cards", statusFilter: "unlearned" });

    setActiveBookId("vision-one");
    assert.equal(vocabPrefsStore.get().lesson, 3);
    assert.equal(vocabPrefsStore.get().mode, "table");
  });

  it("1-2: dict-intent-store enforces single-consume before mount and leaves zero stale intent when mounted", () => {
    resetDictIntentStore();
    setCurrentNavView("vocab");

    openWordInUniversalDictionary("   ");
    assert.equal(consumePendingDictIntent(), null);

    openWordInUniversalDictionary("protect");
    const first = consumePendingDictIntent();
    assert.ok(first);
    assert.equal(first.word, "protect");
    assert.equal(first.origin, "vocab");
    assert.equal(consumePendingDictIntent(), null, "Consumed intent must not replay on remount");

    const received: DictIntent[] = [];
    const unsub = subscribeDictIntent((intent) => received.push(intent));
    openWordInUniversalDictionary("nature", "vocab");
    unsub();

    assert.equal(received.length, 1);
    assert.equal(received[0]?.word, "nature");
    assert.equal(received[0]?.origin, "vocab");
    assert.equal(consumePendingDictIntent(), null, "Active subscriber must clear pending intent immediately");
  });

  it("1-4: buildStableEntryKeys produces index-independent keys and disambiguates exact duplicates", () => {
    const a = { lesson: 1, lessonLabel: "درس ۱", word: "light", pos: "n.", meaning: "نور" };
    const b = { lesson: 1, lessonLabel: "درس ۱", word: "light", pos: "adj.", meaning: "سبک" };
    const dupA = { ...a };

    const fullKeys = buildStableEntryKeys([a, b, dupA], buildVocabEntryKey);
    assert.equal(new Set(fullKeys).size, 3);
    assert.notEqual(fullKeys[0], fullKeys[1]);
    assert.equal(fullKeys[2], `${fullKeys[0]}#2`);

    const filteredKeys = buildStableEntryKeys([b], buildVocabEntryKey);
    assert.equal(filteredKeys[0], fullKeys[1], "Key of remaining entry must stay identical after filtering");

    const dictKeys = buildStableEntryKeys(
      [
        { lesson: 1, word: "protect", pos: "v.", definition: "keep safe" },
        { lesson: 2, word: "protect", pos: "v.", definition: "keep safe" },
      ],
      buildDictEntryKey,
    );
    assert.equal(new Set(dictKeys).size, 2);
  });

  it("1-3 & Architecture Audit: hover hijacking removed, globals removed, no index keys, all Phase 1 files <= 200 lines", () => {
    const cardSrc = readSrc("src/components/book/vocab/vocab-card-item.tsx");
    const tableSrc = readSrc("src/components/book/vocab/vocab-table-view.tsx");
    const gridSrc = readSrc("src/components/book/vocab-card-grid.tsx");
    const dictViewSrc = readSrc("src/components/book/dictionary-view.tsx");
    const dictGridSrc = readSrc("src/components/book/dictionary/book-dict-grid.tsx");

    assert.equal(cardSrc.includes("onMouseEnter"), false, "VocabCardItem must not hijack inspector via onMouseEnter");
    assert.equal(tableSrc.includes("onMouseEnter"), false, "VocabTableView must not hijack inspector via onMouseEnter");
    assert.equal(dictViewSrc.includes("pendingDictWord"), false, "DictionaryView must not keep module-level pendingDictWord");
    assert.equal(gridSrc.includes("${w.word}-${i}"), false, "VocabCardGrid must not use index-based React keys");
    assert.equal(tableSrc.includes("${w.word}-${i}"), false, "VocabTableView must not use index-based React keys");
    assert.equal(dictGridSrc.includes("virtualRow.index * cols + j"), false, "BookDictGrid must not use index-based React keys");

    const phase1Files = [
      "src/lib/vocab-entry-keys.ts",
      "src/lib/vocab-prefs-store.ts",
      "src/lib/dict-intent-store.ts",
      "src/lib/vocab-dict-v2.test.ts",
      "src/components/book/vocabulary-view.tsx",
      "src/components/book/vocab-card-grid.tsx",
      "src/components/book/vocab/vocab-card-item.tsx",
      "src/components/book/vocab/vocab-table-view.tsx",
      "src/components/book/dictionary-view.tsx",
      "src/components/book/dictionary/book-dict-grid.tsx",
    ];
    for (const rel of phase1Files) {
      const lines = readSrc(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (strict ceiling is 200)`);
    }
  });
});
