import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { GET as getLeaderboard } from "@/app/api/leaderboard/route";
import {
  canonicalizePlayableGameCategory,
  computeNextRankGap,
} from "@/app/api/leaderboard/leaderboard-meta";
import { ACTIVE_LEADERBOARD_GAMES } from "@/components/book/games/leaderboard-helpers";
import {
  buildGapMotivationBanner,
  filterLeaderboardGames,
  formatPersianWeekRange,
  formatSaturdayResetCountdown,
} from "@/components/book/games/leaderboard-week";

describe("Phase 3 — GameLeaderboard pure math & filters", () => {
  it("computeNextRankGap computes exact XP gap for #1, chasing player, tie-break, and unranked", () => {
    const sorted = [
      { name: "سارا", xp: 240 },
      { name: "علی", xp: 200 },
      { name: "نیما", xp: 200 },
    ];
    assert.deepEqual(computeNextRankGap(sorted, 0, 240), { gapToNext: 0, nextRankName: null });
    assert.deepEqual(computeNextRankGap(sorted, 1, 200), { gapToNext: 40, nextRankName: "سارا" });
    assert.deepEqual(computeNextRankGap(sorted, 2, 200), { gapToNext: 1, nextRankName: "علی" });
    assert.deepEqual(computeNextRankGap(sorted, -1, 150), { gapToNext: 50, nextRankName: "نیما" });
    assert.deepEqual(computeNextRankGap([], -1, 0), { gapToNext: 0, nextRankName: null });
  });

  it("formatPersianWeekRange & formatSaturdayResetCountdown handle Iranian week and boundaries cleanly", () => {
    const sat = new Date("2026-11-14T00:00:00.000Z"); // Saturday
    const range = formatPersianWeekRange(sat.toISOString());
    assert.ok(range.includes("تا"), `Expected Persian range with 'تا', got: ${range}`);
    assert.equal(formatPersianWeekRange("invalid-date"), "هفتهٔ جاری");

    const midWeek = new Date(sat.getTime() + 4 * 86_400_000 + 19 * 3_600_000);
    const cd1 = formatSaturdayResetCountdown(sat.toISOString(), midWeek);
    assert.equal(cd1.days, 2);
    assert.equal(cd1.hours, 5);
    assert.ok(cd1.label.includes("روز") && cd1.label.includes("ساعت") && cd1.label.includes("شنبه"));

    const lastHour = new Date(sat.getTime() + 6 * 86_400_000 + 23 * 3_600_000 + 35 * 60_000);
    const cd2 = formatSaturdayResetCountdown(sat.toISOString(), lastHour);
    assert.equal(cd2.days, 0);
    assert.equal(cd2.hours, 0);
    assert.equal(cd2.label, "کمتر از ۱ ساعت تا ریست شنبه");
  });

  it("filterLeaderboardGames filters by active counts and Persian/key search query", () => {
    const counts = { memory: 3, wordle: 1, "fps-shooter": 0 };
    const activeOnly = filterLeaderboardGames(ACTIVE_LEADERBOARD_GAMES, counts, "active", "");
    assert.deepEqual(activeOnly.map((g) => g.key), ["memory", "wordle"]);

    const searchWordle = filterLeaderboardGames(ACTIVE_LEADERBOARD_GAMES, counts, "all", "وردل");
    assert.deepEqual(searchWordle.map((g) => g.key), ["wordle"]);

    const searchActiveEmpty = filterLeaderboardGames(ACTIVE_LEADERBOARD_GAMES, counts, "active", "شوتر");
    assert.equal(searchActiveEmpty.length, 0);

    assert.equal(canonicalizePlayableGameCategory("match"), "memory");
    assert.equal(canonicalizePlayableGameCategory("MEMORY"), "memory");
    assert.equal(canonicalizePlayableGameCategory("Wordle"), "wordle");
    assert.equal(canonicalizePlayableGameCategory("unknown-phantom"), null);
  });

  it("buildGapMotivationBanner builds clear messages for leader and chasing player", () => {
    const leaderMsg = buildGapMotivationBanner({
      weekStart: "2026-11-14T00:00:00.000Z",
      rows: [{ name: "مبینا", avatar: null, xp: 300, quizzes: 2, answered: 10, accuracy: 90 }],
      me: { xp: 300, rank: 1, gapToNext: 0, nextRankName: null },
    });
    assert.equal(leaderMsg?.tone, "leader");

    const chaseMsg = buildGapMotivationBanner({
      weekStart: "2026-11-14T00:00:00.000Z",
      rows: [
        { name: "مبینا", avatar: null, xp: 300, quizzes: 2, answered: 10, accuracy: 90 },
        { name: "رضا", avatar: null, xp: 245, quizzes: 2, answered: 10, accuracy: 80 },
      ],
      me: { xp: 245, rank: 2, gapToNext: 55, nextRankName: "مبینا" },
    });
    assert.equal(chaseMsg?.tone, "chase");
    assert.ok(chaseMsg?.text.includes("مبینا"));
  });
});

describe("Phase 3 — GET /api/leaderboard?includeMeta=1 integration", () => {
  it("returns activeCounts & me.gapToNext with includeMeta=1 while keeping default contract intact", async () => {
    const tag = `p3_${Date.now()}`;
    const book = "hill-intro";
    const created = await Promise.all([
      db.attempt.create({
        data: { book, category: "memory", lesson: 0, duration: 45, name: `Top_${tag}`, total: 10, correct: 10, detail: JSON.stringify({ score: 950 }) },
      }),
      db.attempt.create({
        data: { book, category: "memory", lesson: 0, duration: 45, name: `Second_${tag}`, total: 10, correct: 7, detail: JSON.stringify({ score: 720 }) },
      }),
      db.attempt.create({
        data: { book, category: "wordle", lesson: 0, duration: 45, name: `Wordler_${tag}`, total: 6, correct: 5, detail: JSON.stringify({ score: 500 }) },
      }),
    ]);

    try {
      const reqMeta = new NextRequest(
        `http://localhost:3000/api/leaderboard?book=${book}&category=memory&includeMeta=1&name=${encodeURIComponent(`Second_${tag}`)}`,
        { headers: { "x-forwarded-for": "10.3.3.1" } },
      );
      const resMeta = await getLeaderboard(reqMeta);
      assert.equal(resMeta.status, 200);
      const bodyMeta = (await resMeta.json()) as {
        rows: Array<{ name: string; xp: number }>;
        me: { xp: number; rank: number; gapToNext?: number; nextRankName?: string | null } | null;
        activeCounts?: Record<string, number>;
      };

      assert.ok(bodyMeta.activeCounts);
      assert.ok((bodyMeta.activeCounts!.memory ?? 0) >= 2);
      assert.ok((bodyMeta.activeCounts!.wordle ?? 0) >= 1);
      assert.ok(bodyMeta.me);
      assert.equal(bodyMeta.me!.gapToNext, 30);
      assert.equal(bodyMeta.me!.nextRankName, `Top_${tag}`);

      const reqPlain = new NextRequest(
        `http://localhost:3000/api/leaderboard?book=${book}&category=memory&name=${encodeURIComponent(`Second_${tag}`)}`,
        { headers: { "x-forwarded-for": "10.3.3.2" } },
      );
      const resPlain = await getLeaderboard(reqPlain);
      const bodyPlain = (await resPlain.json()) as Record<string, unknown>;
      assert.equal("activeCounts" in bodyPlain, false);
    } finally {
      await db.attempt.deleteMany({ where: { id: { in: created.map((c) => c.id) } } });
    }
  });
});
