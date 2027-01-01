import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { QuizQuestionSeed } from "@/data/types";
import {
  compensateScore,
  evaluateConsiderations,
  inverseLerp01,
  quadratic01,
  selectBestWithHysteresis,
  sigmoid01,
  smoothstep01,
} from "./utility-ai";
import {
  createInitialPowerState,
  drawPowerCardsWithReshuffle,
  playPowerCardAtomic,
  validateZoneInvariant,
} from "../memory/power-cards";
import type { CardItem } from "../memory/engine";
import { evaluateBotDiceDecision, evaluateDiceModeUtility } from "../snakes-ladders/bot-ai";
import { computeTugOfWarRatio, evaluateDuelBotRoundPlan } from "../duel/duel-bot-ai";

describe("Phase 5 — Card-Game & Utility-AI v1 Suite", () => {
  it("1. Utility AI Core: normalizes curves to 0..1, applies Dave Mark compensation, and honors hysteresis", () => {
    assert.equal(inverseLerp01(50, 0, 100), 0.5);
    assert.equal(inverseLerp01(-20, 0, 100), 0);
    assert.equal(inverseLerp01(150, 0, 100), 1);

    const sLow = sigmoid01(0.1, 8, 0.5);
    const sMid = sigmoid01(0.5, 8, 0.5);
    const sHigh = sigmoid01(0.9, 8, 0.5);
    assert.ok(sLow < sMid && sMid < sHigh, "sigmoid01 should be strictly increasing");
    assert.ok(Math.abs(sMid - 0.5) < 1e-6);

    assert.equal(smoothstep01(0), 0);
    assert.equal(smoothstep01(0.5), 0.5);
    assert.equal(smoothstep01(1), 1);
    assert.equal(quadratic01(0.5), 0.25);

    const rawProduct = 0.8 * 0.8 * 0.8;
    const compensated = compensateScore(rawProduct, 3);
    assert.ok(compensated > rawProduct && compensated <= 1, "Dave Mark compensation lifts multi-factor products");
    assert.equal(evaluateConsiderations([0.9, 0, 0.8]), 0);

    const picked = selectBestWithHysteresis(
      [
        { id: "standard", score: 0.72 },
        { id: "high", score: 0.74 },
      ],
      "standard",
      0.05,
    );
    assert.equal(picked.id, "standard", "Hysteresis keeps current action when challenger is within margin");
  });

  it("2. Memory Card-Game Zones & Atomic Play: preserves zone invariants, rejects insufficient energy, and auto-reshuffles", () => {
    const sampleGrid: CardItem[] = [
      { id: 0, side: "en", word: "apple", meaning: "سیب" },
      { id: 1, side: "fa", word: "apple", meaning: "سیب" },
      { id: 2, side: "en", word: "book", meaning: "کتاب" },
      { id: 3, side: "fa", word: "book", meaning: "کتاب" },
    ];
    const initial = createInitialPowerState(() => 0.42);
    const totalCards = initial.deck.length + initial.hand.length + initial.discard.length;
    assert.equal(totalCards, 6);
    assert.equal(initial.hand.length, 2);
    assert.ok(validateZoneInvariant(initial));

    // Atomic validation: playing a card with 0 energy leaves zones untouched
    const zeroEnergyState = { ...initial, energy: 0 };
    const failedPlay = playPowerCardAtomic(zeroEnergyState, 0, sampleGrid, new Set(), () => 0.5);
    assert.equal(failedPlay.ok, false);
    assert.deepEqual(failedPlay.state, zeroEnergyState);

    // Valid play moves card from hand -> discard (or draws if double-recall) while preserving total cards
    const fullEnergyState = { ...initial, energy: 4 };
    const okPlay = playPowerCardAtomic(fullEnergyState, 0, sampleGrid, new Set(), () => 0.3);
    assert.equal(okPlay.ok, true);
    assert.ok(validateZoneInvariant(okPlay.state));
    const afterTotal = okPlay.state.deck.length + okPlay.state.hand.length + okPlay.state.discard.length;
    assert.equal(afterTotal, totalCards);

    // Auto-reshuffle when deck is empty and discard has cards
    const emptyDeckState = {
      deck: [],
      hand: [],
      discard: [...initial.deck, ...initial.hand],
      energy: 2,
      maxEnergy: 4,
    };
    const redrawn = drawPowerCardsWithReshuffle(emptyDeckState, 2, () => 0.25);
    assert.equal(redrawn.hand.length, 2);
    assert.equal(redrawn.discard.length, 0);
    assert.equal(redrawn.deck.length, 4);
    assert.ok(validateZoneInvariant(redrawn));
  });

  it("3. Snakes & Ladders Normalized Bot AI: avoids snake-heavy high rolls and increases urgency when trailing leaderPos", () => {
    const dangerBoard = {
      snakes: { 55: 22, 56: 18, 57: 12 },
      ladders: { 52: 74 },
      specials: {},
    };
    const inv = { shields: 0, loadedDice: 2, stars: 0 };
    const decisionNearSnakes = evaluateBotDiceDecision(50, dangerBoard, inv, "adaptive", 50);
    assert.equal(decisionNearSnakes.chosenMode, "low", "Bot should pick low dice (1..3) to hit ladder 52 and avoid snakes 55..57");
    assert.ok(decisionNearSnakes.utilityScore01 > 0 && decisionNearSnakes.utilityScore01 <= 1);

    const openBoard = { snakes: {}, ladders: { 46: 68 }, specials: {} };
    const calmHigh = evaluateDiceModeUtility(40, openBoard, inv, "high", "adaptive", 40);
    const trailingHigh = evaluateDiceModeUtility(40, openBoard, inv, "high", "adaptive", 95);
    assert.ok(
      trailingHigh.considerations.urgencyVsLeader01 > calmHigh.considerations.urgencyVsLeader01,
      "Trailing a leader at tile 95 should increase high-dice urgency consideration",
    );
  });

  it("4. Duel Bot AI: computes tug-of-war ratio and adapts accuracy/reaction in climax rounds", () => {
    assert.equal(computeTugOfWarRatio(3, 3, 7), 50);
    assert.ok(computeTugOfWarRatio(5, 1, 7) > 75);
    assert.ok(computeTugOfWarRatio(1, 5, 7) < 25);

    const q: QuizQuestionSeed = {
      scope: "lesson",
      lesson: 1,
      level: "medium",
      category: "grammar",
      text: "Which sentence uses the present perfect tense correctly?",
      options: ["She has visited Shiraz.", "She visit Shiraz.", "She visiting Shiraz.", "She visited yesterday."],
      answer: 0,
    };
    const earlyPlan = evaluateDuelBotRoundPlan(
      { q, botOrder: [2, 0, 3, 1], persona: "adaptive", humanWins: 0, botWins: 2, humanStreak: 0, roundNum: 1, totalRounds: 7 },
      () => 0.2,
    );
    const climaxDeficitPlan = evaluateDuelBotRoundPlan(
      { q, botOrder: [2, 0, 3, 1], persona: "adaptive", humanWins: 4, botWins: 1, humanStreak: 3, roundNum: 7, totalRounds: 7 },
      () => 0.2,
    );
    assert.ok(climaxDeficitPlan.effectiveAccuracy01 > earlyPlan.effectiveAccuracy01);
    assert.ok(climaxDeficitPlan.considerations.roundClimax01 > earlyPlan.considerations.roundClimax01);
    assert.equal(climaxDeficitPlan.willBeCorrect, true);
    assert.equal(climaxDeficitPlan.pickedOriginalIdx, q.answer);
  });
});
