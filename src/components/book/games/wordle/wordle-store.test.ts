import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  getDailyStateSnapshot,
  getWordleMetaSnapshot,
  loadDailyState,
  loadDailyStreak,
  saveDailyStreak,
  writeDailyState,
} from "./daily-store";
import { commitWordleResult } from "./daily-finish";
import { isValidDateKey, judgeVerdicts, resolveActiveStreak, shiftDate } from "./helpers";
import { loadBest, saveBest } from "../shared";
import { GAME_KEY } from "./constants";
import type { BestScore } from "./types";

const WORDLE_DIR = path.resolve(process.cwd(), "src/components/book/games/wordle");

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() { return map.size; },
    clear() { map.clear(); },
    getItem(key: string) { return map.has(key) ? map.get(key)! : null; },
    key(index: number) { return Array.from(map.keys())[index] ?? null; },
    removeItem(key: string) { map.delete(key); },
    setItem(key: string, value: string) { map.set(key, String(value)); },
  };
}

let origStorage: Storage | undefined;
let origWindow: (Window & typeof globalThis) | undefined;

beforeEach(() => {
  origStorage = globalThis.localStorage;
  origWindow = globalThis.window;
  Object.defineProperty(globalThis, "localStorage", { value: createMemoryStorage(), configurable: true, writable: true });
  Object.defineProperty(globalThis, "window", {
    value: { dispatchEvent: () => true, addEventListener: () => {}, removeEventListener: () => {} },
    configurable: true,
    writable: true,
  });
});

afterEach(() => {
  Object.defineProperty(globalThis, "localStorage", { value: origStorage, configurable: true, writable: true });
  Object.defineProperty(globalThis, "window", { value: origWindow, configurable: true, writable: true });
});

describe("wordle daily-store hardened contracts (TASK-003)", () => {
  it("normalizes uppercase guesses, repairs inconsistent status, and isolates books", () => {
    localStorage.setItem(
      "visionone:wordle-daily:vision-one",
      JSON.stringify({ date: "2026-12-04", guesses: ["APPLE", "Earth"], status: "playing" }),
    );
    const loaded = loadDailyState("vision-one");
    assert.deepEqual(loaded, { date: "2026-12-04", guesses: ["apple", "earth"], status: "playing" });
    assert.deepEqual(judgeVerdicts(loaded.guesses[0]!, "apple", 5), [
      "correct", "correct", "correct", "correct", "correct",
    ]);
    assert.equal(loadDailyState("vision-two"), null);

    // Status consistency: won with 0 guesses -> playing; playing with 6 guesses -> lost
    localStorage.setItem(
      "visionone:wordle-daily:empty-won",
      JSON.stringify({ date: "2026-12-04", guesses: [], status: "won" }),
    );
    assert.equal(loadDailyState("empty-won")?.status, "playing");

    localStorage.setItem(
      "visionone:wordle-daily:six-playing",
      JSON.stringify({ date: "2026-12-04", guesses: ["earth", "world", "tiger", "plant", "water", "heart"], status: "playing" }),
    );
    assert.equal(loadDailyState("six-playing")?.status, "lost");
  });

  it("rejects malformed JSON, impossible calendar dates, and negative/fractional/NaN streaks", () => {
    assert.equal(isValidDateKey("2026-02-31"), false);
    assert.equal(isValidDateKey("2026-12-04"), true);

    localStorage.setItem("visionone:wordle-daily:bad-date", JSON.stringify({ date: "2026-02-30", guesses: ["earth"], status: "playing" }));
    assert.equal(loadDailyState("bad-date"), null);

    localStorage.setItem("visionone:wordle-streak:neg", JSON.stringify({ date: "2026-12-04", streak: -5 }));
    assert.equal(loadDailyStreak("neg"), null);

    localStorage.setItem("visionone:wordle-streak:frac", JSON.stringify({ date: "2026-12-04", streak: 2.75 }));
    assert.equal(loadDailyStreak("frac"), null);

    localStorage.setItem("visionone:wordle-streak:bad-date", JSON.stringify({ date: "not-a-date", streak: 3 }));
    assert.equal(loadDailyStreak("bad-date"), null);
  });

  it("expires stale streaks older than yesterday and resets active streak on daily loss while preserving dailyBest", () => {
    const today = "2026-12-04";
    const yesterday = shiftDate(today, -1);

    assert.equal(resolveActiveStreak({ date: "2026-01-01", streak: 9 }, today, null), 0);
    assert.equal(resolveActiveStreak({ date: yesterday, streak: 4 }, today, "playing"), 4);
    assert.equal(resolveActiveStreak({ date: today, streak: 5 }, today, "won"), 5);
    assert.equal(resolveActiveStreak({ date: yesterday, streak: 4 }, today, "lost"), 0);

    saveDailyStreak("vision-one", { date: yesterday, streak: 7 });
    saveBest<BestScore>("vision-one", GAME_KEY, "daily-streak", { score: 7 });
    commitWordleResult({
      bookId: "vision-one",
      win: false,
      rowsUsed: 6,
      gameMode: "daily",
      answerWord: "drink",
      duration: 42,
      today,
    });
    assert.deepEqual(loadDailyStreak("vision-one"), { date: today, streak: 0 });
    assert.equal(resolveActiveStreak(loadDailyStreak("vision-one"), today, "lost"), 0);
    assert.deepEqual(loadBest<BestScore>("vision-one", GAME_KEY, "daily-streak"), { score: 7 });

    const doneSrc = fs.readFileSync(path.join(WORDLE_DIR, "done-view.tsx"), "utf8");
    const playingSrc = fs.readFileSync(path.join(WORDLE_DIR, "playing-view.tsx"), "utf8");
    assert.match(doneSrc, /meta\.activeStreak/);
    assert.match(playingSrc, /meta\.activeStreak/);
  });

  it("returns referentially stable snapshots until underlying storage changes (PERF-002)", () => {
    writeDailyState("vision-one", { date: "2026-12-04", guesses: ["earth"], status: "playing" });
    const d1 = getDailyStateSnapshot("vision-one");
    const d2 = getDailyStateSnapshot("vision-one");
    assert.equal(d1, d2);

    const m1 = getWordleMetaSnapshot("vision-one");
    const m2 = getWordleMetaSnapshot("vision-one");
    assert.equal(m1, m2);

    saveDailyStreak("vision-one", { date: "2026-12-04", streak: 2 });
    const m3 = getWordleMetaSnapshot("vision-one");
    assert.notEqual(m3, m2);
    assert.equal(m3.streak?.streak, 2);
  });
});
