import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { BookId } from "../data/books/types";
import {
  NAV,
  NAV_GROUPS,
  getBookAvailableTabs,
  getGroupedBookNav,
  isTabSupportedForBook,
} from "../components/book/shell/nav-config";
import {
  isMistakesKey,
  isNotesKey,
  isUnionArrayKey,
  mergeNotesObjects,
  mergeProgressValue,
  unionMergeArrays,
} from "./account-sync-merge";

const GRADED_BOOKS: BookId[] = [
  "vision-one",
  "grade-7",
  "grade-8",
  "grade-9",
  "grade-11",
  "grade-12",
];

const UNGRADED_BOOKS: BookId[] = [
  "collocations",
  "hill-intro",
  "hill-elem",
  "hill-inter",
  "hill-adv",
];

describe("فاز ۷ آمادگی لانچ — ممیزی UX ناوبری ۵گانه و ادغام چنددستگاهی mistakes و notes", () => {
  it("قدم ۷-۱: دسته‌بندی ۵گانهٔ NAV_GROUPS تمام ۱۸ تب ناوبری را بدون تکرار یا جاافتادگی پوشش می‌دهد", () => {
    assert.equal(NAV_GROUPS.length, 5);
    const groupedIds = NAV_GROUPS.flatMap((g) => g.itemIds);
    assert.equal(groupedIds.length, NAV.length);
    assert.equal(new Set(groupedIds).size, NAV.length);
    for (const item of NAV) {
      assert.ok(groupedIds.includes(item.id), `تب ${item.id} باید در یکی از گروه‌های ۵گانه باشد`);
    }
  });

  it("قدم ۷-۱ (ب): تابع getBookAvailableTabs برای هر ۱۱ کتاب (۶ کتاب درسی و ۵ کتاب داستان/کالوکیشن) تمام ۱۸ تب فعال را برمی‌گرداند", () => {
    for (const book of [...GRADED_BOOKS, ...UNGRADED_BOOKS]) {
      const tabs = getBookAvailableTabs(book);
      assert.equal(tabs.length, 18, `کتاب ${book} باید همهٔ ۱۸ تب را داشته باشد`);
      assert.equal(isTabSupportedForBook("grammar", book), true);
      assert.equal(isTabSupportedForBook("verbs", book), true);

      const grouped = getGroupedBookNav(book);
      const practiceGroup = grouped.find((g) => g.id === "practice-games");
      assert.ok(practiceGroup);
      const grammarItem = practiceGroup.items.find((i) => i.id === "grammar");
      assert.equal(grammarItem?.supported, true);
    }

    // پشتیبانی بر اساس stats صریح
    assert.equal(isTabSupportedForBook("grammar", "vision-one", { grammarLessons: 0, verbs: 10 }), false);
    assert.equal(isTabSupportedForBook("verbs", "collocations", { grammarLessons: 0, verbs: 25 }), true);
  });

  it("قدم ۷-۲ (الف): ادغام چنددستگاهی :mistakes بیشترین count و جدیدترین زمان (at / lastAt) را به ازای هر id حفظ می‌کند", () => {
    assert.equal(isMistakesKey("visionone:book:vision-one:mistakes"), true);
    assert.equal(isUnionArrayKey("visionone:book:vision-one:mistakes"), true);

    const serverMistakes = JSON.stringify([
      { id: "q-101", count: 2, at: "2026-10-01T10:00:00.000Z", lastAt: 1700000100 },
      { id: "q-102", count: 4, at: "2026-10-05T12:00:00.000Z", lastAt: 1700000500 },
    ]);
    const localMistakes = JSON.stringify([
      { id: "q-101", count: 5, at: "2026-10-08T15:30:00.000Z", lastAt: 1700000900 },
      { id: "q-102", count: 1, at: "2026-10-02T08:00:00.000Z", lastAt: 1700000200 },
      { id: "q-103", count: 1, at: "2026-10-09T09:00:00.000Z", lastAt: 1700001000 },
    ]);

    const mergedRaw = mergeProgressValue(
      "visionone:book:vision-one:mistakes",
      serverMistakes,
      localMistakes,
    );
    const merged = JSON.parse(mergedRaw) as Array<{
      id: string;
      count: number;
      at: string;
      lastAt: number;
    }>;

    assert.equal(merged.length, 3);
    const q101 = merged.find((m) => m.id === "q-101")!;
    assert.equal(q101.count, 5);
    assert.equal(q101.at, "2026-10-08T15:30:00.000Z");
    assert.equal(q101.lastAt, 1700000900);

    const q102 = merged.find((m) => m.id === "q-102")!;
    assert.equal(q102.count, 4);
    assert.equal(q102.at, "2026-10-05T12:00:00.000Z");
    assert.equal(q102.lastAt, 1700000500);

    const q103 = merged.find((m) => m.id === "q-103")!;
    assert.equal(q103.count, 1);
  });

  it("قدم ۷-۲ (ب): ادغام چنددستگاهی :notes تمام یادداشت‌های هر دو دستگاه را بدون افت داده ترکیب می‌کند", () => {
    assert.equal(isNotesKey("visionone:book:vision-one:notes"), true);
    assert.equal(isUnionArrayKey("visionone:book:vision-one:notes"), true);

    const serverNotes = JSON.stringify({
      abandon: "ترک کردن",
      keen: { text: "تیز (نسخه قدیمی)", updatedAt: 1000 },
       emptyNote: "",
    });
    const localNotes = JSON.stringify({
      abandon: "ترک کردن، رها کردن کامل (مثال: abandon ship)",
      keen: { text: "تیز و مشتاق (نسخه جدید)", updatedAt: 2500 },
      jealous: "حسود",
      emptyNote: "یادداشت تکمیل‌شده در موبایل",
    });

    const mergedRaw = mergeProgressValue(
      "visionone:book:vision-one:notes",
      serverNotes,
      localNotes,
    );
    const merged = JSON.parse(mergedRaw) as Record<string, unknown>;

    assert.equal(merged.abandon, "ترک کردن، رها کردن کامل (مثال: abandon ship)");
    assert.deepEqual(merged.keen, { text: "تیز و مشتاق (نسخه جدید)", updatedAt: 2500 });
    assert.equal(merged.jealous, "حسود");
    assert.equal(merged.emptyNote, "یادداشت تکمیل‌شده در موبایل");

    // تست مستقیم mergeNotesObjects و unionMergeArrays
    const direct = mergeNotesObjects({ a: "1" }, { b: "2" });
    assert.deepEqual(direct, { a: "1", b: "2" });
    assert.equal(unionMergeArrays(["x"], ["x", "y"]).length, 2);
  });
});
