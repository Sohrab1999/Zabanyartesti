import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { isWordleReducedMotion, scheduleRowReveal } from "./reduced-motion";

const WORDLE_DIR = path.resolve(process.cwd(), "src/components/book/games/wordle");

describe("Wordle Phase 5 — Memoization & Reduced Motion (TASK-014 & TASK-015)", () => {
  it("memoizes WordleBoard, WordleTileRow, WordleKeyboard and keeps submitGuess independent of input (TASK-014)", () => {
    const boardSrc = fs.readFileSync(path.join(WORDLE_DIR, "wordle-board.tsx"), "utf8");
    const kbSrc = fs.readFileSync(path.join(WORDLE_DIR, "wordle-keyboard.tsx"), "utf8");
    const actionsSrc = fs.readFileSync(path.join(WORDLE_DIR, "use-wordle-actions.ts"), "utf8");
    const playingSrc = fs.readFileSync(path.join(WORDLE_DIR, "playing-view.tsx"), "utf8");

    assert.match(boardSrc, /export const WordleTileRow = memo\(/);
    assert.match(boardSrc, /export const WordleBoard = memo\(/);
    assert.match(boardSrc, /const rowVerdicts = useMemo\(/);
    assert.match(kbSrc, /export const WordleKeyboard = memo\(/);

    // submitGuess must read inputRef.current and NOT depend on input string
    assert.match(actionsSrc, /inputRef\.current\.toLowerCase\(\)/);
    assert.doesNotMatch(actionsSrc, /const submitGuess = useCallback\([\s\S]*?\binput\b[\s\S]*?\[[^\]]*\binput\b/);
    assert.match(playingSrc, /const handleMuteToggle = useCallback\(/);
  });

  it("detects reduced motion from globalFeedbackBus and prefers-reduced-motion media query (TASK-015)", () => {
    const prevA11y = { ...globalFeedbackBus.getAccessibility() };
    const prevWindow = (globalThis as { window?: unknown }).window;
    try {
      globalFeedbackBus.setAccessibility({ reduceMotion: false });
      assert.equal(isWordleReducedMotion(), false);

      globalFeedbackBus.setAccessibility({ reduceMotion: true });
      assert.equal(isWordleReducedMotion(), true);

      globalFeedbackBus.setAccessibility({ reduceMotion: false });
      (globalThis as { window?: unknown }).window = {
        matchMedia: (q: string) => ({ matches: q === "(prefers-reduced-motion: reduce)" }),
        localStorage: { getItem: () => null },
      };
      assert.equal(isWordleReducedMotion(), true);

      (globalThis as { window?: unknown }).window = {
        matchMedia: () => ({ matches: false }),
        localStorage: { getItem: () => null },
      };
      assert.equal(isWordleReducedMotion(), false);
    } finally {
      globalFeedbackBus.setAccessibility(prevA11y);
      if (prevWindow === undefined) delete (globalThis as { window?: unknown }).window;
      else (globalThis as { window?: unknown }).window = prevWindow;
    }
  });

  it("reveals row and settles outcome immediately with zero timers under reduced motion (TASK-015)", () => {
    const queued: Array<{ fn: () => void; ms: number }> = [];
    const timers = { current: [] as number[] };
    const locked = { current: true };
    const revealCalls: number[] = [];
    const flipCalls: number[] = [];
    let settled = 0;

    scheduleRowReveal({
      wordLen: 5,
      reducedMotion: true,
      staggerMs: 210,
      settleDelayMs: 1450,
      timers,
      locked,
      setRevealRow: (v) => revealCalls.push(v),
      setFlipCols: (v) => flipCalls.push(typeof v === "function" ? v(0) : v),
      onSettled: () => { settled += 1; },
      schedule: (fn, ms) => { queued.push({ fn, ms }); return queued.length; },
    });

    assert.equal(queued.length, 0);
    assert.equal(timers.current.length, 0);
    assert.equal(locked.current, false);
    assert.equal(settled, 1);
    assert.deepEqual(revealCalls, [-1]);
    assert.deepEqual(flipCalls, [0]);
  });

  it("queues staggered 3D flip timers and 1,450ms settle when reduced motion is off (TASK-015)", () => {
    const queued: Array<{ fn: () => void; ms: number }> = [];
    const timers = { current: [] as number[] };
    const locked = { current: true };
    let cols = 0;
    let settled = 0;

    scheduleRowReveal({
      wordLen: 5,
      reducedMotion: false,
      staggerMs: 210,
      settleDelayMs: 1450,
      timers,
      locked,
      setRevealRow: () => {},
      setFlipCols: (v) => { cols = typeof v === "function" ? v(cols) : v; },
      onSettled: () => { settled += 1; },
      schedule: (fn, ms) => { queued.push({ fn, ms }); return queued.length; },
    });

    assert.equal(queued.length, 6);
    assert.deepEqual(queued.map((q) => q.ms), [210, 420, 630, 840, 1050, 1450]);
    assert.equal(settled, 0);
    assert.equal(locked.current, true);

    for (const q of queued) q.fn();
    assert.equal(settled, 1);
    assert.equal(locked.current, false);
  });

  it("renders flat reduced-motion tiles without 3D flip or shake and respects <=165 line ceiling", () => {
    const boardSrc = fs.readFileSync(path.join(WORDLE_DIR, "wordle-board.tsx"), "utf8");
    assert.match(boardSrc, /useWordleReducedMotion/);
    assert.match(boardSrc, /data-reduced-motion="true"/);
    assert.match(boardSrc, /!reducedMotion && isActiveRow && shakeKey > 0 && "match-shake"/);

    for (const file of fs.readdirSync(WORDLE_DIR)) {
      if (!file.endsWith(".ts") && !file.endsWith(".tsx")) continue;
      const lines = fs.readFileSync(path.join(WORDLE_DIR, file), "utf8").replace(/\n$/, "").split("\n").length;
      assert.ok(lines <= 165, `${file} has ${lines} lines (max 165)`);
    }
  });
});
