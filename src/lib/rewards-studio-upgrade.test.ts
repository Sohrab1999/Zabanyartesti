import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  deriveLevelTitle,
  deriveRewardsBadgesSummary,
  deriveShopAffordability,
  filterRewardBadges,
  resolveMissionAction,
} from "@/components/book/rewards/rewards-studio-helpers";
import type { BadgeDef } from "@/lib/badge-store";

const SAMPLE_BADGES: BadgeDef[] = [
  { id: "b1", title: "نشان ۱", desc: "توضیح ۱", emoji: "🏅", coins: 10, check: () => true },
  { id: "b2", title: "نشان ۲", desc: "توضیح ۲", emoji: "🎖️", coins: 20, check: () => true },
  { id: "b3", title: "نشان ۳", desc: "توضیح ۳", emoji: "🏆", coins: 30, check: () => true },
];

describe("Gamification Rewards, Missions, Shop & Leaderboard Studio Upgrade (Phases 1 to 4)", () => {
  it("Phase 1: resolveMissionAction maps all daily quest types to direct target views", () => {
    assert.deepEqual(resolveMissionAction("srs-review-10"), {
      view: "review",
      label: "شروع مرور SRS",
    });
    assert.deepEqual(resolveMissionAction("quiz-1"), {
      view: "quiz",
      label: "شروع آزمون",
    });
    assert.deepEqual(resolveMissionAction("practice-20"), {
      view: "vocab",
      label: "تمرین واژگان",
    });
    assert.deepEqual(resolveMissionAction("game-2"), {
      view: "games",
      label: "ورود به آزمایشگاه بازی‌ها",
    });
  });

  it("Phase 1: deriveLevelTitle, deriveRewardsBadgesSummary, filterRewardBadges, and deriveShopAffordability work accurately", () => {
    assert.equal(deriveLevelTitle(1), "آغازگر مسیر");
    assert.equal(deriveLevelTitle(7), "زبان‌آموز پیشرو");
    assert.equal(deriveLevelTitle(16), "استاد افسانه‌ای زبان");

    const unlockedMap = { b1: 1700000000000, b3: 1700000005000 };
    const summary = deriveRewardsBadgesSummary(unlockedMap, SAMPLE_BADGES);
    assert.equal(summary.totalCount, 3);
    assert.equal(summary.unlockedCount, 2);
    assert.equal(summary.lockedCount, 1);
    assert.equal(summary.earnedCoins, 40);
    assert.equal(summary.totalPossibleCoins, 60);

    assert.equal(filterRewardBadges(unlockedMap, "unlocked", SAMPLE_BADGES).length, 2);
    assert.equal(filterRewardBadges(unlockedMap, "locked", SAMPLE_BADGES).length, 1);
    assert.equal(filterRewardBadges(unlockedMap, "all", SAMPLE_BADGES).length, 3);

    assert.deepEqual(deriveShopAffordability(50, 30), { canAfford: true, missingCoins: 0 });
    assert.deepEqual(deriveShopAffordability(18, 30), { canAfford: false, missingCoins: 12 });
  });

  it("Phase 2 & 3: Rewards components wire direct mission actions, badge filters, shop coin balance, and leaderboard CTAs", () => {
    const missionsSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/rewards/rewards-summary-and-missions.tsx"),
      "utf8",
    );
    assert.ok(missionsSrc.includes("resolveMissionAction"));
    assert.ok(missionsSrc.includes("requestView(actionTarget.view)"));
    assert.ok(missionsSrc.includes("claimAllReady"));

    const shopSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/rewards/rewards-shop-and-badges.tsx"),
      "utf8",
    );
    assert.ok(shopSrc.includes("deriveRewardsBadgesSummary"));
    assert.ok(shopSrc.includes("filterRewardBadges"));
    assert.ok(shopSrc.includes("deriveShopAffordability"));
    assert.ok(shopSrc.includes("موجودی فعلی کیف پول تو"));

    const viewSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/rewards-view.tsx"),
      "utf8",
    );
    assert.ok(viewSrc.includes("deriveLevelTitle"));
    assert.ok(viewSrc.includes("coins={xp.coins}"));
    assert.ok(!viewSrc.includes(">فاز ۶<"));

    const lbSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/rewards/rewards-leaderboard.tsx"),
      "utf8",
    );
    assert.ok(lbSrc.includes('requestView("shelf")'));
    assert.ok(lbSrc.includes('requestView("quiz")'));
  });

  it("Phase 4: All rewards studio files strictly obey the <= 200 line ceiling", () => {
    const files = [
      "src/components/book/rewards/rewards-studio-helpers.ts",
      "src/components/book/rewards/rewards-summary-and-missions.tsx",
      "src/components/book/rewards/rewards-shop-and-badges.tsx",
      "src/components/book/rewards/rewards-leaderboard.tsx",
      "src/components/book/rewards-view.tsx",
    ];
    for (const rel of files) {
      const lines = fs
        .readFileSync(path.join(process.cwd(), rel), "utf8")
        .split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (> 200)`);
    }
  });
});
