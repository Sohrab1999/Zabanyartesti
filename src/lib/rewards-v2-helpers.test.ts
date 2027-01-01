import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BADGES, type BadgeContext } from "@/lib/badge-catalog";
import { PREMIUM_AVATARS } from "@/lib/accent-catalog";
import { resolveEquippedAvatarEmoji } from "@/lib/accent-store";
import { resolveMissionAction } from "@/components/book/rewards/rewards-studio-helpers";
import { deriveBadgeProgress, deriveStreakAlert } from "@/components/book/rewards/rewards-v2-helpers";

const SAMPLE_CTX: BadgeContext = {
  level: 3,
  streakCount: 4,
  streakBest: 5,
  learnedCount: 64,
  reviewSessions: 7,
  quizPerfect: 0,
  plays: { duel: 2, memory: 6, cloze: 3, "snakes-ladders": 4, wordle: 1 },
  bestScores: {
    "visionone:game-best:vision-one:flappy-quiz:all": 35,
    "visionone:game-best:vision-one:speed-quiz:all": 90,
    "visionone:game-best:vision-one:fps-shooter:all": 180,
  },
  wins: { wordle: 3, "word-search": 0, hangman: 2, "sentence-builder": 1, "listening-hunt": 2, crossword: 0 },
};

describe("Rewards Studio v2 Pure Helpers (Phase 1)", () => {
  it("deriveBadgeProgress returns bounded numeric progress for all 20 badges in BADGES", () => {
    assert.equal(BADGES.length, 20);
    for (const badge of BADGES) {
      const p = deriveBadgeProgress(badge.id, SAMPLE_CTX);
      assert.ok(p.target >= 1, `${badge.id} must have target >= 1`);
      assert.ok(p.current >= 0 && p.current <= p.target, `${badge.id} current out of bounds`);
      assert.ok(p.pct >= 0 && p.pct <= 100, `${badge.id} pct out of bounds`);
      assert.ok(p.label.length > 0, `${badge.id} must produce Persian progress label`);
    }

    assert.equal(deriveBadgeProgress("word-hunter", SAMPLE_CTX).current, 64);
    assert.equal(deriveBadgeProgress("word-hunter", SAMPLE_CTX).pct, 64);
    assert.equal(deriveBadgeProgress("streak-7", SAMPLE_CTX).current, 5);
    assert.equal(deriveBadgeProgress("flappy-pilot", SAMPLE_CTX).current, 35);
    assert.equal(deriveBadgeProgress("sharpshooter", SAMPLE_CTX).pct, 60);
    assert.equal(deriveBadgeProgress("lab-regular", SAMPLE_CTX).current, 16);
  });

  it("deriveStreakAlert classifies at-risk, safe, and idle streaks accurately", () => {
    const riskNoFreeze = deriveStreakAlert({ effectiveCount: 6, isDoneToday: false, isAtRisk: true, freezes: 0 });
    assert.equal(riskNoFreeze.tone, "risk");
    assert.ok(riskNoFreeze.detail.includes("یخ محافظ"));

    const riskWithFreeze = deriveStreakAlert({ effectiveCount: 6, isDoneToday: false, isAtRisk: true, freezes: 2 });
    assert.equal(riskWithFreeze.tone, "risk");
    assert.ok(riskWithFreeze.detail.includes("۲"));

    const safe = deriveStreakAlert({ effectiveCount: 6, isDoneToday: true, isAtRisk: false, freezes: 1 });
    assert.equal(safe.tone, "safe");

    const idle = deriveStreakAlert({ effectiveCount: 0, isDoneToday: false, isAtRisk: false, freezes: 0 });
    assert.equal(idle.tone, "idle");
  });

  it("resolveMissionAction launches specific games via gameKey while preserving core mission contracts", () => {
    assert.equal(resolveMissionAction("match-1").gameKey, "memory");
    assert.equal(resolveMissionAction("memory-pairs-10").gameKey, "memory");
    assert.equal(resolveMissionAction("flappy-1").gameKey, "flappy-quiz");
    assert.equal(resolveMissionAction("wordle-win-2").gameKey, "wordle");
    assert.equal(resolveMissionAction("game-2").gameKey, undefined);
    assert.equal(resolveMissionAction("srs-review-10").view, "review");
  });

  it("resolveEquippedAvatarEmoji resolves purchased shop avatar ids to real emoji", () => {
    const dragon = PREMIUM_AVATARS.find((a) => a.id === "avatar-dragon");
    assert.ok(dragon);
    assert.equal(resolveEquippedAvatarEmoji({ equippedAvatar: "avatar-dragon" }), dragon.emoji);
    assert.equal(resolveEquippedAvatarEmoji({ equippedAvatar: null }), null);
    assert.equal(resolveEquippedAvatarEmoji({ equippedAvatar: "unknown-id" }), null);
  });
});
