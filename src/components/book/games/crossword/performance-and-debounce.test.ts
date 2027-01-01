import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createDraftSaveScheduler, DRAFT_DEBOUNCE_MS } from "./draft-debounce";

const CW_DIR = path.join(process.cwd(), "src/components/book/games/crossword");

function createFakeClock() {
  let nextId = 1;
  const timers = new Map<number, { fn: () => void; ms: number }>();
  const setTimer = (fn: () => void, ms: number) => {
    const id = nextId++;
    timers.set(id, { fn, ms });
    return id as unknown as ReturnType<typeof setTimeout>;
  };
  const clearTimer = (id: ReturnType<typeof setTimeout>) => {
    timers.delete(id as unknown as number);
  };
  const runAll = () => {
    const entries = Array.from(timers.entries());
    timers.clear();
    for (const [, entry] of entries) entry.fn();
  };
  return { setTimer, clearTimer, runAll, activeCount: () => timers.size };
}

describe("TASK-017: Board/cell memoization and 300ms debounced draft persistence (PERF-001, PERF-002)", () => {
  it("batches 10 rapid keystroke saves into a single debounced write after 300ms", () => {
    const clock = createFakeClock();
    const saved: string[] = [];
    const scheduler = createDraftSaveScheduler<string>({
      delayMs: DRAFT_DEBOUNCE_MS,
      onSave: (p) => saved.push(p),
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    });

    assert.equal(DRAFT_DEBOUNCE_MS, 300);

    for (let i = 1; i <= 10; i++) {
      scheduler.schedule(`state-${i}`);
    }

    // حین تایپ سریع ۱۰ حرف پیاپی، هیچ نوشتن فوری انجام نشده و فقط یک تایمر فعال است
    assert.equal(saved.length, 0);
    assert.equal(clock.activeCount(), 1);
    assert.equal(scheduler.hasPending(), true);

    clock.runAll();
    assert.deepEqual(saved, ["state-10"]);
    assert.equal(scheduler.hasPending(), false);
    assert.equal(clock.activeCount(), 0);
  });

  it("flushes immediately on abrupt exit (pagehide / visibilitychange / confirm exit) without duplicate writes", () => {
    const clock = createFakeClock();
    const saved: string[] = [];
    const scheduler = createDraftSaveScheduler<string>({
      onSave: (p) => saved.push(p),
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    });

    scheduler.schedule("letter-1");
    scheduler.schedule("letter-2");
    assert.equal(saved.length, 0);

    // خروج ناگهانی پیش از پایان ۳۰۰ms
    const flushed = scheduler.flush("letter-2-fresh-secs");
    assert.equal(flushed, true);
    assert.deepEqual(saved, ["letter-2-fresh-secs"]);
    assert.equal(clock.activeCount(), 0);
    assert.equal(scheduler.hasPending(), false);

    // تایمر لغو شده و پس از گذشت زمان نوشتن تکراری رخ نمی‌دهد
    clock.runAll();
    assert.deepEqual(saved, ["letter-2-fresh-secs"]);
  });

  it("cancels pending writes when puzzle finishes or resets so stale drafts never resurrect", () => {
    const clock = createFakeClock();
    const saved: string[] = [];
    const scheduler = createDraftSaveScheduler<string>({
      onSave: (p) => saved.push(p),
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    });

    scheduler.schedule("mid-round");
    assert.equal(scheduler.hasPending(), true);
    scheduler.cancel();

    assert.equal(scheduler.hasPending(), false);
    assert.equal(clock.activeCount(), 0);
    assert.equal(scheduler.flush(), false);
    clock.runAll();
    assert.equal(saved.length, 0);
  });

  it("memoizes CrosswordBoard, CrosswordCell, PlayingView, acrossClues, and downClues (PERF-001)", () => {
    const boardSrc = fs.readFileSync(path.join(CW_DIR, "crossword-board.tsx"), "utf8");
    const cellSrc = fs.readFileSync(path.join(CW_DIR, "crossword-cell.tsx"), "utf8");
    const playingSrc = fs.readFileSync(path.join(CW_DIR, "playing-view.tsx"), "utf8");

    assert.match(boardSrc, /export const CrosswordBoard = memo\(/);
    assert.match(boardSrc, /<CrosswordCell/);
    assert.match(cellSrc, /export const CrosswordCell = memo\(/);
    assert.match(playingSrc, /export const PlayingView = memo\(/);
    assert.match(playingSrc, /const acrossClues = useMemo\(/);
    assert.match(playingSrc, /const downClues = useMemo\(/);
  });

  it("wires 300ms debounce, flush on pagehide/visibilitychange, and skips savedDraft parsing while playing", () => {
    const syncSrc = fs.readFileSync(path.join(CW_DIR, "use-crossword-draft-sync.ts"), "utf8");
    assert.match(syncSrc, /createDraftSaveScheduler/);
    assert.match(syncSrc, /DRAFT_DEBOUNCE_MS/);
    assert.match(syncSrc, /visibilitychange/);
    assert.match(syncSrc, /pagehide/);
    assert.match(syncSrc, /if \(isPlaying \|\| !rawDraft\) return null/);
  });
});
