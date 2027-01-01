import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { QuizQuestionSeed } from "@/data/types";
import {
  ALL_LESSON,
  calcDuelStars,
  calcLocalDuelScore,
  computeOnlineResult,
  describeOpt,
  evaluateDuelRound,
  filterDuelPool,
  lessonLabel,
  makeDistinctOrders,
  toEnDigits,
} from "./engine";
import { DUEL_BOT_PERSONAS, evaluateDuelBotRoundPlan } from "./duel-bot-ai";

describe("duel engine & bot copy", () => {
  it("formats lesson labels (0 => جمع‌بندی) and filters quiz pool", () => {
    assert.equal(lessonLabel(0), "جمع‌بندی");
    assert.equal(lessonLabel(2), "درس ۲");

    const seed = [
      { lesson: 1, category: "vocabulary", text: "q1" },
      { lesson: 1, category: "grammar", text: "q2" },
      { lesson: 2, category: "vocabulary", text: "q3" },
    ] as unknown as QuizQuestionSeed[];

    assert.equal(filterDuelPool(seed, ALL_LESSON, "all").length, 3);
    assert.equal(filterDuelPool(seed, 1, "vocabulary").length, 1);
    assert.equal(filterDuelPool(seed, ALL_LESSON, "grammar").length, 1);
  });

  it("generates two distinct option orders even with a constant RNG", () => {
    const [o1, o2] = makeDistinctOrders(() => 0.5);
    assert.equal(o1.length, 4);
    assert.equal(o2.length, 4);
    assert.notEqual(o1.join(","), o2.join(","));
  });

  it("evaluates duel rounds with tie-breaking by response speed", () => {
    assert.deepEqual(evaluateDuelRound(2, 2, 2, 1200, 1500), { c1: true, c2: true, winner: 0 });
    assert.deepEqual(evaluateDuelRound(2, 2, 2, 1800, 900), { c1: true, c2: true, winner: 1 });
    assert.deepEqual(evaluateDuelRound(1, 1, 3, 2500, 500), { c1: true, c2: false, winner: 0 });
    assert.deepEqual(evaluateDuelRound(1, null, 1, 0, 3000), { c1: false, c2: true, winner: 1 });
    assert.deepEqual(evaluateDuelRound(0, 2, null, 1000, 0), { c1: false, c2: false, winner: -1 });
  });

  it("awards stars fairly: win => 3, draw/close loss => 2, big loss/zero => 1", () => {
    assert.equal(calcDuelStars(4, 3), 3);
    assert.equal(calcDuelStars(5, 2), 3);
    assert.equal(calcDuelStars(3, 3), 2);
    // Close loss (3-4) MUST NOT award 3 victory stars
    assert.equal(calcDuelStars(3, 4), 2);
    assert.equal(calcDuelStars(1, 4), 1);
    assert.equal(calcDuelStars(0, 1), 1);
    assert.equal(calcDuelStars(0, 0), 1);
  });

  it("computes numeric detail.score compatible with leaderboard extractBestScore", () => {
    assert.equal(calcLocalDuelScore(4, 3), 115); // 4*25 + 15 win bonus
    assert.equal(calcLocalDuelScore(3, 4), 75);  // 3*25, no win bonus
    assert.equal(calcLocalDuelScore(0, 5), 0);

    // Simulating /api/leaderboard extractBestScore contract
    const localDetail = JSON.stringify({ score: calcLocalDuelScore(5, 2), p1: 5, p2: 2 });
    const onlineDetail = JSON.stringify({ score: 132, myScore: 132, result: "win" });
    assert.equal((JSON.parse(localDetail) as { score: number }).score, 140);
    assert.equal((JSON.parse(onlineDetail) as { score: number }).score, 132);
  });

  it("keeps online helpers accurate and avoids English jargon in bot Persian UI copy", () => {
    assert.equal(toEnDigits("۱۲۳۴-٤٣٢١"), "1234-4321");
    assert.equal(computeOnlineResult(80, 60), "win");
    assert.equal(computeOnlineResult(50, 70), "loss");
    assert.equal(computeOnlineResult(50, 50), "draw");
    assert.equal(computeOnlineResult(50, undefined), "solo");
    assert.equal(describeOpt("apple", 0), "گزینه ۱: apple");

    for (const p of DUEL_BOT_PERSONAS) {
      assert.equal(/Utility AI/i.test(p.subtitleFa), false);
    }
    const plan = evaluateDuelBotRoundPlan({
      q: { lesson: 1, category: "vocabulary", text: "Test", options: ["a", "b", "c", "d"], answer: 0 } as QuizQuestionSeed,
      botOrder: [0, 1, 2, 3],
      persona: "adaptive",
      humanWins: 3,
      botWins: 0,
      humanStreak: 3,
      roundNum: 4,
      totalRounds: 7,
    }, () => 0.3);
    assert.equal(/Utility AI/i.test(plan.statusLabelFa), false);
  });
});
