import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { CrosswordPuzzle } from "./grid-math";
import {
  computeActiveWordCells,
  computeBackspaceStep,
  computeCascadeCells,
  computeLockedCells,
  computeNextCursor,
  evaluateWordErrors,
  findNewlySolved,
  pickHintTarget,
  resolveCellSelection,
  resolveCurrentWord,
  toggleDirectionAtCursor,
} from "./crossword-engine";
import { createCrosswordTimerStore } from "./use-crossword-timer";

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

describe("TASK-006: pure crossword-engine domain functions", () => {
  it("resolves current word, active/locked cells, newly solved words, and cascade timings", () => {
    const p = makePuzzle();
    const across = resolveCurrentWord(p, [0, 0], "across");
    const down = resolveCurrentWord(p, [0, 0], "down");
    assert.equal(across?.word, "CAT");
    assert.equal(down?.word, "CAR");
    assert.equal(resolveCurrentWord(p, [0, 2], "down")?.word, "CAT");
    assert.deepEqual(Array.from(computeActiveWordCells(across)), ["0:0", "0:1", "0:2"]);

    const newly = findNewlySolved(p, new Set(), { "0:0": "C", "0:1": "A", "0:2": "T" });
    assert.equal(newly.length, 1);
    assert.equal(newly[0]?.id, 0);
    assert.deepEqual(Array.from(computeCascadeCells(newly).entries()), [["0:0", 0], ["0:1", 55], ["0:2", 110]]);
    assert.deepEqual(Array.from(computeLockedCells(p, new Set([0]))), ["0:0", "0:1", "0:2"]);
  });

  it("computes next cursor, backspace step (respecting locks), errors, hints, and direction toggle", () => {
    const p = makePuzzle();
    const cat = p.placements[0]!;
    assert.deepEqual(computeNextCursor(cat, 0, 0, { "0:0": "C", "0:1": "A" }), [0, 2]);
    assert.deepEqual(computeNextCursor(cat, 0, 2, { "0:0": "C", "0:1": "A", "0:2": "T" }), null);

    const bs1 = computeBackspaceStep(p, [0, 1], cat, { "0:0": "C", "0:1": "X" }, new Set());
    assert.deepEqual(bs1, { nextInputs: { "0:0": "C" }, nextCursor: null });

    const bsLocked = computeBackspaceStep(p, [0, 1], cat, { "0:0": "C" }, new Set(["0:0"]));
    assert.deepEqual(bsLocked, { nextInputs: null, nextCursor: [0, 0] });

    assert.deepEqual(evaluateWordErrors(p, cat, { "0:0": "C", "0:1": "X" }), {
      badCells: ["0:1"],
      chosenPattern: "CX_",
    });

    assert.deepEqual(pickHintTarget(p, [0, 0], cat, { "0:0": "C" }), { cell: [0, 1], key: "0:1", letter: "A" });
    assert.equal(pickHintTarget(p, [0, 0], cat, { "0:0": "C", "0:1": "A", "0:2": "T" }), null);

    assert.equal(toggleDirectionAtCursor(p, [0, 0], "across"), "down");
    assert.equal(toggleDirectionAtCursor(p, [0, 1], "across"), null);
    assert.deepEqual(resolveCellSelection(p, [0, 0], "across", 0, 0), { nextCursor: [0, 0], nextDir: "down" });
    assert.deepEqual(resolveCellSelection(p, [0, 0], "across", 2, 0), { nextCursor: [2, 0], nextDir: "down" });
  });

  it("enforces pure engine constraints (<=150 lines, no React/DOM) and zero dead constants in types.ts", () => {
    const engineSrc = fs.readFileSync(path.resolve("src/components/book/games/crossword/crossword-engine.ts"), "utf8");
    const typesSrc = fs.readFileSync(path.resolve("src/components/book/games/crossword/types.ts"), "utf8");
    const actionsSrc = fs.readFileSync(path.resolve("src/components/book/games/crossword/use-crossword-actions.ts"), "utf8");

    assert.ok(engineSrc.split("\n").length <= 150, "crossword-engine.ts must be <= 150 lines");
    assert.doesNotMatch(engineSrc, /from\s+["']react["']|document\.|window\./);
    assert.doesNotMatch(typesSrc, /MIN_PLACED/);
    assert.match(actionsSrc, /POP_MS/);
    assert.match(actionsSrc, /FINISH_MS/);
    assert.match(actionsSrc, /clearTimeout\(finishTimer\.current\)/);
  });
});

describe("TASK-007: isolated anti-drift timer store (useSyncExternalStore)", () => {
  it("tracks monotonic time without drift and notifies subscribers only on whole-second transitions", () => {
    let now = 10_000;
    const store = createCrosswordTimerStore(() => now, 0);
    let notifications = 0;
    const unsub = store.subscribe(() => { notifications += 1; });

    store.setRunning(true);
    now += 400; store.tick();
    assert.equal(store.getSnapshot(), 0);
    assert.equal(notifications, 0);

    now += 650; store.tick();
    assert.equal(store.getSnapshot(), 1);
    assert.equal(notifications, 1);

    now += 2_000; store.tick();
    assert.equal(store.getSnapshot(), 3);
    assert.equal(notifications, 2);

    unsub();
    store.dispose();
  });

  it("freezes elapsed time on tab hidden (visibilitychange) and pause without jumping upon return", () => {
    let now = 5_000;
    const store = createCrosswordTimerStore(() => now, 0);
    store.setRunning(true);
    now += 3_400; store.tick();
    assert.equal(store.getSnapshot(), 3);

    // Tab goes hidden for 60 seconds -> must NOT jump
    store.setHidden(true);
    now += 60_000; store.tick();
    assert.equal(store.getSnapshot(), 3);

    // Tab becomes visible again -> continues smoothly from 3.4s
    store.setHidden(false);
    now += 600; store.tick();
    assert.equal(store.getSnapshot(), 4);

    // Game paused for 20 seconds -> must NOT jump
    store.setRunning(false);
    now += 20_000; store.tick();
    assert.equal(store.getSnapshot(), 4);

    // Reset to restored draft seconds
    store.reset(17);
    assert.equal(store.getSnapshot(), 17);
    store.dispose();
  });

  it("keeps use-crossword-game free of 1-second secs state/setInterval and isolates subscription to badge", () => {
    const gameSrc = fs.readFileSync(path.resolve("src/components/book/games/crossword/use-crossword-game.ts"), "utf8");
    const badgeSrc = fs.readFileSync(path.resolve("src/components/book/games/crossword/crossword-timer-badge.tsx"), "utf8");
    assert.doesNotMatch(gameSrc, /setSecs\b|setInterval\b/);
    assert.match(gameSrc, /useCrosswordTimer/);
    assert.match(badgeSrc, /useSyncExternalStore/);
  });
});
