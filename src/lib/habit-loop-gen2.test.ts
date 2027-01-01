import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { applyStreakTouch, computeStreakStatus, type StreakData } from "./streak-logic";
import { TEXT_POINT_WEIGHT, computeDailyGoalSnapshot, computeDayPoints } from "./goal-logic";
import { jalaliWeekIndexOf, weekIndexOf } from "./weekly-store";
import { snoozeNextAction, resetSnoozedActions } from "./next-action-snooze";
import { buildHeatmapGrid, buildJalaliMonthHeaders } from "../components/book/kpi/heatmap-math";
import { actionCopy } from "../components/book/next-action/next-action-copy";

test("1. Streak status distinguishes active, at-risk, freeze-saved, and broken (no ghost streak)", () => {
  const today = 20783;
  const brokenRaw: StreakData = { count: 7, best: 7, lastDay: today - 4, freezes: 1 };
  const broken = computeStreakStatus(brokenRaw, today);
  assert.equal(broken.effectiveCount, 0);
  assert.equal(broken.isAtRisk, false);
  assert.equal(broken.wasBroken, true);
  assert.equal(broken.brokenPreviousCount, 7);
  assert.equal(broken.savedByFreezeToday, false);

  const atRisk: StreakData = { count: 5, best: 5, lastDay: today - 2, freezes: 2 };
  const before = computeStreakStatus(atRisk, today);
  assert.equal(before.effectiveCount, 5);
  assert.equal(before.isAtRisk, true);
  assert.equal(before.wasBroken, false);

  const rescued = applyStreakTouch(atRisk, today);
  assert.equal(rescued.count, 6);
  assert.equal(rescued.freezes, 1);
  assert.equal(rescued.lastFreezeSavedDay, today);
  assert.equal(rescued.lastFreezeConsumed, 1);

  const after = computeStreakStatus(rescued, today);
  assert.equal(after.effectiveCount, 6);
  assert.equal(after.savedByFreezeToday, true);
  assert.equal(after.wasBroken, false);
});

test("2. Unified scoring (TEXT_POINT_WEIGHT=2) matches 100% between goal-logic and heatmap-math", () => {
  assert.equal(TEXT_POINT_WEIGHT, 2);
  const today = 20783;
  const expected = computeDayPoints(2, 1, 3, 1); // 2 + 3 + 3 + 2 = 10
  assert.equal(expected, 10);

  const snap = computeDailyGoalSnapshot(
    { goal: 10, log: { [today]: ["a", "b"] }, sessionLog: { [today]: 1 }, srsLog: { [today]: 3 }, textLog: { [today]: 1 } },
    today,
  );
  assert.equal(snap.todayTexts, 1);
  assert.equal(snap.todayPoints, expected);
  assert.equal(snap.goalMet, true);

  const grid = buildHeatmapGrid({ [today]: ["a", "b"] }, { [today]: 1 }, 12, today, { [today]: 3 }, { [today]: 1 });
  const todayCell = grid.cols.flat().find((c) => c.day === today);
  assert.ok(todayCell);
  assert.equal(todayCell.texts, 1);
  assert.equal(todayCell.score, snap.todayPoints);
  assert.equal(grid.totalTexts, 1);
  assert.equal(grid.totalSrs, 3);

  const textOnly = buildHeatmapGrid({}, {}, 12, today, {}, { [today]: 1 });
  assert.equal(textOnly.activeDays, 1);
  assert.equal(textOnly.cols.flat().find((c) => c.day === today)?.score, 2);
});

test("3. Jalali solar week index and heatmap month headers always retain current month (e.g. Azar)", () => {
  const nov26 = new Date(2026, 10, 26); // 5 Azar 1405
  assert.equal(jalaliWeekIndexOf(nov26), 36);
  assert.equal(weekIndexOf(nov26), 36);
  assert.equal(jalaliWeekIndexOf(new Date(2026, 2, 21)), 1); // 1 Farvardin 1405

  const dayNov26 = Math.floor(Date.UTC(2026, 10, 26) / 86400000);
  for (const weeks of [12, 26]) {
    const grid = buildHeatmapGrid({}, {}, weeks, dayNov26);
    const headers = buildJalaliMonthHeaders(grid.cols, grid.today);
    const visible = headers.filter((h): h is string => Boolean(h));
    assert.ok(visible.includes("آذر"), `Expected 'آذر' in ${weeks}-week headers, got: ${visible.join(", ")}`);
    assert.equal(visible[visible.length - 1], "آذر", `Last visible month in ${weeks}-week grid must be 'آذر'`);
  }
});

test("4. snoozeNextAction cycles across full queue length (> 3) and next-action-copy has specific shortLabel", () => {
  const store = new Map<string, string>();
  const mockWindow = {
    sessionStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
  };
  const prevWin = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = mockWindow;
  try {
    resetSnoozedActions("test-book");
    snoozeNextAction("srs-due", "test-book", 5);
    snoozeNextAction("daily-goal", "test-book", 5);
    snoozeNextAction("mistakes", "test-book", 5);
    snoozeNextAction("mission", "test-book", 5);
    assert.deepEqual(JSON.parse(Array.from(store.values())[0]!), ["srs-due", "daily-goal", "mistakes", "mission"]);
    snoozeNextAction("daily-challenge", "test-book", 5);
    assert.equal(store.size, 0);
  } finally {
    (globalThis as { window?: unknown }).window = prevWin;
  }

  const mCopy = actionCopy({ id: "mission", target: "rewards", title: "پنج واژهٔ جدید یاد بگیر", claimable: false });
  assert.equal(mCopy.shortLabel, "پنج واژهٔ جدید یاد بگیر");
  assert.ok(!actionCopy({ id: "welcome", target: "quiz" }).title.includes("👋"));
});

test("5. Phase 1-3 DS_CLEAN_ZERO, ActivityHeatmap, HabitProgressBanner, and <=200 line ceilings", () => {
  const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

  for (const rel of [
    "src/components/book/home-view.tsx",
    "src/components/book/home/command-hub/streak-status-strip.tsx",
    "src/components/book/next-action/use-next-action-queue.ts",
    "src/components/book/habit-progress-banner.tsx",
    "src/hooks/use-stats-dashboard.ts",
    "src/components/book/profile/profile-trigger.tsx",
  ]) {
    const src = read(rel);
    assert.ok(!src.includes("streak.count"), `${rel} must use streak.effectiveCount`);
    assert.ok(src.includes("streak.effectiveCount"), `${rel} must reference streak.effectiveCount`);
  }

  const copySrc = read("src/components/book/next-action/next-action-copy.tsx");
  assert.ok(!copySrc.includes("Sparkles") && !copySrc.includes("👋"));

  const heatSrc = read("src/components/book/activity-heatmap.tsx");
  assert.ok(heatSrc.includes("مرور SRS"), "ActivityHeatmap must display SRS review summary tile");
  assert.ok(heatSrc.includes("فعالیت ثبت‌شده در همین کتاب"), "ActivityHeatmap must show book scope note");
  assert.ok(heatSrc.includes("grid-cols-2"), "ActivityHeatmap must use balanced 2x2 summary grid");
  assert.ok(heatSrc.includes("h-4 w-4"), "ActivityHeatmap mobile cells must be h-4 w-4 (16px)");
  assert.ok(!heatSrc.includes("font-black"), "ActivityHeatmap must not use font-black");

  const bannerSrc = read("src/components/book/habit-progress-banner.tsx");
  assert.ok(bannerSrc.includes("min-h-10"), "HabitProgressBanner CTA must be >= 40px");
  assert.ok(bannerSrc.includes("earnedPoints"), "HabitProgressBanner must accept earnedPoints");
  assert.ok(bannerSrc.includes("savedByFreezeToday"), "HabitProgressBanner must show freeze-saved notice");
  assert.ok(bannerSrc.includes('a.id !== "welcome"'), "HabitProgressBanner must never show welcome post-session");
  assert.ok(!bannerSrc.includes("font-black"), "HabitProgressBanner must not use font-black");

  const ceilings: [string, number][] = [
    ["src/lib/streak-logic.ts", 130],
    ["src/lib/streak-store.ts", 80],
    ["src/lib/goal-logic.ts", 140],
    ["src/lib/goal-store.ts", 155],
    ["src/components/book/kpi/heatmap-math.ts", 150],
    ["src/components/book/activity-heatmap.tsx", 165],
    ["src/components/book/habit-progress-banner.tsx", 110],
    ["src/lib/weekly-store.ts", 110],
    ["src/lib/next-action-snooze.ts", 95],
    ["src/components/book/next-action/next-action-copy.tsx", 185],
    ["src/components/book/home/daily-mission-logic.ts", 125],
    ["src/components/book/texts/lesson-footer-nav.tsx", 150],
    ["src/lib/habit-loop-gen2.test.ts", 180],
  ];
  for (const [rel, max] of ceilings) {
    const lines = read(rel).split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines, exceeding ceiling ${max}`);
  }
});
