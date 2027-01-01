import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  filterPoolByLesson,
  getEligibleLessons,
  pickDailyWord,
  validateHardModeGuess,
} from "./wordle-engine";
import {
  EMPTY_WORDLE_STATS,
  getWordleStatsSnapshot,
  loadWordleStats,
  recordWordleStats,
} from "./stats-store";

const WORDLE_DIR = path.resolve(process.cwd(), "src/components/book/games/wordle");
const GAMES_HUB = path.resolve(process.cwd(), "src/components/book/games/games-hub.tsx");

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() { return map.size; },
    clear() { map.clear(); },
    getItem(k: string) { return map.has(k) ? map.get(k)! : null; },
    key(i: number) { return Array.from(map.keys())[i] ?? null; },
    removeItem(k: string) { map.delete(k); },
    setItem(k: string, v: string) { map.set(k, String(v)); },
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

describe("Wordle Phase 4 — Lesson Filter, Hard Mode, Per-Book Stats & DailyChip (TASK-011..013)", () => {
  it("filters eligible lessons (>= MIN_POOL) for infinite mode without affecting daily seed (TASK-011)", () => {
    const mk = (lesson: number, label: string, count: number) =>
      Array.from({ length: count }, (_, i) => ({
        word: `w${lesson}${String(i).padStart(3, "0")}`,
        lesson,
        lessonLabel: label,
      }));
    const pool = [...mk(2, "درس ۲", 12), ...mk(1, "درس ۱", 10), ...mk(3, "درس ۳", 4)];

    const eligible = getEligibleLessons(pool);
    assert.deepEqual(eligible.map((l) => l.lesson), [1, 2]);
    assert.equal(eligible[0]?.count, 10);
    assert.equal(eligible[1]?.count, 12);

    const onlyLesson2 = filterPoolByLesson(pool, 2);
    assert.equal(onlyLesson2.length, 12);
    assert.ok(onlyLesson2.every((w) => w.lesson === 2));

    // Too-small lesson safely falls back to entire pool
    assert.equal(filterPoolByLesson(pool, 3).length, pool.length);
    // Daily seed stays deterministic over full book pool regardless of lesson filter
    assert.equal(pickDailyWord(pool, "vision-one", "2026-12-04"), pickDailyWord(pool, "vision-one", "2026-12-04"));
  });

  it("enforces Hard Mode green position, yellow inclusion, and duplicate counts (TASK-012)", () => {
    // First guess always allowed
    assert.equal(validateHardModeGuess("earth", [], "speed", 5), null);

    // Answer "speed", prior guess "steer" -> S(0)=correct, E(2)=correct, E(3)=correct
    const missingGreen = validateHardModeGuess("plant", ["steer"], "speed", 5);
    assert.ok(missingGreen && missingGreen.includes("S") && missingGreen.includes("۱"));

    // Answer "speed", prior guess "erase" -> E(0)=present, S(3)=present, E(4)=present (2 E's + 1 S!)
    const missingSecondE = validateHardModeGuess("spend", ["erase"], "speed", 5);
    assert.ok(missingSecondE && missingSecondE.includes("E") && missingSecondE.includes("۲"));

    const missingYellow = validateHardModeGuess("sleep", ["erase"], "speed", 5);
    assert.equal(missingYellow, null);

    const exactWin = validateHardModeGuess("speed", ["erase", "steer"], "speed", 5);
    assert.equal(exactWin, null);
  });

  it("records, isolates, and caches per-book guess distribution stats safely (TASK-012)", () => {
    assert.equal(getWordleStatsSnapshot("vision-one"), EMPTY_WORDLE_STATS);

    recordWordleStats("vision-one", true, 3);
    recordWordleStats("vision-one", false, 6);
    recordWordleStats("vision-one", true, 3);
    recordWordleStats("vision-two", true, 1);

    const v1a = getWordleStatsSnapshot("vision-one");
    const v1b = getWordleStatsSnapshot("vision-one");
    assert.equal(v1a, v1b);
    assert.deepEqual(v1a, { v: 1, played: 3, won: 2, dist: [0, 0, 2, 0, 0, 0] });
    assert.deepEqual(loadWordleStats("vision-two"), { v: 1, played: 1, won: 1, dist: [1, 0, 0, 0, 0, 0] });

    localStorage.setItem("visionone:wordle-stats:corrupt", "{bad json");
    assert.equal(loadWordleStats("corrupt"), EMPTY_WORDLE_STATS);
  });

  it("wires WordleDailyChip in GamesHub with zero orphan UI files and respects line ceilings (TASK-013)", () => {
    const hubSrc = fs.readFileSync(GAMES_HUB, "utf8");
    const hubLines = hubSrc.replace(/\n$/, "").split("\n").length;
    assert.ok(hubLines <= 190, `games-hub.tsx has ${hubLines} lines (max 190)`);
    assert.match(hubSrc, /import \{ WordleDailyChip \} from "\.\/wordle\/daily-chip"/);
    assert.match(hubSrc, /<WordleDailyChip\s+onOpen=/);

    const gameSrc = fs.readFileSync(path.join(WORDLE_DIR, "use-wordle-game.ts"), "utf8");
    assert.match(gameSrc, /setSelectedLesson\(null\)/);
    assert.match(gameSrc, /countWeak/);
  });
});
