/**
 * تست‌های واحد فاز ۱ ارتقای نسل دوم «مار و پله واژگانی» (`node:test`).
 * پوشش: یکپارچه‌سازی قانون خانهٔ ۱۰۰ در پیش‌نمایش و AI، ذخیرهٔ `localStorage` با TTL و `seed` ثابت،
 * محافظت SRS در برابر سؤالات گرامر، محاسبهٔ XP و کالیبراسیون per-book ربات.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  AUTOSAVE_SCHEMA_VERSION,
  AUTOSAVE_TTL_MS,
  buildInitialMatchData,
  clearSnakesSession,
  filterSnakesPool,
  getAutosaveKey,
  isValidSnakesSession,
  loadSnakesSession,
  saveSnakesSession,
  type SnakesSavedSession,
} from "./autosave";
import { getBoardById } from "./boards-catalog";
import {
  chooseBotDiceMode,
  computeAdaptiveBotSkill,
  evaluateDiceModeUtility,
  readVsBotStats,
  recordVsBotSessionResult,
  resetVsBotSession,
} from "./bot-ai";
import { computeLandingPreviews } from "./tactical-engine";
import { computeSnakesXpAward, extractVocabSrsKey } from "./turn-actions";
import type { BoardDefinition } from "./types";

function withMockLocalStorage<T>(fn: (store: Map<string, string>) => T): T {
  const store = new Map<string, string>();
  const storage = {
    get length() { return store.size; },
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
  };
  const prevWindow = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = { localStorage: storage, sessionStorage: storage };
  try {
    return fn(store);
  } finally {
    if (prevWindow === undefined) delete (globalThis as Record<string, unknown>).window;
    else (globalThis as Record<string, unknown>).window = prevWindow;
  }
}

describe("Snakes & Ladders Gen-2 Phase 1 — Critical Contracts, SRS Guard, XP & Autosave v2", () => {
  it("1.2: unifies clamp-to-100 rule on tiles 95-99 in both computeLandingPreviews and Utility AI", () => {
    const cleanEndBoard: Pick<BoardDefinition, "snakes" | "ladders" | "specials"> = {
      snakes: { 98: 78 },
      ladders: {},
      specials: {},
    };
    const inv = { shields: 0, loadedDice: 1, stars: 0 };

    // On tile 97, dice 3, 4, 5, 6 ALL clamp to tile 100 and must preview as "goal"!
    const previews = computeLandingPreviews(97, cleanEndBoard, inv, "standard");
    assert.equal(previews.length, 6);
    const winningPreviews = previews.filter((p) => p.dice >= 3);
    assert.equal(winningPreviews.length, 4);
    for (const p of winningPreviews) {
      assert.equal(p.rawTile, 100);
      assert.equal(p.finalTile, 100);
      assert.equal(p.outcome, "goal");
    }

    // Utility AI on tile 96 with snake at 98 MUST prefer high dice (4,5,6 all win!) over low (1=97, 2=snake 98, 3=99)
    const highEval = evaluateDiceModeUtility(96, cleanEndBoard, inv, "high", "adaptive");
    const lowEval = evaluateDiceModeUtility(96, cleanEndBoard, inv, "low", "adaptive");
    assert.ok(highEval.utilityScore01 > lowEval.utilityScore01, "High dice winning 100% must beat low dice hitting snake 98");
    assert.equal(chooseBotDiceMode(96, cleanEndBoard, inv, "adaptive"), "high");
  });

  it("1.1: persists v2 autosave in localStorage with 24h TTL, preserves daily-seeded seed & filters pool consistently", () => {
    withMockLocalStorage((store) => {
      const now = 1_770_000_000_000;
      const init = buildInitialMatchData("bot", 2, ["سارا", ""], "aggressive");
      const saved: SnakesSavedSession = {
        version: AUTOSAVE_SCHEMA_VERSION,
        savedAt: now,
        boardId: "daily-seeded",
        seed: 20261115,
        mode: "bot",
        botPersona: "aggressive",
        count: 2,
        lesson: 2,
        cat: "vocabulary",
        players: init.players,
        positions: [44, 38],
        stats: init.stats,
        jumps: init.jumps,
        inventories: init.inventories,
        cur: 0,
        qNum: 7,
        secs: 92,
        rolls: 5,
      };
      saveSnakesSession("vision-one", saved);
      assert.ok(store.has(getAutosaveKey("vision-one")));

      const loaded = loadSnakesSession("vision-one", now + 3_600_000);
      assert.ok(loaded);
      assert.equal(loaded.seed, 20261115);
      assert.equal(loaded.lesson, 2);
      assert.equal(loaded.cat, "vocabulary");
      assert.deepEqual(getBoardById("daily-seeded", loaded.seed), getBoardById("daily-seeded", 20261115));

      // Expired after 24h TTL
      assert.equal(isValidSnakesSession(saved, now + AUTOSAVE_TTL_MS + 1000), false);
      assert.equal(loadSnakesSession("vision-one", now + AUTOSAVE_TTL_MS + 1000), null);
      assert.equal(store.has(getAutosaveKey("vision-one")), false, "Expired session must be cleaned up");

      clearSnakesSession("vision-one");
    });

    const pool = filterSnakesPool(
      [
        { category: "vocabulary", lesson: 1, scope: "درس ۱", text: "Q1", options: ["protect", "a", "b", "c"], answer: 0, level: "آموزشی" },
        { category: "grammar", lesson: 1, scope: "درس ۱", text: "Q2", options: ["was written", "a", "b", "c"], answer: 0, level: "متوسط" },
      ],
      1,
      "vocabulary",
    );
    assert.equal(pool.length, 1);
    assert.equal(pool[0]?.text, "Q1");
  });

  it("1.4: guards SRS against grammar fragments, computes fair XP awards, and isolates per-book bot stats", () => {
    const known = new Set(["protect", "habitat"]);
    assert.equal(
      extractVocabSrsKey({ category: "grammar", options: ["was written", "is writing", "wrote", "write"], answer: 0 }, known),
      null,
    );
    assert.equal(
      extractVocabSrsKey({ category: "vocabulary", options: ["protect", "destroy", "harm", "lose"], answer: 0 }, known),
      "protect",
    );

    assert.equal(computeSnakesXpAward({ mode: "bot", humanCorrect: 6, winnerStars: 2, humanWon: true }), 49);
    assert.equal(computeSnakesXpAward({ mode: "bot", humanCorrect: 30, winnerStars: 10, humanWon: true }), 60);
    assert.equal(computeSnakesXpAward({ mode: "hotseat", humanCorrect: 20, winnerStars: 5, humanWon: true }), 35);
    assert.equal(computeSnakesXpAward({ mode: "bot", humanCorrect: 0, winnerStars: 0, humanWon: false }), 0);

    withMockLocalStorage(() => {
      resetVsBotSession();
      recordVsBotSessionResult(true, "vision-one");
      recordVsBotSessionResult(true, "vision-one");
      recordVsBotSessionResult(true, "vision-one");
      assert.deepEqual(readVsBotStats("vision-one"), { wins: 3, losses: 0 });
      assert.deepEqual(readVsBotStats("grade-7"), { wins: 0, losses: 0 });
      assert.ok(computeAdaptiveBotSkill("vision-one") > 0.65);
      assert.equal(computeAdaptiveBotSkill("grade-7"), 0.65);
    });
  });

  it("1.3 & 1.5: zero inline <style> in BoardCanvas and all snakes-ladders files obey <= 200 lines", () => {
    const dir = path.join(process.cwd(), "src/components/book/games/snakes-ladders");
    const boardSrc = fs.readFileSync(path.join(dir, "board-canvas.tsx"), "utf8");
    assert.equal(boardSrc.includes("<style>"), false, "BoardCanvas must not contain inline <style>");

    for (const file of fs.readdirSync(dir)) {
      if (!/\.(ts|tsx)$/.test(file)) continue;
      const lines = fs.readFileSync(path.join(dir, file), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${file} has ${lines} lines (exceeds 200)`);
    }
  });
});
