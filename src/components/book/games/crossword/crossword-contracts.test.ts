import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { SrsItem } from "@/lib/srs-store";
import {
  buildDraftCells, DRAFT_TTL_MS, DRAFT_VERSION, parseDraft, restoreDraftState, type CrosswordDraft,
} from "./draft";
import {
  computeBackspaceStep, computeLockedCells, computeNextCursor, evaluateWordErrors,
  findNewlySolved, pickHintTarget,
} from "./crossword-engine";
import { applyUndoSnapshot, computeClearWordInputs, pushHistorySnapshot } from "./crossword-history";
import { buildCandidatePool, countWeakCandidates, selectFocusedCandidates } from "./crossword-pool";
import {
  formatCrosswordDailyShareSummary, loadCrosswordDailyRecord, saveCrosswordDailyAttempt,
  type DailyStorageLike,
} from "./daily-record";
import type { CrosswordPuzzle } from "./generator";

const CW_DIR = path.resolve("src/components/book/games/crossword");
const NOW = 1_750_000_000_000;

function makeCrossPuzzle(): CrosswordPuzzle {
  return {
    rows: 3,
    cols: 3,
    grid: [
      [{ letter: "C", num: 1 }, { letter: "A", num: null }, { letter: "T", num: null }],
      [{ letter: "", num: null }, { letter: "R", num: null }, { letter: "", num: null }],
      [{ letter: "", num: null }, { letter: "T", num: null }, { letter: "", num: null }],
    ],
    placements: [
      { id: 0, num: 1, dir: "across", row: 0, col: 0, word: "CAT", raw: "cat", meaning: "گربه" },
      { id: 1, num: 2, dir: "down", row: 0, col: 1, word: "ART", raw: "art", meaning: "هنر" },
    ],
  };
}

function makeSrsItem(box: number, dueOffsetMs: number): SrsItem {
  return {
    ease: 2.5, interval: box <= 1 ? 1 : 7, reps: 2, lapses: box <= 1 ? 1 : 0,
    streak: box <= 1 ? 0 : 2, dueAt: NOW + dueOffsetMs, lastGrade: box <= 1 ? 0 : 2,
    box, seen: 2, wrong: box <= 1 ? 1 : 0,
  };
}

function createMemStorage(): DailyStorageLike {
  const map = new Map<string, string>();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => { map.set(k, v); } };
}

describe("TASK-019: End-to-end Crossword contracts and static architecture audit (MISS-004)", () => {
  it("validates Draft v2 round-trip (comma keys, TTL expiry, per-book isolation, corrupt rejection)", () => {
    const puzzle = makeCrossPuzzle();
    const draft: CrosswordDraft = {
      version: DRAFT_VERSION,
      bookId: "vision-one",
      lesson: -1,
      wordCount: 6,
      cells: buildDraftCells({ "0:0": "C", "0:1": "A" }),
      savedAt: NOW,
      puzzle,
      solved: [],
      hints: 1,
      secs: 18,
      dailySeed: null,
      wrongChecked: 0,
      missedWords: [],
      hintedWords: ["cat"],
    };

    assert.deepEqual(draft.cells, { "0,0": "C", "0,1": "A" });
    const parsed = parseDraft(JSON.stringify(draft), NOW + 1000);
    assert.ok(parsed && parsed.bookId === "vision-one");
    const restored = restoreDraftState(parsed);
    assert.equal(restored.inputs["0:0"], "C");
    assert.equal(restored.inputs["0:1"], "A");
    assert.deepEqual(restored.cursor, [0, 2]);

    assert.equal(parseDraft(JSON.stringify(draft), NOW + DRAFT_TTL_MS + 1), null);
    assert.equal(parseDraft("{corrupt-json", NOW), null);
    const badPuzzle = { ...draft, puzzle: { ...puzzle, placements: [{ ...puzzle.placements[0]!, word: "DOG" }] } };
    assert.equal(parseDraft(JSON.stringify(badPuzzle), NOW), null);
  });

  it("verifies engine: simultaneous 2-word completion, cursor lock-skip, backspace, Undo, check, and hint", () => {
    const puzzle = makeCrossPuzzle();
    const across = puzzle.placements[0]!;
    const almostBoth = { "0:0": "C", "0:2": "T", "1:1": "R", "2:1": "T" };

    // وارد کردن حرف تقاطع A هر دو واژه را هم‌زمان کامل می‌کند
    const solvedBoth = findNewlySolved(puzzle, new Set(), { ...almostBoth, "0:1": "A" });
    assert.deepEqual(solvedBoth.map((p) => p.id).sort(), [0, 1]);

    // بررسی خطا و کشف راهنما
    const err = evaluateWordErrors(puzzle, across, { "0:0": "C", "0:1": "Z", "0:2": "T" });
    assert.deepEqual(err.badCells, ["0:1"]);
    const hint = pickHintTarget(puzzle, [0, 0], across, { "0:0": "C" });
    assert.equal(hint?.key, "0:1");
    assert.equal(hint?.letter, "A");

    // قفل واژهٔ افقی + پرش مکان‌نما + Backspace و Undo با حفظ خانه‌های قفل‌شده
    const locked = computeLockedCells(puzzle, new Set([0]));
    assert.deepEqual(computeNextCursor(across, 0, 0, { "0:0": "C", "0:1": "A" }), [0, 2]);
    const bs = computeBackspaceStep(puzzle, [0, 1], across, { "0:0": "C", "0:1": "A", "0:2": "T" }, locked);
    assert.equal(bs.nextInputs, null);

    const beforeClear = { "0:0": "C", "0:1": "A", "0:2": "T", "1:1": "X" };
    const stack = pushHistorySnapshot([], { inputs: beforeClear, cursor: [1, 1], dir: "down" });
    const cleared = computeClearWordInputs(puzzle.placements[1]!, beforeClear, locked);
    assert.equal(cleared?.nextInputs["0:1"], "A");
    assert.equal(cleared?.nextInputs["1:1"], undefined);
    const undone = applyUndoSnapshot(stack, cleared!.nextInputs, locked);
    assert.equal(undone?.nextInputs["0:1"], "A");
    assert.equal(undone?.nextInputs["1:1"], "X");
  });

  it("aligns SRS weak counting and smartPick with lowercase raw keys and isolates daily records", () => {
    const pool = buildCandidatePool([
      { word: "Nature", meaning: "طبیعت" },
      { word: "Planet", meaning: "سیاره" },
      { word: "Forest", meaning: "جنگل" },
      { word: "Animal", meaning: "حیوان" },
      { word: "Garden", meaning: "باغ" },
      { word: "Bridge", meaning: "پل" },
    ]);
    const srs: Record<string, SrsItem> = {
      Nature: makeSrsItem(1, -1000),
      Planet: makeSrsItem(5, 86_400_000),
    };
    assert.equal(countWeakCandidates(pool, srs, NOW), 1);
    const picked = selectFocusedCandidates(pool, 3, undefined, (items, n) => items.slice(0, n));
    assert.ok(picked.length >= 3 && picked.length < pool.length);

    const store = createMemStorage();
    saveCrosswordDailyAttempt("vision-one", { date: "2026-12-04", stars: 3, secs: 40, hints: 0, words: 6 }, store);
    assert.equal(loadCrosswordDailyRecord("vision-one", "2026-12-04", store)?.secs, 40);
    assert.equal(loadCrosswordDailyRecord("vision-one", "2026-12-05", store), null);
    assert.equal(loadCrosswordDailyRecord("grade-11", "2026-12-04", store), null);
    const summary = formatCrosswordDailyShareSummary({ date: "2026-12-04", stars: 3, secs: 40, hints: 0, words: 6, wrongChecked: 0 });
    assert.match(summary, /۲۰۲۶-۱۲-۰۴/);
    assert.doesNotMatch(summary, /[\p{Extended_Pictographic}\u2600-\u27BF]/u);
  });

  it("enforces static architecture contracts: <170 lines, zero emojis, SpeakButton md, and O4 hygiene", () => {
    const files = fs.readdirSync(CW_DIR).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
    const emojiRe = /[\p{Extended_Pictographic}\u2600-\u27BF]/gu;
    for (const file of files) {
      const src = fs.readFileSync(path.join(CW_DIR, file), "utf8");
      const lines = src.split("\n").length;
      assert.ok(lines < 170, `${file} has ${lines} lines (must be < 170)`);
      assert.equal(src.match(emojiRe), null, `Emoji/dingbat found in ${file}`);
      if (!file.endsWith(".test.ts")) {
        assert.doesNotMatch(src, /designfuchen|Word\s*Atlas/i, `O4 attribution leak in ${file}`);
      }
    }
    for (const file of ["solved-words-card.tsx", "clue-list-card.tsx", "active-clue-bar.tsx"]) {
      const src = fs.readFileSync(path.join(CW_DIR, file), "utf8");
      assert.match(src, /<SpeakButton[\s\S]*?size="md"/);
    }
  });
});
