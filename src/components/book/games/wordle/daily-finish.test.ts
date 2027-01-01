import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { computeElapsedSecs } from "./daily-finish";
import { loadDailyState, writeDailyState } from "./daily-store";

const WORDLE_DIR = path.resolve(process.cwd(), "src/components/book/games/wordle");

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

let origStorage: Storage | undefined;
let origWindow: (Window & typeof globalThis) | undefined;

beforeEach(() => {
  origStorage = globalThis.localStorage;
  origWindow = globalThis.window;
  Object.defineProperty(globalThis, "localStorage", {
    value: createMemoryStorage(),
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, "window", {
    value: { dispatchEvent: () => true },
    configurable: true,
    writable: true,
  });
});

afterEach(() => {
  Object.defineProperty(globalThis, "localStorage", {
    value: origStorage,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, "window", {
    value: origWindow,
    configurable: true,
    writable: true,
  });
});

describe("wordle TASK-002 timing & idempotent daily finish contracts", () => {
  it("persists elapsedSecs, durationSecs, and finalized safely and strips invalid negatives", () => {
    writeDailyState("vision-one", {
      date: "2026-12-04",
      guesses: ["earth", "world"],
      status: "won",
      elapsedSecs: 24,
      durationSecs: 24,
      finalized: true,
    });
    assert.deepEqual(loadDailyState("vision-one"), {
      date: "2026-12-04",
      guesses: ["earth", "world"],
      status: "won",
      elapsedSecs: 24,
      durationSecs: 24,
      finalized: true,
    });

    localStorage.setItem(
      "visionone:wordle-daily:bad-secs",
      JSON.stringify({
        date: "2026-12-04",
        guesses: ["earth"],
        status: "playing",
        elapsedSecs: -10,
        durationSecs: "bad",
      }),
    );
    const sanitized = loadDailyState("bad-secs");
    assert.equal(sanitized?.elapsedSecs, undefined);
    assert.equal(sanitized?.durationSecs, undefined);
  });

  it("computes cumulative elapsed seconds accurately across pauses and resumes", () => {
    assert.equal(computeElapsedSecs(10_000, 5_000, 0, 10, 35_000), 30);
    assert.equal(computeElapsedSecs(10_000, 2_000, 22_000, 5, 99_000), 15);
    assert.equal(computeElapsedSecs(0, 0, 0, 18, 50_000), 18);
  });

  it("BUG-001 & BUG-002 fixed: commits synchronously with finalized guard and starts on SetupPanel", () => {
    const actionsSrc = fs.readFileSync(path.join(WORDLE_DIR, "use-wordle-actions.ts"), "utf8");
    const gameSrc = fs.readFileSync(path.join(WORDLE_DIR, "use-wordle-game.ts"), "utf8");
    const commitIdx = actionsSrc.indexOf("commitWordleResult({ bookId: activeBookId");
    const writeFinalIdx = actionsSrc.indexOf("finalized: true");
    const settleIdx = actionsSrc.indexOf("FLIP_STAGGER_MS * activeLen + FLIP_SETTLE_MS");
    assert.ok(commitIdx > 0 && writeFinalIdx > commitIdx && settleIdx > writeFinalIdx);
    assert.match(actionsSrc, /latest\.finalized/);
    assert.match(gameSrc, /useState\(true\)/);
  });
});
