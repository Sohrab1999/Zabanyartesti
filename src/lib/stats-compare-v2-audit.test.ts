import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = process.cwd();

const STATS_COMPARE_UI_FILES = [
  "src/components/book/stats-view.tsx",
  "src/components/book/stats-charts.tsx",
  "src/components/book/activity-heatmap.tsx",
  "src/components/book/srs-stats-section.tsx",
  "src/components/book/stats/stats-kpi-strip.tsx",
  "src/components/book/stats/stats-insights-row.tsx",
  "src/components/book/stats/accuracy-chart.tsx",
  "src/components/book/stats/category-chart.tsx",
  "src/components/book/stats/achievements-section.tsx",
  "src/components/book/stats/top-misses-section.tsx",
  "src/components/book/stats/attempts-history-section.tsx",
  "src/components/book/stats/achievements-history-section.tsx",
  "src/components/book/stats/leaderboard-section.tsx",
  "src/components/book/compare-view.tsx",
  "src/components/book/compare/compare-book-card.tsx",
  "src/components/book/compare/compare-heatmap-card.tsx",
  "src/components/book/compare/compare-charts.tsx",
  "src/components/book/compare/compare-recharts-inner.tsx",
];

const ALL_FEATURE_FILES = [
  ...STATS_COMPARE_UI_FILES,
  "src/components/book/stats/analytics-shared.ts",
  "src/components/book/stats/srs-stats-logic.ts",
  "src/components/book/stats/stats-studio-helpers.ts",
  "src/components/book/compare/compare-types.ts",
  "src/components/book/compare/use-compare-data.ts",
  "src/components/book/kpi/heatmap-math.ts",
  "src/hooks/use-stats-dashboard.ts",
  "src/lib/local-day-math.ts",
  "src/lib/local-day.ts",
  "src/lib/stats-helpers.ts",
  "src/lib/stats-categories.ts",
  "src/app/api/compare/route.ts",
];

const RAW_EMOJI_RE = /[🥇🥈🥉📗📙📘📕📒📓💬🐣🐥🐦🦅🎯📚🏆👑⭐🌟💯🧠🌱🌿🌳🔥⚡🧩]/;
const SUB_11PX_RE = /text-\[(?:9|9\.5|10|10\.5)px\]|fontSize:\s*(?:9|9\.5|10|10\.5)\b/;

function read(rel: string): string {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

describe("Analytics, Heatmap, Badges & Compare Generation-2 Audit (Phases 1 to 5)", () => {
  it("enforces DS_CLEAN_ZERO across all stats and compare UI & helper files", () => {
    for (const rel of [...STATS_COMPARE_UI_FILES, "src/lib/stats-helpers.ts", "src/components/book/compare/compare-types.ts"]) {
      const src = read(rel);
      assert.ok(!src.includes("Sparkles"), `${rel} must not use Sparkles icon`);
      assert.ok(!src.includes("<Badge") && !src.includes("@/components/ui/badge"), `${rel} must not use Badge`);
      assert.ok(!src.includes("rounded-full"), `${rel} must not use rounded-full`);
      assert.ok(!src.includes("font-black"), `${rel} must not use font-black on Persian typography`);
      assert.ok(!SUB_11PX_RE.test(src), `${rel} must not use sub-11px font sizes`);
      assert.ok(!RAW_EMOJI_RE.test(src), `${rel} must not contain raw UI emojis`);
    }
  });

  it("enforces WCAG 2.1 interactive semantics, single-row mobile tabs, and accurate UX copy", () => {
    const statsView = read("src/components/book/stats-view.tsx");
    const compareView = read("src/components/book/compare-view.tsx");
    const compareCard = read("src/components/book/compare/compare-book-card.tsx");
    const compareHeat = read("src/components/book/compare/compare-heatmap-card.tsx");
    const actHeat = read("src/components/book/activity-heatmap.tsx");
    const achSection = read("src/components/book/stats/achievements-section.tsx");
    const leader = read("src/components/book/stats/leaderboard-section.tsx");

    assert.ok(!compareView.includes('role="button"'), "CompareView must use native buttons, not role=button");
    assert.ok(compareCard.includes("<button") && compareCard.includes('type="button"'), "CompareBookCard must be a native button");
    assert.ok(compareHeat.includes('aria-live="polite"'), "CompareHeatmapCard must expose aria-live detail bar");
    assert.ok(actHeat.includes('aria-live="polite"'), "ActivityHeatmap must preserve aria-live detail bar");
    assert.ok(achSection.includes('role="group"') && achSection.includes("aria-pressed"), "AchievementsSection filter must expose role=group & aria-pressed");
    assert.ok(leader.includes('role="group"') && leader.includes("aria-pressed"), "LeaderboardSection sort must expose role=group & aria-pressed");
    assert.ok(statsView.includes("flex-nowrap") && statsView.includes("overflow-x-auto"), "StatsView tabs must be single-row scrollable on mobile");
    assert.ok(compareView.includes("flex-nowrap") && compareView.includes("overflow-x-auto"), "CompareView tabs must be single-row scrollable on mobile");
    assert.ok(!leader.includes("نام من"), "LeaderboardSection must not contain stale 'نام من' header copy");
    assert.ok(!compareView.includes("در همین دستگاه"), "CompareView must accurately describe server-aggregated scope");
  });

  it("enforces clean architecture: zero games/ coupling, lazy compare charts, shared localDateKey, and <= 200 line ceiling", () => {
    for (const rel of ALL_FEATURE_FILES) {
      const src = read(rel);
      const lines = src.split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (strict ceiling is 200)`);
      assert.ok(!src.includes("games/shared") && !src.includes("games/hub"), `${rel} must not couple to games/ module`);
    }

    const compareCharts = read("src/components/book/compare/compare-charts.tsx");
    assert.ok(compareCharts.includes("lazy(") && !compareCharts.includes('from "recharts"'), "CompareCharts must lazy-load recharts");

    const compareApi = read("src/app/api/compare/route.ts");
    assert.ok(compareApi.includes("@/lib/local-day-math"), "/api/compare must import canonical localDateKey");
    assert.ok(!compareApi.includes("function localDateKey"), "/api/compare must not duplicate localDateKey");
  });
});
