/**
 * تست‌های واحد فاز ۲ نقشهٔ راه ارتقای نسل دوم داشبورد سلامت بازی‌ها و رده‌بندی هفتگی:
 * - کش حافظهٔ کلاینتی ۳۰ ثانیه‌ای (`leaderboard-cache.ts`) و جداسازی کش `activeCounts` در سطح کتاب
 * - جست‌وجوی نرمال‌شدهٔ فارسی/عربی (`ي`/`ك`، تطویل و نیم‌فاصله) در `filterLeaderboardGames`
 * - حذف الگوی `setState` هنگام رندر از `game-leaderboard.tsx` و قفل سقف حجم فایل‌های فاز ۲
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  LEADERBOARD_CLIENT_CACHE_TTL_MS,
  buildBoardCacheKey,
  invalidateLeaderboardCache,
  readBoardCache,
  readBookCountsCache,
  shouldRequestActiveCounts,
  writeBoardCache,
  writeBookCountsCache,
} from "@/components/book/games/leaderboard-cache";
import {
  ACTIVE_LEADERBOARD_GAMES,
  type GameBoard,
} from "@/components/book/games/leaderboard-helpers";
import { filterLeaderboardGames } from "@/components/book/games/leaderboard-week";

function makeBoard(xp = 120): GameBoard {
  return {
    weekStart: "2026-11-21T00:00:00.000Z",
    rows: [{ name: "سارا", avatar: null, xp, quizzes: 2, answered: 10, accuracy: 90, bestScore: 450 }],
    me: null,
  };
}

describe("Gen2 Phase 2 — Client Leaderboard Cache & Active Counts Separation", () => {
  it("caches boards for 30s, separates book-level activeCounts, and invalidates cleanly", () => {
    invalidateLeaderboardCache();
    const t0 = 500_000;

    assert.equal(shouldRequestActiveCounts("vision-one", t0), true);
    writeBookCountsCache("vision-one", { memory: 4, wordle: 2 }, t0);
    assert.equal(shouldRequestActiveCounts("vision-one", t0 + 10_000), false);
    assert.equal(shouldRequestActiveCounts("grade-7", t0 + 10_000), true);
    assert.deepEqual(readBookCountsCache("vision-one", t0 + 10_000), { memory: 4, wordle: 2 });

    // پس از انقضای ۳۰ ثانیه دوباره باید واکشی شود
    assert.equal(
      shouldRequestActiveCounts("vision-one", t0 + LEADERBOARD_CLIENT_CACHE_TTL_MS + 1),
      true,
    );

    const k1 = buildBoardCacheKey("vision-one", "memory", " علی ");
    const k2 = buildBoardCacheKey("vision-one", "wordle", "علی");
    writeBoardCache(k1, makeBoard(200), t0);
    writeBoardCache(k2, makeBoard(150), t0);

    assert.equal(readBoardCache(k1, t0 + 5_000)?.rows[0]?.xp, 200);
    assert.equal(readBoardCache(k1, t0 + LEADERBOARD_CLIENT_CACHE_TTL_MS + 1), null);

    // ابطال سطح کتاب فقط کش همان کتاب را پاک می‌کند
    writeBoardCache(buildBoardCacheKey("grade-7", "memory", ""), makeBoard(90), t0);
    invalidateLeaderboardCache("vision-one");
    assert.equal(readBoardCache(k2, t0 + 1_000), null);
    assert.equal(readBookCountsCache("vision-one", t0 + 1_000), null);
    assert.equal(readBoardCache(buildBoardCacheKey("grade-7", "memory", ""), t0 + 1_000)?.rows[0]?.xp, 90);
    invalidateLeaderboardCache();
  });
});

describe("Gen2 Phase 2 — Persian/Arabic Search Normalization & Architecture Guards", () => {
  it("matches games when typing Arabic ي/ك, tatweel, or ZWNJ in LeaderboardPicker", () => {
    const counts = { "word-search": 3, "speed-quiz": 2, memory: 1 };

    // حرف ك عربی در «كلمه» باید «شکار کلمه» را پیدا کند
    const byArabicKaf = filterLeaderboardGames(ACTIVE_LEADERBOARD_GAMES, counts, "all", "كلمه");
    assert.ok(byArabicKaf.some((g) => g.key === "word-search"));

    // حرف ي عربی در «برقي» باید «تست برقی» را پیدا کند
    const byArabicYeh = filterLeaderboardGames(ACTIVE_LEADERBOARD_GAMES, counts, "all", "برقي");
    assert.ok(byArabicYeh.some((g) => g.key === "speed-quiz"));

    // نیم‌فاصله و کشیده در «شنيداري» باید «شکار صدا» (مهارت شنیداری خالص) را پیدا کند
    const bySkillArabic = filterLeaderboardGames(ACTIVE_LEADERBOARD_GAMES, counts, "all", "شنـيداري");
    assert.ok(bySkillArabic.some((g) => g.key === "listening-hunt"));

    // فیلتر فقط دارای رکورد همراه با جست‌وجوی عربی
    const activeArabic = filterLeaderboardGames(ACTIVE_LEADERBOARD_GAMES, counts, "active", "كلمه");
    assert.deepEqual(activeArabic.map((g) => g.key), ["word-search"]);
  });

  it("keeps all Phase 2 files under line limits and removes render-time setState", () => {
    const limits: Array<[string, number]> = [
      ["src/components/book/games/leaderboard-cache.ts", 105],
      ["src/components/book/games/use-game-leaderboard.ts", 150],
      ["src/components/book/games/leaderboard-states.tsx", 95],
      ["src/components/book/games/leaderboard-week.ts", 160],
      ["src/components/book/games/leaderboard-rows.tsx", 165],
      ["src/components/book/game-leaderboard.tsx", 140],
      ["src/lib/kpi/kpi-leaderboard-gen2-phase2.test.ts", 130],
    ];
    for (const [rel, maxLines] of limits) {
      const lines = readFileSync(join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= maxLines, `${rel} has ${lines} lines (limit ${maxLines})`);
    }

    const lbSrc = readFileSync(join(process.cwd(), "src/components/book/game-leaderboard.tsx"), "utf8");
    assert.equal(lbSrc.includes("prevInitial"), false, "Render-time setState pattern must be removed");
    assert.equal(lbSrc.includes("openKpiDashboard"), true, "Cross-link to KPI Dashboard must be wired");
  });
});
