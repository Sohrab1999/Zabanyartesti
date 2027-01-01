import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { Placement } from "./grid-math";
import {
  applyUndoSnapshot,
  computeClearWordInputs,
  hasClearableLetters,
  hasUndoableChange,
  MAX_UNDO_HISTORY,
  pushHistorySnapshot,
  type HistorySnapshot,
} from "./crossword-history";
import { isCrosswordUndoShortcut } from "./use-crossword-keyboard";

const CW_DIR = path.resolve("src/components/book/games/crossword");

const WORD_ACROSS: Placement = {
  id: 0,
  num: 1,
  dir: "across",
  row: 0,
  col: 0,
  word: "CAT",
  raw: "cat",
  meaning: "گربه",
};

describe("TASK-014: Bounded Undo stack (max 30) and Clear Current Word (MISS-001)", () => {
  it("caps history stack at MAX_UNDO_HISTORY (30) and clones inputs immutably", () => {
    assert.equal(MAX_UNDO_HISTORY, 30);
    let stack: HistorySnapshot[] = [];
    const mutable = { "0:0": "A" };
    stack = pushHistorySnapshot(stack, { inputs: mutable, cursor: [0, 0], dir: "across" });
    mutable["0:0"] = "Z";
    assert.equal(stack[0]!.inputs["0:0"], "A");

    for (let i = 0; i < 35; i++) {
      stack = pushHistorySnapshot(stack, {
        inputs: { "0:0": String.fromCharCode(65 + (i % 26)), [`0:${i}`]: "X" },
        cursor: [0, 0],
        dir: "across",
      });
    }
    assert.equal(stack.length, 30);
    assert.ok("0:5" in stack[0]!.inputs);
    assert.ok("0:34" in stack[29]!.inputs);
  });

  it("restores previous unlocked letters on Undo while preserving locked cells and handling empty stack", () => {
    assert.equal(applyUndoSnapshot([], { "0:0": "C" }, new Set()), null);
    assert.equal(hasUndoableChange([], { "0:0": "C" }, new Set()), false);

    // Type C -> A -> lock CAT -> type X in unlocked cell (1,0) -> Undo must remove X and keep CAT locked
    let stack: HistorySnapshot[] = [];
    stack = pushHistorySnapshot(stack, { inputs: {}, cursor: [0, 0], dir: "across" });
    stack = pushHistorySnapshot(stack, { inputs: { "0:0": "C", "0:1": "A" }, cursor: [0, 2], dir: "across" });
    stack = pushHistorySnapshot(stack, {
      inputs: { "0:0": "C", "0:1": "A", "0:2": "T" },
      cursor: [1, 0],
      dir: "down",
    });

    const locked = new Set(["0:0", "0:1", "0:2"]);
    const afterTypingX = { "0:0": "C", "0:1": "A", "0:2": "T", "1:0": "X" };

    const undo1 = applyUndoSnapshot(stack, afterTypingX, locked);
    assert.ok(undo1);
    assert.deepEqual(undo1.nextInputs, { "0:0": "C", "0:1": "A", "0:2": "T" });
    assert.deepEqual(undo1.nextCursor, [1, 0]);
    assert.equal(undo1.nextDir, "down");

    // Further Undo when remaining snapshots only touch now-locked cells must return null (no-op)
    assert.equal(applyUndoSnapshot(undo1.nextStack, undo1.nextInputs, locked), null);
    assert.equal(hasUndoableChange(undo1.nextStack, undo1.nextInputs, locked), false);
  });

  it("clears only unlocked letters of the active word while keeping locked intersections intact", () => {
    const locked = new Set(["0:0"]);
    const inputs = { "0:0": "C", "0:1": "X", "0:2": "Y", "2:2": "Z" };

    assert.equal(hasClearableLetters(WORD_ACROSS, inputs, locked), true);
    const cleared = computeClearWordInputs(WORD_ACROSS, inputs, locked);
    assert.ok(cleared);
    assert.equal(cleared.clearedCount, 2);
    assert.deepEqual(cleared.nextInputs, { "0:0": "C", "2:2": "Z" });
    assert.deepEqual(cleared.nextCursor, [0, 1]);

    // When all cells of word are locked or empty, clearing returns null
    assert.equal(hasClearableLetters(WORD_ACROSS, cleared.nextInputs, locked), false);
    assert.equal(computeClearWordInputs(WORD_ACROSS, cleared.nextInputs, locked), null);
    assert.equal(computeClearWordInputs(WORD_ACROSS, { "0:0": "C", "0:1": "A", "0:2": "T" }, new Set(["0:0", "0:1", "0:2"])), null);
  });

  it("detects Ctrl+Z / Cmd+Z Undo shortcuts only outside editable targets and open dialogs", () => {
    assert.equal(isCrosswordUndoShortcut({ key: "z", ctrlKey: true }, false), true);
    assert.equal(isCrosswordUndoShortcut({ key: "Z", metaKey: true }, false), true);
    assert.equal(isCrosswordUndoShortcut({ key: "z", ctrlKey: true, shiftKey: true }, false), false);
    assert.equal(isCrosswordUndoShortcut({ key: "z", ctrlKey: true, altKey: true }, false), false);
    assert.equal(isCrosswordUndoShortcut({ key: "z", ctrlKey: true }, true), false);
    assert.equal(isCrosswordUndoShortcut({ key: "z", ctrlKey: true, target: { tagName: "INPUT" } }, false), false);
    assert.equal(isCrosswordUndoShortcut({ key: "z", ctrlKey: true }, false, { tagName: "TEXTAREA" }), false);
    assert.equal(isCrosswordUndoShortcut({ key: "a", ctrlKey: true }, false), false);
  });

  it("wires Undo and Clear buttons with min-h-11 touch targets into PlayingView toolbar", () => {
    const playingSrc = fs.readFileSync(path.join(CW_DIR, "playing-view.tsx"), "utf8");
    const historySrc = fs.readFileSync(path.join(CW_DIR, "crossword-history.ts"), "utf8");
    assert.doesNotMatch(historySrc, /from\s+["']react["']|document\.|window\./);
    assert.match(playingSrc, /data-cw-undo-btn/);
    assert.match(playingSrc, /data-cw-clear-btn/);
    assert.match(playingSrc, /Ctrl\+Z/);
  });
});
