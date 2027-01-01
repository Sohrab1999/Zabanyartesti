import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, it } from "node:test";
import type { DictEntry } from "@/data/types";
import { parseDictGridPrefs } from "../dict-grid-prefs-store";
import { collectBackup, restoreBackup } from "../progress-backup";
import { clearStars, toggleStar } from "../star-store";
import { filterAndSortBookDictionaryAdvanced } from "./dictionary-filters";
import {
  createWordList,
  DEFAULT_WORD_LISTS,
  deleteWordList,
  getFoldersForWord,
  isWordInList,
  parseWordLists,
  renameWordList,
  resetWordLists,
  toggleWordInList,
  WORD_LISTS_STORAGE_KEY,
  wordListsStore,
} from "./word-lists-store";

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() { return map.size; },
    clear() { map.clear(); },
    getItem(k: string) { return map.has(k) ? map.get(k)! : null; },
    key(i: number) { return [...map.keys()][i] ?? null; },
    removeItem(k: string) { map.delete(k); },
    setItem(k: string, v: string) { map.set(k, String(v)); },
  };
}

describe("فاز ۴ · گام ۴.۳ — دفترچهٔ شخصی موضوعی (Custom Word Lists)", () => {
  beforeEach(() => {
    (globalThis as unknown as { localStorage: Storage }).localStorage = createMemoryStorage();
    wordListsStore.invalidate();
    resetWordLists();
    clearStars();
  });

  it("۳ پوشهٔ پیش‌فرض دارد و ایجاد، تغییر نام، حذف پوشهٔ دلخواه و افزودن/حذف واژه را درست انجام می‌دهد", () => {
    const initial = wordListsStore.get();
    assert.equal(initial.length, 3);
    assert.deepEqual(initial.map((l) => l.name), ["امتحان نهایی", "مکالمه", "واژه‌های سخت"]);

    // ایجاد پوشه دلخواه و جلوگیری از نام تکراری/خالی
    const custom = createWordList("  واژگان آیلتس  ");
    assert.ok(custom && custom.name === "واژگان آیلتس" && !custom.isDefault);
    assert.equal(createWordList("واژگان آیلتس"), null, "نام تکراری نباید ساخته شود");
    assert.equal(createWordList("   "), null, "نام خالی نباید ساخته شود");

    // تغییر نام پوشه
    assert.equal(renameWordList(custom.id, "واژگان کنکور"), true);
    assert.equal(wordListsStore.get().find((l) => l.id === custom.id)?.name, "واژگان کنکور");

    // افزودن/حذف واژه با یکتاسازی مستقل از حروف بزرگ و کوچک
    assert.equal(toggleWordInList("final-exam", "Protect"), true);
    assert.equal(toggleWordInList(custom.id, "protect"), true);
    const folders = getFoldersForWord(wordListsStore.get(), "PROTECT");
    assert.equal(folders.length, 2);
    assert.equal(isWordInList(wordListsStore.get(), "final-exam", "protect"), true);

    assert.equal(toggleWordInList("final-exam", "protect"), false);
    assert.equal(isWordInList(wordListsStore.get(), "final-exam", "protect"), false);

    // پوشهٔ پیش‌فرض حذف نمی‌شود ولی پوشهٔ دلخواه حذف می‌شود
    assert.equal(deleteWordList("final-exam"), false);
    assert.equal(deleteWordList(custom.id), true);
    assert.equal(wordListsStore.get().some((l) => l.id === custom.id), false);
  });

  it("در برابر JSON خراب و ساختار ناقص کاملاً مقاوم است و ۳ پوشهٔ پیش‌فرض را حفظ می‌کند", () => {
    for (const bad of ["{corrupt-json", "null", "42", "[]", "[{\"id\":123}]"]) {
      const parsed = parseWordLists(bad);
      assert.equal(parsed.length, DEFAULT_WORD_LISTS.length);
      assert.deepEqual(parsed.map((f) => f.id).sort(), ["final-exam", "hard-words", "speaking"]);
    }

    const partial = parseWordLists(JSON.stringify([
      { id: "my-1", name: "تست", words: ["nature", "Nature", 123, "  "] },
    ]));
    assert.ok(partial.some((f) => f.id === "my-1" && f.words.length === 1 && f.words[0] === "nature"));
    assert.ok(partial.some((f) => f.id === "final-exam"), "پوشه‌های پیش‌فرض باید حفظ شوند");
  });

  it("با پشتیبان‌گیری پیشرفت کاربر همگام است و هیچ تداخلی با نشان‌گذاری ستاره‌دار (star-store) ندارد", () => {
    const folder = createWordList("سفر");
    assert.ok(folder);
    toggleWordInList(folder.id, "luggage");
    toggleStar("protect");

    const backup = collectBackup();
    assert.ok(WORD_LISTS_STORAGE_KEY in backup.data, "کلید دفترچه شخصی باید در collectBackup وجود داشته باشد");

    // پاکسازی و بازیابی از پشتیبان
    localStorage.clear();
    wordListsStore.invalidate();
    assert.equal(wordListsStore.get().some((f) => f.id === folder.id), false);

    restoreBackup(backup.data);
    wordListsStore.invalidate();
    assert.equal(isWordInList(wordListsStore.get(), folder.id, "luggage"), true);

    // حذف پوشه هیچ اثری روی star-store ندارد
    deleteWordList(folder.id);
    const starRaw = [...Array(localStorage.length).keys()]
      .map((i) => localStorage.key(i)!)
      .find((k) => k.endsWith(":starred"));
    assert.ok(starRaw && localStorage.getItem(starRaw)?.includes("protect"));
  });

  it("فیلتر دفترچه شخصی در BookDictGrid و پارس ایمن تنظیمات قدیمی درست عمل می‌کند", () => {
    toggleWordInList("hard-words", "endangered");
    const lists = wordListsStore.get();
    const sample: DictEntry[] = [
      { word: "endangered", pos: "adj.", definition: "در معرض خطر", phonetic: "", examples: [], lesson: 1 },
      { word: "nature", pos: "n.", definition: "طبیعت", phonetic: "", examples: [], lesson: 1 },
    ];

    const filtered = filterAndSortBookDictionaryAdvanced(sample, {
      query: "", lesson: "all", pos: "all", sortBy: "lesson", cefr: "all",
      bilingualOnly: false, studyFilter: "all", wordListId: "hard-words",
      isInWordList: (w) => isWordInList(lists, "hard-words", w),
    });
    assert.deepEqual(filtered.map((d) => d.word), ["endangered"]);

    const legacyPrefs = parseDictGridPrefs(JSON.stringify({ lesson: 2, pos: "noun" }));
    assert.equal(legacyPrefs.wordListId, "all");
  });

  it("سقف خطوط (<= ۲۰۰ خط و universal-entry-card <= ۱۸۰)، Zero-Pill، فونت >= 11px و اتصال UI برقرار است", () => {
    const ceilings: Record<string, number> = {
      "src/lib/dictionary/word-lists-store.ts": 200,
      "src/lib/dictionary/dictionary-filters.ts": 200,
      "src/lib/dict-grid-prefs-store.ts": 200,
      "src/components/book/dictionary/word-list-picker.tsx": 200,
      "src/components/book/dictionary/universal-entry-card.tsx": 180,
      "src/components/book/dictionary/book-dict-filter-bar.tsx": 200,
      "src/components/book/dictionary/book-dict-grid.tsx": 200,
      "src/lib/dictionary/gen4-phase4-step3.test.ts": 200,
    };
    for (const [rel, max] of Object.entries(ceilings)) {
      const src = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
      const lines = src.split("\n").length;
      assert.ok(lines <= max, `${rel} has ${lines} lines (limit ${max})`);
      if (rel.endsWith(".tsx")) {
        assert.ok(!src.includes("rounded-full"), `${rel} نباید rounded-full داشته باشد`);
        assert.ok(!/text-\[(?:8|9|10)px\]/.test(src), `${rel} نباید فونت زیر 11px داشته باشد`);
      }
    }

    const card = fs.readFileSync(path.resolve(process.cwd(), "src/components/book/dictionary/universal-entry-card.tsx"), "utf8");
    const grid = fs.readFileSync(path.resolve(process.cwd(), "src/components/book/dictionary/book-dict-grid.tsx"), "utf8");
    assert.ok(card.includes("WordListPicker"), "UniversalEntryCard باید WordListPicker را رندر کند");
    assert.ok(grid.includes("useWordLists"), "BookDictGrid باید فیلتر دفترچه شخصی را متصل کند");
  });
});
