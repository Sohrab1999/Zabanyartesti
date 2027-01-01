import test from "node:test";
import assert from "node:assert/strict";
import { PLAYABLE_GAME_MAP } from "@/lib/games-catalog";
import { ALL_GAMES, GAMES, GAMES_EXTRA } from "./catalog";
import {
  countGamesByCategory,
  getFeaturedHubGames,
  getGameCategoryMeta,
} from "./games-hub-helpers";
import { bestLabelOf, clearBestLabelCache } from "./best-record";
import { clearPlaysSnapshotCache, getPlaysSnapshot } from "./plays-store";
import { PREFETCH_TARGETS } from "./use-games-prefetch";
import { readHubViewState, writeHubViewState } from "./hub-view-state";
import {
  abandonActiveGameSessions,
  clearActiveSessionsForTest,
  createGameSession,
  hasActiveGameSession,
} from "../kit/telemetry";

test("ALL_GAMES derives 15 unique games directly from games-catalog SSOT with clean Persian copy", () => {
  assert.equal(GAMES.length, 5);
  assert.equal(GAMES_EXTRA.length, 10);
  assert.equal(ALL_GAMES.length, 15);
  const keys = new Set(ALL_GAMES.map((g) => g.key));
  assert.equal(keys.size, 15);

  for (const g of ALL_GAMES) {
    const canonical = PLAYABLE_GAME_MAP[g.key];
    assert.ok(canonical, `Missing canonical entry for ${g.key}`);
    assert.equal(g.name, canonical.name);
    assert.equal(g.skill, canonical.skill);
    assert.equal(g.category, canonical.category);
    assert.equal(g.tier, canonical.tier);
    assert.equal(g.durationLabel, canonical.durationLabel);
    assert.equal(getGameCategoryMeta(g.key).skillLabel, canonical.skill);
    assert.equal(/low-poly|\bHUD\b/i.test(g.desc), false, `Technical jargon leaked in ${g.key}`);
  }
});

test("PREFETCH_TARGETS excludes heavyWebGL games (fps-shooter) from automatic idle prefetch", () => {
  assert.equal(PREFETCH_TARGETS.length, 14);
  assert.equal(PREFETCH_TARGETS.includes("../fps"), false);
  assert.equal(PLAYABLE_GAME_MAP["fps-shooter"].heavyWebGL, true);
});

test("bestLabelOf performs a single localStorage scan per bookId and picks highest score or lowest moves", () => {
  const store = new Map<string, string>([
    ["visionone:game-best:vision-one:speed-quiz:all:60", JSON.stringify({ score: 120 })],
    ["visionone:game-best:vision-one:speed-quiz:1:60", JSON.stringify({ score: 240 })],
    ["visionone:game-best:vision-one:memory:all", JSON.stringify({ moves: 18 })],
    ["visionone:game-best:vision-one:memory:1", JSON.stringify({ moves: 12 })],
  ]);

  let keyCalls = 0;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      get length() {
        return store.size;
      },
      key(i: number) {
        keyCalls += 1;
        return Array.from(store.keys())[i] ?? null;
      },
      getItem(k: string) {
        return store.get(k) ?? null;
      },
    },
  });

  clearBestLabelCache();
  assert.equal(bestLabelOf("vision-one", "speed-quiz"), "۲۴۰ امتیاز");
  assert.equal(bestLabelOf("vision-one", "memory"), "۱۲ حرکت");
  assert.equal(bestLabelOf("vision-one", "wordle"), null);
  assert.equal(keyCalls, store.size, "Expected single-pass scan across all games in a book");
});

test("getPlaysSnapshot returns a referentially stable cached snapshot until invalidated", () => {
  const store = new Map<string, string>([
    ["visionone:game-plays:vision-one", JSON.stringify({ memory: 3, wordle: 1 })],
  ]);

  let getItemCalls = 0;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      get length() {
        return store.size;
      },
      key(i: number) {
        return Array.from(store.keys())[i] ?? null;
      },
      getItem(k: string) {
        getItemCalls += 1;
        return store.get(k) ?? null;
      },
    },
  });

  clearPlaysSnapshotCache();
  const snap1 = getPlaysSnapshot("vision-one");
  const snap2 = getPlaysSnapshot("vision-one");
  assert.equal(snap1, snap2);
  assert.equal(snap1.memory, 3);
  assert.equal(getItemCalls, 1);

  clearPlaysSnapshotCache();
  const snap3 = getPlaysSnapshot("vision-one");
  assert.notEqual(snap3, snap1);
  assert.equal(getItemCalls, 2);
});

test("Phase 1: telemetry tracks active game sessions and abandons them cleanly on guarded exit", () => {
  clearActiveSessionsForTest();
  assert.equal(hasActiveGameSession(), false);

  const s1 = createGameSession({ game: "memory", book: "vision-one", level: "all" });
  s1.start();
  assert.equal(hasActiveGameSession(), true);

  const abandonedCount = abandonActiveGameSessions("exit");
  assert.equal(abandonedCount, 1);
  assert.equal(hasActiveGameSession(), false);

  const s2 = createGameSession({ game: "wordle", book: "vision-one", level: "daily" });
  s2.start();
  assert.equal(hasActiveGameSession(), true);
  s2.end("finish");
  assert.equal(hasActiveGameSession(), false);
});

test("Phase 1: hub-view-state persists category, query, and scrollY per book and sanitizes invalid data", () => {
  const mem = new Map<string, string>();
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, v);
      },
    },
  });

  writeHubViewState("vision-one", {
    category: "grammar-audio",
    query: "شنیداری",
    scrollY: 420.6,
  });
  assert.deepEqual(readHubViewState("vision-one"), {
    category: "grammar-audio",
    query: "شنیداری",
    scrollY: 421,
  });

  mem.set(
    "visionone:games-hub-state:broken",
    JSON.stringify({ category: "invalid-cat", query: 123, scrollY: -50 }),
  );
  assert.deepEqual(readHubViewState("broken"), {
    category: "all",
    query: "",
    scrollY: 0,
  });
});

test("Phase 2: countGamesByCategory updates unplayed count dynamically as games are played", () => {
  const zeroCounts = countGamesByCategory({});
  assert.equal(zeroCounts.all, 15);
  assert.equal(zeroCounts.unplayed, 15);

  const partial = countGamesByCategory({ memory: 2, "fps-shooter": 1, cloze: 4 });
  assert.equal(partial.all, 15);
  assert.equal(partial.unplayed, 12);
  assert.equal(getFeaturedHubGames().length, 2);
});
