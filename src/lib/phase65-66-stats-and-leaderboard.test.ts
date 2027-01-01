import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { db } from "./db";
import { ATTEMPT_CATEGORIES } from "../app/api/import/import-parsers";
import { VALID_CHALLENGE_CATEGORIES } from "../app/api/class/_lib/challenge-service";
import { GET as getLeaderboard } from "../app/api/leaderboard/route";
import { CATEGORY_FA, computeByCategory, formatCategoryFa } from "./stats-helpers";

test("Phase 65.1: CATEGORY_FA covers all 37 ATTEMPT_CATEGORIES and computeByCategory merges synonymous categories", () => {
  assert.equal(ATTEMPT_CATEGORIES.length, 37);
  for (const cat of [...ATTEMPT_CATEGORIES, ...VALID_CHALLENGE_CATEGORIES]) {
    assert.ok(
      typeof CATEGORY_FA[cat] === "string" && CATEGORY_FA[cat].length > 0,
      `Expected CATEGORY_FA to define Persian label for '${cat}'`,
    );
  }
  assert.equal(formatCategoryFa("vocab"), "واژگان");
  assert.equal(formatCategoryFa("vocabulary"), "واژگان");
  assert.equal(formatCategoryFa("falling"), "سقوط واژه‌ها");
  assert.equal(formatCategoryFa("srs"), "جعبه لایتنر");
  assert.equal(formatCategoryFa("reading"), "درک مطلب");
  assert.equal(formatCategoryFa("speaking"), "مکالمه و تلفظ");
  assert.equal(formatCategoryFa("writing"), "نگارش");
  assert.equal(formatCategoryFa("live-quiz"), "آزمون زنده");

  const mergedBars = computeByCategory([
    { id: "1", accuracy: 80, category: "vocab", createdAt: "2026-01-01", idx: 1 },
    { id: "2", accuracy: 100, category: "vocabulary", createdAt: "2026-01-02", idx: 2 },
    { id: "3", accuracy: 70, category: "all", createdAt: "2026-01-03", idx: 3 },
    { id: "4", accuracy: 90, category: "mixed", createdAt: "2026-01-04", idx: 4 },
    { id: "5", accuracy: 60, category: "live", createdAt: "2026-01-05", idx: 5 },
    { id: "6", accuracy: 80, category: "live-quiz", createdAt: "2026-01-06", idx: 6 },
  ]);
  assert.equal(mergedBars.length, 3);
  assert.deepEqual(mergedBars, [
    { category: "واژگان", accuracy: 90 },
    { category: "ترکیبی", accuracy: 80 },
    { category: "آزمون زنده", accuracy: 70 },
  ]);
});

test("Phase 65.2: GET /api/attempts uses last150.slice(0, 60) window for bestPercent", () => {
  const attemptsSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/attempts/route.ts"),
    "utf8",
  );
  assert.ok(attemptsSrc.includes("last150.slice(0, 60)"));
});

test("Phase 66.1 & 66.2: GET /api/leaderboard returns exact rank (>10 in gameMode) before slicing", async () => {
  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const createdIds: string[] = [];
  try {
    // Create 12 distinct players in hill-adv for game category 'wordle'
    for (let i = 1; i <= 12; i++) {
      const row = await db.attempt.create({
        data: {
          book: "hill-adv",
          category: "wordle",
          lesson: 1,
          total: 20,
          correct: 20 - i, // player 1 has 19 correct, ..., player 12 has 8 correct
          duration: 30,
          name: `Player_${suffix}_${i}`,
        },
      });
      createdIds.push(row.id);
    }

    const targetName = `  player_${suffix}_12 `;
    const res = await getLeaderboard(
      new NextRequest(
        `http://localhost:3000/api/leaderboard?book=hill-adv&category=wordle&name=${encodeURIComponent(targetName)}`,
        { headers: { "x-forwarded-for": `10.66.1.${Math.floor(Math.random() * 200)}` } },
      ),
    );
    assert.equal(res.status, 200);
    const json = (await res.json()) as {
      rows: Array<{ name: string; xp: number }>;
      me: { xp: number; rank: number } | null;
    };
    // gameMode slices rows to Top 10
    assert.equal(json.rows.length, 10);
    // Player 12 is outside Top 10, but must still receive their true rank (>= 12), NOT 0!
    assert.ok(json.me !== null, "Expected me to be populated for player ranked outside Top 10");
    assert.equal(json.me?.xp, 8 * 10 + 25);
    assert.ok((json.me?.rank ?? 0) >= 12, `Expected rank >= 12, got ${json.me?.rank}`);
  } finally {
    if (createdIds.length > 0) {
      await db.attempt.deleteMany({ where: { id: { in: createdIds } } });
    }
  }
});
