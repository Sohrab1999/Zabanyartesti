import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  countGamesByCategory,
  deriveGamesHubInsights,
  filterHubGames,
  GAME_CATEGORY_TABS,
  getFeaturedHubGames,
  getGameCategoryMeta,
  getNextGameKey,
} from "@/components/book/games/hub/games-hub-helpers";

describe("Educational Games Hub & Smart Arcade Launcher Studio Upgrade (Gen-2 Phases 0 to 2)", () => {
  it("Phase 0-1: getGameCategoryMeta, countGamesByCategory, and deriveGamesHubInsights compute accurate metrics", () => {
    assert.equal(GAME_CATEGORY_TABS.length, 6);
    assert.equal(GAME_CATEGORY_TABS.some((t) => t.label.includes("✨")), false);
    assert.equal(getGameCategoryMeta("listening-hunt").category, "grammar-audio");
    assert.equal(getGameCategoryMeta("fps-shooter").category, "arcade-action");
    assert.equal(getGameCategoryMeta("wordle").category, "vocab-puzzle");
    assert.equal(getGameCategoryMeta("adventure-map").category, "multiplayer-adventure");

    const plays = {
      memory: 3,
      "speed-quiz": 7,
      wordle: 2,
    };
    const insights = deriveGamesHubInsights(plays);
    assert.equal(insights.totalGames, 15);
    assert.equal(insights.exploredCount, 3);
    assert.equal(insights.unplayedCount, 12);
    assert.equal(insights.discoveryPct, 20);
    assert.equal(insights.favoriteGame?.key, "speed-quiz");
    assert.equal(insights.recommendedGame.key, "scramble");

    const counts = countGamesByCategory(plays);
    assert.equal(counts.all, 15);
    assert.equal(counts["vocab-puzzle"], 6);
    assert.equal(counts["arcade-action"], 3);
    assert.equal(counts["grammar-audio"], 3);
    assert.equal(counts["multiplayer-adventure"], 3);
    assert.equal(counts.unplayed, 12);

    const featured = getFeaturedHubGames();
    assert.deepEqual(
      featured.map((g) => g.key),
      ["adventure-map", "fps-shooter"],
    );
  });

  it("Phase 1: filterHubGames and getNextGameKey filter by skill category, unplayed state, and query", () => {
    const plays = { memory: 2, scramble: 1 };
    const unplayed = filterHubGames(plays, "unplayed", "");
    assert.equal(unplayed.length, 13);
    assert.ok(!unplayed.some((g) => g.key === "memory" || g.key === "scramble"));

    const arcadeGames = filterHubGames(plays, "arcade-action", "");
    assert.deepEqual(
      arcadeGames.map((g) => g.key),
      ["speed-quiz", "flappy-quiz", "fps-shooter"],
    );

    const listeningSearch = filterHubGames(plays, "all", "شنیداری");
    assert.equal(listeningSearch.length, 1);
    assert.equal(listeningSearch[0]?.key, "listening-hunt");

    assert.equal(getNextGameKey("memory"), "scramble");
    assert.equal(getNextGameKey("fps-shooter"), "memory");
  });

  it("Phase 2: Visual system enforces Zero-Pill, >=11px typography, Featured Bento, ARIA tabs, and empty-state reset", () => {
    const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const hubCardsSrc = read("src/components/book/games/hub/hub-cards.tsx");
    const gridSrc = read("src/components/book/games/hub/hub-games-grid.tsx");
    const filterSrc = read("src/components/book/games/hub/hub-filter-bar.tsx");
    const gamesHubSrc = read("src/components/book/games/games-hub.tsx");

    assert.ok(hubCardsSrc.includes("deriveGamesHubInsights"));
    assert.ok(hubCardsSrc.includes("پیشرفت کشف آزمایشگاه"));
    assert.equal(gridSrc.includes("جدید ✨"), false);
    assert.ok(gridSrc.includes('role="tabpanel"'));
    assert.ok(gridSrc.includes("نمایش همه بازی‌ها"));
    assert.ok(filterSrc.includes("aria-controls"));
    assert.ok(filterSrc.includes("ArrowLeft"));
    assert.ok(filterSrc.includes("ArrowRight"));
    assert.ok(gamesHubSrc.includes("HubFeaturedRow"));
    assert.ok(gamesHubSrc.includes("HubFilterBar"));
    assert.ok(gamesHubSrc.includes("بازی بعدی:"));

    const typographyTargets = [
      "src/components/book/games/hub/hub-cards.tsx",
      "src/components/book/games/hub/hub-games-grid.tsx",
      "src/components/book/games/hub/hub-featured-row.tsx",
      "src/components/book/games/hub/hub-filter-bar.tsx",
      "src/components/book/games/hub/hub-quick-actions.tsx",
      "src/components/book/games/hub/leaderboard-quick-sheet.tsx",
      "src/components/book/games/games-hub.tsx",
      "src/components/book/games/kit/result-screen.tsx",
      "src/components/book/games/kit/result-actions.tsx",
      "src/components/book/games/kit/result-mistakes-panel.tsx",
      "src/components/book/kpi/kpi-sections.tsx",
      "src/components/book/kpi/kpi-charts.tsx",
      "src/components/book/kpi-dashboard.tsx",
      "src/components/book/games/leaderboard-picker.tsx",
      "src/components/book/games/leaderboard-podium.tsx",
    ];
    for (const rel of typographyTargets) {
      const src = read(rel);
      assert.equal(
        /text-\[(9|10)(\.\d+)?px\]/.test(src),
        false,
        `${rel} still contains sub-11px typography`,
      );
    }
  });

  it("Architecture ceiling: All games hub studio files strictly obey the <= 185 line ceiling", () => {
    const files = [
      "src/lib/games-catalog.ts",
      "src/components/book/games/hub/games-hub-helpers.ts",
      "src/components/book/games/hub/hub-smart-pick.ts",
      "src/components/book/games/hub/use-hub-smart-pick.ts",
      "src/components/book/games/hub/leaderboard-quick-sheet.tsx",
      "src/components/book/games/hub/hub-cards.tsx",
      "src/components/book/games/hub/hub-games-grid.tsx",
      "src/components/book/games/hub/hub-featured-row.tsx",
      "src/components/book/games/hub/hub-filter-bar.tsx",
      "src/components/book/games/hub/hub-quick-actions.tsx",
      "src/components/book/games/hub/plays-store.ts",
      "src/components/book/games/hub/hub-view-state.ts",
      "src/components/book/games/hub/active-game-context.tsx",
      "src/components/book/games/hub/active-game-bar.tsx",
      "src/components/book/games/hub/use-hub-navigation.ts",
      "src/components/book/games/hub/use-duel-dialog-state.ts",
      "src/components/book/games/hub/use-games-prefetch.tsx",
      "src/components/book/games/kit/game-shell.tsx",
      "src/components/book/games/kit/game-shell-header.tsx",
      "src/components/book/games/kit/telemetry.ts",
      "src/components/book/games/kit/result-screen.tsx",
      "src/components/book/games/kit/result-actions.tsx",
      "src/components/book/games/kit/result-mistakes-panel.tsx",
      "src/components/book/games/kit/result-srs-sync.ts",
      "src/components/book/games/games-hub.tsx",
      "src/components/book/games/hub/catalog.ts",
      "src/components/book/games/hub/best-record.ts",
      "src/components/book/game-leaderboard.tsx",
      "src/components/book/games/leaderboard-picker.tsx",
      "src/components/book/kpi/kpi-helpers.ts",
      "src/components/book/kpi/kpi-action-helpers.ts",
      "src/components/book/kpi/kpi-charts.tsx",
      "src/components/book/kpi/kpi-sections.tsx",
      "src/components/book/kpi-dashboard.tsx",
      "src/components/ui/sonner.tsx",
    ];
    for (const rel of files) {
      const lines = fs
        .readFileSync(path.join(process.cwd(), rel), "utf8")
        .replace(/\n$/, "")
        .split("\n").length;
      assert.ok(lines <= 185, `${rel} has ${lines} lines (> 185)`);
    }
  });
});
