import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { AchContext, CategoryPoint, RecentAttempt } from "@/lib/stats-helpers";
import {
  STATS_SECTION_TABS,
  deriveStatsInsights,
  extractHistoryCategories,
  filterAchievements,
  filterAttemptsHistory,
} from "../components/book/stats/stats-studio-helpers";

const ROOT = process.cwd();

function readFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function lineCount(relPath: string): number {
  return readFile(relPath).split("\n").length;
}

const SAMPLE_CATEGORIES: CategoryPoint[] = [
  { category: "واژگان", accuracy: 86 },
  { category: "گرامر", accuracy: 54 },
  { category: "درک مطلب", accuracy: 72 },
];

const SAMPLE_ACH_CTX: AchContext = {
  attempts: 4,
  best: 75,
  sumTotal: 60,
  learned: 40,
  streakBest: 2,
  goalHit: false,
  dailyDone: 1,
  combinedRounds: 0,
};

const SAMPLE_RECENT: RecentAttempt[] = [
  {
    id: "a1",
    category: "grammar",
    total: 10,
    correct: 6,
    duration: 45,
    name: "Ali",
    createdAt: "2026-11-18T10:00:00.000Z",
  },
  {
    id: "a2",
    category: "vocabulary",
    total: 10,
    correct: 9,
    duration: 38,
    name: "Ali",
    createdAt: "2026-11-19T10:00:00.000Z",
  },
];

describe("Learning Analytics, Badges & Cross-Grade Compare Studio Upgrade (Phases 1 to 4)", () => {
  it("Phase 1: deriveStatsInsights extracts weakest/strongest category and closest locked achievement", () => {
    assert.equal(STATS_SECTION_TABS.length, 5);
    const insights = deriveStatsInsights(SAMPLE_CATEGORIES, SAMPLE_ACH_CTX);

    assert.equal(insights.weakestCategory?.category, "گرامر");
    assert.equal(insights.weakestCategory?.accuracy, 54);
    assert.equal(insights.strongestCategory?.category, "واژگان");
    assert.equal(insights.strongestCategory?.accuracy, 86);
    assert.ok(insights.nextAchievement !== null, "Must identify closest locked achievement");
    assert.equal(insights.nextAchievement?.id, "acc-80");
    assert.equal(insights.nextAchievement?.pct, 94);
  });

  it("Phase 1: filterAchievements, extractHistoryCategories, and filterAttemptsHistory work accurately", () => {
    const allAch = filterAchievements(SAMPLE_ACH_CTX, "all");
    const unlockedAch = filterAchievements(SAMPLE_ACH_CTX, "unlocked");
    const lockedAch = filterAchievements(SAMPLE_ACH_CTX, "locked");

    assert.equal(allAch.length, unlockedAch.length + lockedAch.length);
    assert.ok(unlockedAch.some((a) => a.id === "first-quiz"));
    assert.ok(lockedAch.some((a) => a.id === "quiz-5"));

    const historyCats = extractHistoryCategories(SAMPLE_RECENT);
    assert.deepEqual(historyCats, ["گرامر", "واژگان"]);
    assert.equal(filterAttemptsHistory(SAMPLE_RECENT, "all").length, 2);
    assert.equal(filterAttemptsHistory(SAMPLE_RECENT, "گرامر").length, 1);
    assert.equal(filterAttemptsHistory(SAMPLE_RECENT, "گرامر")[0]?.id, "a1");
  });

  it("Phase 2 & 3: StatsView, AchievementsSection, AttemptsHistorySection, and CompareView wire upgraded UX", () => {
    const statsView = readFile("src/components/book/stats-view.tsx");
    const achHistory = readFile("src/components/book/stats/achievements-history-section.tsx");
    const compareView = readFile("src/components/book/compare-view.tsx");

    assert.ok(statsView.includes("STATS_SECTION_TABS"), "StatsView must render section tabs");
    assert.ok(statsView.includes("deriveStatsInsights"), "StatsView must render smart insights");
    assert.ok(statsView.includes('onNavigate("compare")'), "StatsView must allow jumping to CompareView");
    assert.ok(achHistory.includes("filterAchievements"), "AchievementsSection must support status filtering");
    assert.ok(achHistory.includes("filterAttemptsHistory"), "AttemptsHistorySection must support category filtering");
    assert.ok(!compareView.includes("void onNavigate;"), "CompareView must not discard onNavigate");
    assert.ok(compareView.includes("setBook(meta.id as BookId)"), "CompareView book cards must switch active book on click");
  });

  it("Phase 4: All stats and compare studio files strictly obey the <= 200 line ceiling", () => {
    const files = [
      "src/components/book/stats/stats-studio-helpers.ts",
      "src/components/book/stats-view.tsx",
      "src/components/book/stats/achievements-history-section.tsx",
      "src/components/book/stats/accuracy-chart.tsx",
      "src/components/book/stats/category-chart.tsx",
      "src/components/book/srs-stats-section.tsx",
      "src/components/book/compare-view.tsx",
      "src/lib/stats-compare-upgrade.test.ts",
    ];
    for (const rel of files) {
      const lines = lineCount(rel);
      assert.ok(lines <= 200, `${rel} has ${lines} lines (strict ceiling is 200)`);
    }
  });
});
