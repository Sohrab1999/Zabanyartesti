import test from "node:test";
import assert from "node:assert/strict";
import {
  ACHIEVEMENTS,
  computeByCategory,
  fmtDuration,
  getLeaderMetric,
  sortLeaders,
  type ChartPoint,
  type LeaderRow,
} from "./stats-helpers";

test("fmtDuration formats seconds into Persian duration string", () => {
  assert.equal(fmtDuration(0), "—");
  assert.equal(fmtDuration(45), "۴۵ ثانیه");
  assert.equal(fmtDuration(125), "۲:۰۵");
});

test("computeByCategory groups chart points and translates category labels", () => {
  const points: ChartPoint[] = [
    { id: "1", accuracy: 80, category: "grammar", createdAt: "2026-01-01", idx: 1 },
    { id: "2", accuracy: 100, category: "grammar", createdAt: "2026-01-02", idx: 2 },
    { id: "3", accuracy: 75, category: "vocabulary", createdAt: "2026-01-03", idx: 3 },
  ];
  const res = computeByCategory(points);
  assert.deepEqual(res, [
    { category: "گرامر", accuracy: 90 },
    { category: "واژگان", accuracy: 75 },
  ]);
});

test("sortLeaders and getLeaderMetric sort and format leaderboard rows accurately", () => {
  const rows: LeaderRow[] = [
    { name: "سارا", quizzes: 8, answered: 80, accuracy: 88, best: 90, lastPlayed: "" },
    { name: "آرش", quizzes: 3, answered: 30, accuracy: 82, best: 100, lastPlayed: "" },
  ];
  assert.equal(sortLeaders(rows, "best")[0]?.name, "آرش");
  assert.equal(sortLeaders(rows, "avg")[0]?.name, "سارا");
  assert.equal(sortLeaders(rows, "quizzes")[0]?.name, "سارا");
  assert.equal(getLeaderMetric(rows[0]!, "avg").label, "میانگین دقت");
});

test("ACHIEVEMENTS evaluates unlock conditions accurately", () => {
  const ctx = {
    attempts: 6,
    best: 85,
    sumTotal: 60,
    learned: 55,
    streakBest: 4,
    goalHit: true,
    dailyDone: 1,
    combinedRounds: 1,
  };
  const unlockedIds = ACHIEVEMENTS.filter((a) => a.check(ctx)).map((a) => a.id);
  assert.ok(unlockedIds.includes("first-quiz"));
  assert.ok(unlockedIds.includes("quiz-5"));
  assert.ok(unlockedIds.includes("acc-80"));
  assert.ok(unlockedIds.includes("w-50"));
  assert.ok(!unlockedIds.includes("quiz-10"));
});
