import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { CrosswordPuzzle } from "./grid-math";
import {
  buildCrosswordAttemptPayload,
  collectHintedWordsForCell,
  isNewBestRecord,
  type CrosswordAttemptDetailItem,
} from "./attempt-summary";

function makePuzzle(): CrosswordPuzzle {
  return {
    rows: 3,
    cols: 3,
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

describe("crossword attempt summary & BUG-002 lifecycle contract (TASK-003)", () => {
  it("SEC-002: ثبت duration واقعی و ok=true برای همهٔ واژگان در دور بدون خطا و راهنما", () => {
    const payload = buildCrosswordAttemptPayload({
      puzzle: makePuzzle(),
      lesson: -1,
      level: "normal",
      durationSecs: 27,
      missedWords: [],
      hintedWords: [],
    });
    assert.equal(payload.lesson, 0);
    assert.equal(payload.total, 2);
    assert.equal(payload.correct, 2);
    assert.equal(payload.duration, 27);
    const detail = payload.detail as CrosswordAttemptDetailItem[];
    assert.equal(detail.length, 2);
    assert.ok(detail.every((d) => d.ok && !d.missed && !d.hinted));
  });

  it("SEC-002: علامت‌گذاری دقیق ok=false برای واژگان خطاشده یا راهنماگرفته و محاسبهٔ correct واقعی", () => {
    const payload = buildCrosswordAttemptPayload({
      puzzle: makePuzzle(),
      lesson: 2,
      level: "hard",
      durationSecs: 45,
      missedWords: [{ front: "CAT", back: "گربه" }],
      hintedWords: ["car"],
    });
    assert.equal(payload.lesson, 2);
    assert.equal(payload.total, 2);
    assert.equal(payload.correct, 0);
    assert.equal(payload.duration, 45);
    const detail = payload.detail as CrosswordAttemptDetailItem[];
    assert.deepEqual(detail[0], { word: "cat", ok: false, level: "hard", hinted: false, missed: true });
    assert.deepEqual(detail[1], { word: "car", ok: false, level: "hard", hinted: true, missed: false });
  });

  it("collectHintedWordsForCell در خانهٔ تقاطع هر دو واژهٔ حل‌نشده را برمی‌گرداند و واژهٔ حل‌شده را رد می‌کند", () => {
    const puzzle = makePuzzle();
    assert.deepEqual(collectHintedWordsForCell(puzzle, new Set(), 0, 0), ["cat", "car"]);
    assert.deepEqual(collectHintedWordsForCell(puzzle, new Set([0]), 0, 0), ["car"]);
    assert.deepEqual(collectHintedWordsForCell(puzzle, new Set(), 0, 2), ["cat"]);
  });

  it("isNewBestRecord فقط رکورد بدون راهنما و با زمان سریع‌تر را می‌پذیرد", () => {
    assert.equal(isNewBestRecord(null, 15, 0), true);
    assert.equal(isNewBestRecord({ time: 20 }, 15, 0), true);
    assert.equal(isNewBestRecord({ time: 15 }, 15, 0), false);
    assert.equal(isNewBestRecord({ time: 20 }, 10, 1), false);
    assert.equal(isNewBestRecord(null, 0, 0), false);
  });

  it("BUG-002 قرارداد استاتیک: نبود وابستگی act در useEffect و استفاده از SHAKE_MS برای wrongClearTimer", () => {
    const gameSrc = fs.readFileSync(
      path.resolve(process.cwd(), "src/components/book/games/crossword/use-crossword-game.ts"),
      "utf8",
    );
    const actionsSrc = fs.readFileSync(
      path.resolve(process.cwd(), "src/components/book/games/crossword/use-crossword-actions.ts"),
      "utf8",
    );
    assert.equal(/\[\s*bid\s*,\s*act\s*\]/.test(gameSrc), false, "افکت تغییر کتاب نباید به act وابسته باشد");
    assert.equal(/,\s*\[\s*act\s*\]\s*\)/.test(gameSrc), false, "افکت unmount نباید به act وابسته باشد");
    assert.match(gameSrc, /\[bid,\s*clearActionTimers\]/);
    assert.match(gameSrc, /\[clearActionTimers(?:,\s*flushDraftRef)?\]/);
    assert.match(actionsSrc, /setTimeout\(\(\)\s*=>\s*setWrongCells\(new Set\(\)\),\s*SHAKE_MS\)/);
  });
});
