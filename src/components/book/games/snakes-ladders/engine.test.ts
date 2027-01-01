/**
 * تست‌های واحد فاز ۱، ۲ و ۳ بازی «مار و پله واژگانی» (`node:test`).
 * پوشش ۴ بورد دست‌ساز، ۵۰ بورد Seeded، هندسهٔ SVG، موتور تاکتیکی، ربات Utility AI و اعتبارسنجی ذخیرهٔ خودکار.
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AUTOSAVE_SCHEMA_VERSION,
  buildInitialMatchData,
  isValidSnakesSession,
} from "./autosave";
import {
  buildBoardGeometry,
  CELL_POS,
  cellCenter,
  validateBoardGraph,
} from "./board-geometry";
import {
  AUTHORED_BOARDS,
  CLASSIC_BOARD,
  generateSeededBoard,
  getBoardById,
  mulberry32,
  TACTICAL_BOARD,
  todayBoardSeed,
} from "./boards-catalog";
import {
  chooseBotDiceMode,
  computeAdaptiveBotSkill,
  evaluateDiceModeUtility,
  getBotSkillForPersona,
  recordVsBotSessionResult,
  resetVsBotSession,
} from "./bot-ai";
import {
  computeLandingPreviews,
  createInitialInventory,
  resolveLanding,
  rollDiceForMode,
} from "./tactical-engine";
import type { BoardDefinition } from "./types";

describe("Snakes & Ladders Phase 1 — Multi-Board Catalog & Seeded Generator", () => {
  it("validates all 4 hand-authored boards with zero overlaps and reachable goal 100", () => {
    assert.equal(AUTHORED_BOARDS.length, 4);
    for (const board of AUTHORED_BOARDS) {
      const res = validateBoardGraph(board);
      assert.equal(res.valid, true, `Board "${board.id}" failed: ${res.errors.join("; ")}`);
      assert.equal(res.reachable100, true);
      assert.ok(Object.keys(board.snakes).length >= 5);
      assert.ok(Object.keys(board.ladders).length >= 6);
      assert.ok(Object.keys(board.specials).length >= 5);
    }
  });

  it("produces deterministic sequences from mulberry32 and generateSeededBoard", () => {
    const rngA = mulberry32(20261104), rngB = mulberry32(20261104);
    for (let i = 0; i < 20; i++) assert.equal(rngA(), rngB());
    const boardA = generateSeededBoard(20261104);
    const boardB = generateSeededBoard(20261104);
    const boardC = generateSeededBoard(20261105);
    assert.deepEqual(boardA, boardB);
    assert.notDeepEqual(boardA.ladders, boardC.ladders);
  });

  it("validates 50 procedural seeded boards for disjoint endpoints and reachability", () => {
    for (let s = 1; s <= 50; s++) {
      const res = validateBoardGraph(generateSeededBoard(20260000 + s * 37));
      assert.equal(res.valid, true);
      assert.equal(res.reachable100, true);
    }
    const daily = getBoardById("daily-seeded", todayBoardSeed(new Date("2026-11-04T00:00:00Z")));
    assert.equal(daily.seed, 20261104);
    assert.equal(validateBoardGraph(daily).valid, true);
  });

  it("computes accurate Boustrophedon CELL_POS, SVG geometries, and catches graph errors", () => {
    assert.equal(CELL_POS.length, 100);
    assert.deepEqual(CELL_POS[0], { col: 10, row: 10 });
    assert.deepEqual(CELL_POS[9], { col: 1, row: 10 });
    assert.deepEqual(CELL_POS[10], { col: 1, row: 9 });
    assert.deepEqual(CELL_POS[99], { col: 10, row: 1 });
    assert.deepEqual(cellCenter(1), { x: 50, y: 950 });
    assert.deepEqual(cellCenter(100), { x: 50, y: 50 });
    const geom = buildBoardGeometry(CLASSIC_BOARD);
    assert.equal(geom.snakes.length, Object.keys(CLASSIC_BOARD.snakes).length);
    assert.equal(geom.ladders.length, Object.keys(CLASSIC_BOARD.ladders).length);
    const broken: BoardDefinition = {
      id: "classic", title: "خراب", subtitle: "", badge: "",
      snakes: { 50: 20, 100: 10 }, ladders: { 12: 50 }, specials: { 20: "shield" },
    };
    assert.equal(validateBoardGraph(broken).valid, false);
  });
});

describe("Snakes & Ladders Phase 2 & 3 — Tactical Engine, Bot Utility AI & Autosave", () => {
  it("resolves special tiles (shield, loaded-dice, star) and blocks snake bites with shield", () => {
    const inv0 = createInitialInventory();
    const onShield = resolveLanding(11, CLASSIC_BOARD, inv0);
    assert.equal(onShield.specialTriggered, "shield");
    assert.equal(onShield.nextInventory.shields, 1);

    const onLoaded = resolveLanding(36, CLASSIC_BOARD, onShield.nextInventory);
    assert.equal(onLoaded.specialTriggered, "loaded-dice");
    assert.equal(onLoaded.nextInventory.loadedDice, 1);

    const onStar = resolveLanding(69, CLASSIC_BOARD, onLoaded.nextInventory);
    assert.equal(onStar.specialTriggered, "star");
    assert.equal(onStar.nextInventory.stars, 1);

    const blocked = resolveLanding(16, CLASSIC_BOARD, onShield.nextInventory);
    assert.equal(blocked.shieldBlockedSnake, true);
    assert.equal(blocked.finalTile, 16);
    assert.equal(blocked.nextInventory.shields, 0);

    const bitten = resolveLanding(16, CLASSIC_BOARD, blocked.nextInventory);
    assert.equal(bitten.shieldBlockedSnake, false);
    assert.equal(bitten.finalTile, 6);
  });

  it("supports two-stage Boost -> Ladder cascade and dice mode constraints", () => {
    const customBoard: Pick<BoardDefinition, "snakes" | "ladders" | "specials"> = {
      snakes: { 45: 15 }, ladders: { 25: 62 }, specials: { 22: "boost", 62: "star" },
    };
    const cascade = resolveLanding(22, customBoard, createInitialInventory());
    assert.equal(cascade.boostedTile, 25);
    assert.equal(cascade.ladderTo, 62);
    assert.equal(cascade.finalTile, 62);
    assert.equal(cascade.nextInventory.stars, 1);

    const rng = mulberry32(42);
    for (let i = 0; i < 20; i++) {
      assert.ok(rollDiceForMode("low", rng) <= 3);
      assert.ok(rollDiceForMode("high", rng) >= 4);
    }
    const previews = computeLandingPreviews(20, customBoard, createInitialInventory(), "low");
    assert.equal(previews[1]?.finalTile, 62);
    assert.equal(previews[1]?.outcome, "ladder");
  });

  it("evaluates Utility AI dice modes across personas and validates Autosave snapshots", () => {
    const dangerHighBoard: Pick<BoardDefinition, "snakes" | "ladders" | "specials"> = {
      snakes: { 54: 12, 55: 18, 56: 20 }, ladders: { 51: 85, 52: 78 }, specials: {},
    };
    const withLoadedDice = { shields: 0, loadedDice: 1, stars: 0 };
    const lowU = evaluateDiceModeUtility(50, dangerHighBoard, withLoadedDice, "low", "adaptive");
    const highU = evaluateDiceModeUtility(50, dangerHighBoard, withLoadedDice, "high", "adaptive");
    assert.ok(lowU.expectedScore > highU.expectedScore);
    assert.equal(chooseBotDiceMode(50, dangerHighBoard, withLoadedDice, "adaptive"), "low");
    assert.equal(chooseBotDiceMode(50, TACTICAL_BOARD, createInitialInventory(), "adaptive"), "standard");

    resetVsBotSession();
    recordVsBotSessionResult(true); recordVsBotSessionResult(true); recordVsBotSessionResult(true);
    assert.ok(computeAdaptiveBotSkill("test-book") > 0.65);
    assert.equal(getBotSkillForPersona("steady", "test-book"), 0.55);

    const init = buildInitialMatchData("bot", 2, ["سعید", ""], "aggressive");
    assert.equal(init.players.length, 2);
    assert.equal(init.players[1]?.persona, "aggressive");
    assert.equal(
      isValidSnakesSession({
        version: AUTOSAVE_SCHEMA_VERSION, savedAt: Date.now(), boardId: "classic", mode: "bot", botPersona: "adaptive",
        count: 2, lesson: -1, cat: "all", players: init.players, positions: [12, 34],
        stats: init.stats, jumps: init.jumps, inventories: init.inventories, cur: 0, qNum: 3, secs: 25, rolls: 2,
      }),
      true,
    );
    assert.equal(isValidSnakesSession({ version: 2, savedAt: Date.now(), players: [], positions: [100] }), false);
  });
});
