import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const REWARDS_UI_FILES = [
  "src/components/book/rewards-view.tsx",
  "src/components/book/confetti.tsx",
  "src/components/book/rewards/rewards-summary-card.tsx",
  "src/components/book/rewards/rewards-summary-and-missions.tsx",
  "src/components/book/rewards/use-rewards-actions.ts",
  "src/components/book/rewards/rewards-shop-cards.tsx",
  "src/components/book/rewards/rewards-badges-tab.tsx",
  "src/components/book/rewards/rewards-shop-and-badges.tsx",
  "src/components/book/rewards/rewards-leaderboard-list.tsx",
  "src/components/book/rewards/rewards-leaderboard.tsx",
];

const ALL_REWARDS_STUDIO_FILES = [
  ...REWARDS_UI_FILES,
  "src/components/book/rewards/rewards-studio-helpers.ts",
  "src/components/book/rewards/rewards-v2-helpers.ts",
  "src/lib/xp-store.ts",
  "src/lib/mission-store.ts",
  "src/lib/badge-store.ts",
  "src/lib/gamification.ts",
  "src/lib/accent-store.ts",
];

const RAW_UI_EMOJI_RE = /[🪙🔥❄️⚡🎯🎉🎭📚🌱🥇🥈🥉🔓🔒]/;

function readSrc(rel: string): string {
  return fs.readFileSync(path.join(process.cwd(), rel), "utf8");
}

describe("Rewards, Quests, Shop & Leaderboard Studio v2 — Quality Lock Audit (Phase 5)", () => {
  it("1. DS_CLEAN_ZERO across all rewards UI and confetti files", () => {
    for (const rel of REWARDS_UI_FILES) {
      const src = readSrc(rel);
      assert.equal(/\bSparkles\b/.test(src), false, `${rel} must not use Sparkles`);
      assert.equal(/<Badge[\s>]/.test(src), false, `${rel} must not use <Badge>`);
      assert.equal(/\brounded-full\b/.test(src), false, `${rel} must not use rounded-full`);
      assert.equal(/\bfont-black\b/.test(src), false, `${rel} must not use font-black`);
      assert.equal(/text-\[(9|10)px\]/.test(src), false, `${rel} must not use font size < 11px`);
      assert.equal(RAW_UI_EMOJI_RE.test(src), false, `${rel} must not contain raw UI emojis`);
      assert.equal(src.includes("games/shared"), false, `${rel} must not couple to games/shared`);
    }
  });

  it("2. Local calendar unification (localDayNumber) and dead streak-activity removal", () => {
    for (const store of ["src/lib/xp-store.ts", "src/lib/mission-store.ts", "src/lib/badge-store.ts"]) {
      const src = readSrc(store);
      assert.ok(src.includes("localDayNumber"), `${store} must use localDayNumber`);
      assert.equal(src.includes("86_400_000"), false, `${store} must not use UTC 86_400_000 division`);
      assert.equal(src.includes("86400000"), false, `${store} must not use UTC 86400000 division`);
    }
    const gamification = readSrc("src/lib/gamification.ts");
    assert.equal(gamification.includes("streak-activity"), false, "gamification.ts must not contain dead streak-activity");
    assert.ok(gamification.includes("buildFullBadgeContext"), "gamification.ts must export buildFullBadgeContext");
  });

  it("3. Shop safety (2-click confirm, disabled affordability, live theme preview) and avatar sync", () => {
    const shopCards = readSrc("src/components/book/rewards/rewards-shop-cards.tsx");
    assert.ok(shopCards.includes("تایید خرید"), "rewards-shop-cards.tsx must require 2-click purchase confirmation");
    assert.ok(shopCards.includes("disabled={!afford.canAfford}"), "rewards-shop-cards.tsx must disable buy buttons when unaffordable");

    const shopTab = readSrc("src/components/book/rewards/rewards-shop-and-badges.tsx");
    assert.ok(shopTab.includes("previewAccent"), "rewards-shop-and-badges.tsx must wire live theme previewAccent");

    const badgesTab = readSrc("src/components/book/rewards/rewards-badges-tab.tsx");
    assert.ok(badgesTab.includes("deriveBadgeProgress"), "rewards-badges-tab.tsx must show real badge progress");
    assert.ok(badgesTab.includes('role="group"'), "rewards-badges-tab.tsx must use accessible role=group filter");
    assert.ok(badgesTab.includes("aria-pressed="), "rewards-badges-tab.tsx must use aria-pressed on filter buttons");

    const actions = readSrc("src/components/book/rewards/use-rewards-actions.ts");
    assert.ok(actions.includes("patchProfileRequest"), "use-rewards-actions.ts must sync purchased/equipped avatars via patchProfileRequest");

    const profileApi = readSrc("src/app/api/profile/route.ts");
    assert.ok(profileApi.includes("PREMIUM_AVATARS"), "api/profile must allow PREMIUM_AVATARS emojis");
  });

  it("4. Weekly leaderboard v2 (includeMeta=1, Retry, document.hidden) and reduced-motion confetti", () => {
    const lb = readSrc("src/components/book/rewards/rewards-leaderboard.tsx");
    assert.ok(lb.includes("includeMeta=1"), "rewards-leaderboard.tsx must request includeMeta=1");
    assert.ok(lb.includes("تلاش مجدد"), "rewards-leaderboard.tsx must render Retry button on failure");
    assert.ok(lb.includes("document.hidden"), "rewards-leaderboard.tsx must guard reloads with document.hidden");
    assert.ok(lb.includes("buildGapMotivationBanner"), "rewards-leaderboard.tsx must show gapToNext banner");
    assert.equal(lb.includes(".json()"), false, "rewards-leaderboard.tsx must use safeReadJson, not .json()");

    const confetti = readSrc("src/components/book/confetti.tsx");
    assert.ok(confetti.includes("prefers-reduced-motion"), "confetti.tsx must respect prefers-reduced-motion");
  });

  it("5. All Rewards Studio v2 files obey the strict <= 200 line architectural ceiling", () => {
    for (const rel of ALL_REWARDS_STUDIO_FILES) {
      const lines = readSrc(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeds 200 lines (${lines})`);
    }
  });
});
