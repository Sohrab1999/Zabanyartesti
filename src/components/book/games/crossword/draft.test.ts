import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cellKey, draftCellKey, parseDraftCellKey, type CrosswordPuzzle } from "./grid-math";
import {
  buildDraftCells, clearDraftForBook, DRAFT_KEY, DRAFT_TTL_MS, DRAFT_VERSION,
  draftKeyForBook, parseDraft, readDraftRawForBook, restoreDraftState, saveDraft,
  type CrosswordDraft,
} from "./draft";

function makePuzzle(): CrosswordPuzzle {
  return {
    rows: 3, cols: 3,
    grid: [
      [{ letter: "C", num: 1 }, { letter: "A", num: null }, { letter: "T", num: null }],
      [{ letter: "A", num: null }, { letter: "", num: null }, { letter: "", num: null }],
      [{ letter: "R", num: null }, { letter: "", num: null }, { letter: "", num: null }],
    ],
    placements: [
      { id: 0, num: 1, dir: "across", row: 0, col: 0, word: "CAT", raw: "cat", meaning: "گربه" },
      { id: 1, num: 1, dir: "down", row: 0, col: 0, word: "CAR", raw: "car", meaning: "خودرو" },
    ],
  };
}

function makeDraft(overrides: Partial<CrosswordDraft> = {}): CrosswordDraft {
  return {
    version: DRAFT_VERSION, bookId: "vision-one", lesson: 1, wordCount: 6,
    cells: { "0,0": "C", "0,1": "A" }, savedAt: 1_700_000_000_000, puzzle: makePuzzle(),
    solved: [], hints: 1, secs: 42, dailySeed: "vision-one:crossword:1:6:2026-12-03",
    wrongChecked: 2, missedWords: [{ front: "car", back: "خودرو" }],
    ...overrides,
  };
}

function withMockWindow(fn: (store: Map<string, string>) => void): void {
  const store = new Map<string, string>();
  const prevWindow = (globalThis as Record<string, unknown>).window;
  const mockWin = {
    localStorage: {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
    },
    dispatchEvent: () => true,
  };
  Object.defineProperty(globalThis, "window", { value: mockWin, configurable: true, writable: true });
  try {
    fn(store);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      Object.defineProperty(globalThis, "window", { value: prevWindow, configurable: true, writable: true });
    }
  }
}

describe("crossword draft v2 (TASK-002)", () => {
  it("parseDraftCellKey کلیدهای کامادار را پارس و کلیدهای نامعتبر را رد می‌کند", () => {
    assert.deepEqual(parseDraftCellKey(draftCellKey(0, 3)), [0, 3]);
    assert.deepEqual(parseDraftCellKey("12,10"), [12, 10]);
    assert.equal(parseDraftCellKey("0:3"), null);
    assert.equal(parseDraftCellKey("-1,2"), null);
    assert.equal(parseDraftCellKey("1,2,3"), null);
    assert.equal(parseDraftCellKey("a,b"), null);
  });

  it("BUG-001: ذخیره، پارس و بازیابی حروف در خانه‌های اصلی بدون خطای جداکننده", () => {
    const now = 1_700_000_010_000;
    const cells = buildDraftCells({ [cellKey(0, 0)]: "C", [cellKey(0, 1)]: "A", [cellKey(2, 0)]: "R" });
    assert.deepEqual(cells, { "0,0": "C", "0,1": "A", "2,0": "R" });

    const draft = makeDraft({ cells, solved: [0], savedAt: now - 1000 });
    const parsed = parseDraft(JSON.stringify(draft), now);
    assert.ok(parsed, "Draft معتبر با cells غیرخالی باید پارس شود");
    assert.equal(parsed.dailySeed, draft.dailySeed);
    assert.equal(parsed.wrongChecked, 2);
    assert.deepEqual(parsed.missedWords, [{ front: "car", back: "خودرو" }]);

    const restored = restoreDraftState(parsed);
    assert.equal(restored.inputs[cellKey(0, 0)], "C");
    assert.equal(restored.inputs[cellKey(0, 1)], "A");
    assert.equal(restored.inputs[cellKey(0, 2)], "T"); // تکمیل خودکار واژهٔ حل‌شده
    assert.equal(restored.inputs[cellKey(2, 0)], "R");
    assert.deepEqual(restored.cursor, [1, 0]);
    assert.equal(restored.dir, "down");
  });

  it("BUG-007: جداسازی per-book — ذخیره یا پاک‌کردن کتاب A، Draft کتاب B را پاک نمی‌کند", () => {
    withMockWindow((store) => {
      const now = 1_700_000_010_000;
      const d1 = makeDraft({ bookId: "vision-one", savedAt: now });
      const d2 = makeDraft({ bookId: "vision-two", lesson: 2, savedAt: now });
      saveDraft(d1);
      saveDraft(d2);

      assert.ok(store.has(draftKeyForBook("vision-one")));
      assert.ok(store.has(draftKeyForBook("vision-two")));

      clearDraftForBook("vision-one");
      assert.equal(readDraftRawForBook("vision-one"), null);
      const parsed2 = parseDraft(readDraftRawForBook("vision-two"), now + 1000);
      assert.ok(parsed2);
      assert.equal(parsed2.bookId, "vision-two");
      assert.equal(parsed2.lesson, 2);
    });
  });

  it("BUG-007 & SEC-003: مهاجرت امن از کلید قدیمی بدون حذف Draft کتاب دیگر", () => {
    withMockWindow((store) => {
      const now = 1_700_000_010_000;
      const legacy = { ...makeDraft({ bookId: "vision-one", savedAt: now }), version: undefined };
      store.set(DRAFT_KEY, JSON.stringify(legacy));

      assert.equal(readDraftRawForBook("vision-two"), null);
      const fromLegacy = parseDraft(readDraftRawForBook("vision-one"), now + 500);
      assert.ok(fromLegacy);
      assert.equal(fromLegacy.bookId, "vision-one");

      clearDraftForBook("vision-two");
      assert.ok(store.has(DRAFT_KEY), "پاک‌کردن کتاب دیگر نباید کلید قدیمی کتاب اول را حذف کند");

      saveDraft(makeDraft({ bookId: "vision-one", savedAt: now + 1000 }));
      assert.equal(store.has(DRAFT_KEY), false, "پس از ذخیرهٔ نسخهٔ ۲، کلید قدیمی همین کتاب پاک می‌شود");
    });
  });

  it("SEC-001: رد Draft منقضی (>۷۲ ساعت) و ساختار دستکاری‌شده", () => {
    const now = 1_700_000_000_000;
    const validRaw = JSON.stringify(makeDraft({ savedAt: now - DRAFT_TTL_MS + 60_000 }));
    assert.ok(parseDraft(validRaw, now), "Draft زیر ۷۲ ساعت معتبر است");

    const expiredRaw = JSON.stringify(makeDraft({ savedAt: now - DRAFT_TTL_MS - 1 }));
    assert.equal(parseDraft(expiredRaw, now), null, "Draft منقضی باید null برگرداند");

    const futureRaw = JSON.stringify(makeDraft({ savedAt: now + 10 * 60_000 }));
    assert.equal(parseDraft(futureRaw, now), null, "savedAt آیندهٔ غیرعادی باید رد شود");

    const badVersion = JSON.stringify({ ...makeDraft({ savedAt: now }), version: 99 });
    assert.equal(parseDraft(badVersion, now), null);

    const badPlId = makeDraft({ savedAt: now });
    badPlId.puzzle.placements[0]!.id = 5;
    assert.equal(parseDraft(JSON.stringify(badPlId), now), null);

    const emptyRawWord = makeDraft({ savedAt: now });
    emptyRawWord.puzzle.placements[0]!.raw = "   ";
    assert.equal(parseDraft(JSON.stringify(emptyRawWord), now), null);

    const onBlackCell = makeDraft({ savedAt: now, cells: { "1,1": "X" } });
    assert.equal(parseDraft(JSON.stringify(onBlackCell), now), null);

    const badMissed = JSON.stringify({ ...makeDraft({ savedAt: now }), missedWords: [{ front: "", back: "x" }] });
    assert.equal(parseDraft(badMissed, now), null);

    const badSeed = JSON.stringify({ ...makeDraft({ savedAt: now }), dailySeed: 123 });
    assert.equal(parseDraft(badSeed, now), null);
  });
});
