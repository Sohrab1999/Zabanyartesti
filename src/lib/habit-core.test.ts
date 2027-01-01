import assert from "node:assert/strict";
import test from "node:test";

import {
  DAY_MS,
  dateFromLocalDay,
  localDateKey,
  localDateKeyFromOffset,
  localDayNumber,
  localDayNumberFromOffset,
  msUntilLocalMidnight,
} from "./local-day-math";
import {
  EMPTY_STREAK,
  applyStreakTouch,
  computeStreakStatus,
} from "./streak-logic";
import {
  EMPTY_GOAL,
  LOG_KEEP,
  SESSION_POINT_WEIGHT,
  computeDailyGoalSnapshot,
  computeDayPoints,
  trimDayLog,
} from "./goal-logic";
import { buildHeatmapGrid, faWeekday } from "../components/book/kpi/heatmap-math";

test("Phase 1.1: Iran 01:30 AM (UTC+03:30) aligns local day number and date key instead of lagging on UTC", () => {
  const IRAN_OFFSET_MIN = 210; // UTC+03:30
  // 2026-11-20 01:30:00+03:30 === 2026-11-19 22:00:00Z
  const iranEarlyMorningUtcMs = Date.UTC(2026, 10, 19, 22, 0, 0);
  const naiveUtcDay = Math.floor(iranEarlyMorningUtcMs / DAY_MS);

  const iranDay = localDayNumberFromOffset(iranEarlyMorningUtcMs, IRAN_OFFSET_MIN);
  const iranKey = localDateKeyFromOffset(iranEarlyMorningUtcMs, IRAN_OFFSET_MIN);

  assert.equal(iranKey, "2026-11-20");
  assert.equal(iranDay, naiveUtcDay + 1);
  assert.equal(iranDay, Math.floor(Date.UTC(2026, 10, 20) / DAY_MS));

  const restored = dateFromLocalDay(iranDay);
  assert.equal(localDateKey(restored), "2026-11-20");
  assert.equal(localDayNumber(restored), iranDay);

  const lateNight = new Date(2026, 10, 20, 23, 59, 0, 0);
  const msLeft = msUntilLocalMidnight(lateNight);
  assert.ok(msLeft >= 59_000 && msLeft <= 61_000, `Unexpected msLeft: ${msLeft}`);
});

test("Phase 1.3: Streak Freeze only preserves streak when freezes >= gap and never cheats multi-day absence", () => {
  const today = 20777;

  // Consecutive day increments streak
  const consecutive = applyStreakTouch(
    { count: 4, best: 4, lastDay: today - 1, freezes: 1 },
    today,
  );
  assert.equal(consecutive.count, 5);
  assert.equal(consecutive.best, 5);
  assert.equal(consecutive.freezes, 1);

  // Same-day touch is idempotent
  const sameDay = applyStreakTouch(consecutive, today);
  assert.equal(sameDay, consecutive);

  // 2-day gap with 2 freezes burns exact gap and keeps streak alive
  const coveredGap = applyStreakTouch(
    { count: 6, best: 6, lastDay: today - 3, freezes: 2 },
    today,
  );
  assert.equal(coveredGap.count, 7);
  assert.equal(coveredGap.freezes, 0);
  assert.equal(coveredGap.lastDay, today);

  // 5-day gap with only 1 freeze MUST reset count to 1 and NOT waste the freeze
  const uncoveredGap = applyStreakTouch(
    { count: 12, best: 12, lastDay: today - 6, freezes: 1 },
    today,
  );
  assert.equal(uncoveredGap.count, 1);
  assert.equal(uncoveredGap.best, 12);
  assert.equal(uncoveredGap.freezes, 1);
  assert.equal(uncoveredGap.lastDay, today);

  // Streak status flags: isDoneToday & isAtRisk
  const atRisk = computeStreakStatus(
    { count: 5, best: 8, lastDay: today - 1, freezes: 0 },
    today,
  );
  assert.equal(atRisk.isDoneToday, false);
  assert.equal(atRisk.isAtRisk, true);
  assert.equal(atRisk.effectiveCount, 5);

  const doneToday = computeStreakStatus(
    { count: 5, best: 8, lastDay: today, freezes: 0 },
    today,
  );
  assert.equal(doneToday.isDoneToday, true);
  assert.equal(doneToday.isAtRisk, false);
  assert.equal(doneToday.effectiveCount, 5);

  const expired = computeStreakStatus(
    { count: 5, best: 8, lastDay: today - 4, freezes: 1 },
    today,
  );
  assert.equal(expired.isDoneToday, false);
  assert.equal(expired.isAtRisk, false);
  assert.equal(expired.effectiveCount, 0);

  const fresh = computeStreakStatus(EMPTY_STREAK, today);
  assert.equal(fresh.isDoneToday, false);
  assert.equal(fresh.isAtRisk, false);
});

test("Phase 1.4: Unified daily goal points count quizzes and SRS immediately and support mid-day goal lowering", () => {
  const today = 20777;

  // 0 words, 1 quiz session (+3) + 5 SRS cards (+5) => 8 points out of 10
  const snap = computeDailyGoalSnapshot(
    {
      goal: 10,
      log: {},
      sessionLog: { [today]: 1 },
      srsLog: { [today]: 5 },
    },
    today,
  );
  assert.equal(snap.todayCount, 0);
  assert.equal(snap.todaySessions, 1);
  assert.equal(snap.todaySrs, 5);
  assert.equal(snap.todayPoints, SESSION_POINT_WEIGHT + 5);
  assert.equal(snap.pct, 80);
  assert.equal(snap.goalMet, false);
  assert.equal(snap.week.length, 7);
  assert.equal(snap.week[6]?.day, today);
  assert.equal(snap.week[6]?.points, 8);
  assert.equal(snap.week[6]?.count, 8);

  // Lowering goal mid-day from 10 to 5 when user already has 8 points marks goalMet = true
  const lowered = computeDailyGoalSnapshot(
    {
      goal: 5,
      log: { [today]: ["apple", "book", "cat", "dog", "ear"] },
      sessionLog: {},
      srsLog: {},
    },
    today,
  );
  assert.equal(lowered.todayPoints, 5);
  assert.equal(lowered.pct, 100);
  assert.equal(lowered.goalMet, true);

  // Crossing threshold via session jump (from 4 to 7 with goal 5) satisfies >= rule
  assert.ok(computeDayPoints(4, 1, 0) >= 5);
  assert.equal(EMPTY_GOAL.goal, 10);
});

test("Phase 1.2: 200-day log retention preserves full 26-week desktop ActivityHeatmap history", () => {
  assert.equal(LOG_KEEP, 200);
  const today = 20777;

  const rawSessions: Record<number, number> = {};
  for (let i = 0; i < 230; i++) {
    rawSessions[today - i] = 1;
  }
  const trimmed = trimDayLog(rawSessions, LOG_KEEP);
  assert.equal(Object.keys(trimmed).length, 200);
  assert.equal(trimmed[today - 170], 1, "Day 170 ago must remain for 26-week heatmap");
  assert.equal(trimmed[today - 220], undefined, "Days older than 200 should be pruned");

  const grid = buildHeatmapGrid(
    { [today - 170]: ["w1", "w2"] },
    { [today - 170]: 1 },
    26,
    today,
    { [today]: 5 },
  );

  assert.equal(grid.cols.length, 26);
  assert.equal(grid.today, today);
  assert.equal(grid.activeDays, 2);
  assert.equal(grid.totalWords, 2);
  assert.equal(grid.totalSessions, 1);
  assert.equal(grid.totalSrs, 5);
  assert.equal(faWeekday(0), 5); // 1970-01-01 Thursday => index 5 (پ)
});
