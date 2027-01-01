import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { QuizQuestionSeed } from "@/data/types";
import type { SrsItem } from "@/lib/srs-store";
import { CLASSIC_BOARD } from "./boards-catalog";
import {
  countWeakQuestionsInPool,
  createQuestionDeck,
  drawNextQuestion,
  isCriticalBoardMoment,
  questionPickKey,
  resolveDifficultyBand,
  type SmartPickerFn,
} from "./question-deck";

const q = (id: number, level: string, answerWord: string, category: "vocabulary" | "grammar" = "vocabulary"): QuizQuestionSeed => ({
  category,
  lesson: 1,
  scope: "درس ۱",
  text: `Question ${id} for ________`,
  options: [answerWord, "alpha", "beta", "gamma"],
  answer: 0,
  level,
});

describe("Snakes & Ladders Gen-2 Phase 4.1 — SmartPick Deck & Difficulty Ladder", () => {
  it("4.1: maps board tiles 1-35, 36-75, 76-100 and critical moments to difficulty bands", () => {
    assert.deepEqual(resolveDifficultyBand({ position: 0, board: CLASSIC_BOARD }).preferred, ["آموزشی", "متوسط"]);
    assert.deepEqual(resolveDifficultyBand({ position: 35, board: CLASSIC_BOARD }).preferred, ["آموزشی", "متوسط"]);
    assert.equal(isCriticalBoardMoment({ position: 2, board: CLASSIC_BOARD }), false);

    assert.deepEqual(resolveDifficultyBand({ position: 36, board: CLASSIC_BOARD }).preferred, ["متوسط", "استاندارد"]);
    assert.deepEqual(resolveDifficultyBand({ position: 55, board: CLASSIC_BOARD }).preferred, ["متوسط", "استاندارد"]);

    assert.equal(isCriticalBoardMoment({ position: 62, board: CLASSIC_BOARD }), true);
    assert.deepEqual(resolveDifficultyBand({ position: 62, board: CLASSIC_BOARD }).preferred, ["استاندارد", "کنکوری"]);
    assert.equal(isCriticalBoardMoment({ position: 60, opponentMaxPos: 90 }), true);

    assert.deepEqual(resolveDifficultyBand({ position: 76, board: CLASSIC_BOARD }).preferred, ["استاندارد", "کنکوری"]);
    assert.deepEqual(resolveDifficultyBand({ position: 99, board: CLASSIC_BOARD }).preferred, ["استاندارد", "کنکوری"]);
  });

  it("4.1: invokes smartPick with n < uniqueKeys and prioritizes weak SRS words within the active band", () => {
    const pool = [
      q(1, "آموزشی", "protect"),
      q(2, "متوسط", "endangered"),
      q(3, "استاندارد", "wildlife"),
      q(4, "کنکوری", "habitat"),
      q(5, "متوسط", "nature"),
    ];
    let capturedN = 0;
    let capturedPoolLen = 0;
    const priorityOrder = new Map([["endangered", 1], ["habitat", 2], ["wildlife", 3], ["protect", 4], ["nature", 5]]);
    const mockPicker: SmartPickerFn = (items, n, keyOf) => {
      capturedN = n;
      capturedPoolLen = items.length;
      return [...items].sort((a, b) => (priorityOrder.get(keyOf(a)) ?? 99) - (priorityOrder.get(keyOf(b)) ?? 99)).slice(0, n);
    };

    const deck = createQuestionDeck(pool, new Set(["protect", "endangered", "wildlife", "habitat", "nature"]), mockPicker);
    assert.ok(capturedN > 0 && capturedN < capturedPoolLen, "smartPick must receive n < pool.length so SRS weighting runs");

    const earlyDraw = drawNextQuestion(deck, { position: 10, board: CLASSIC_BOARD });
    assert.equal(earlyDraw.band, "early");
    assert.equal(earlyDraw.usedFallback, false);
    assert.equal(earlyDraw.question?.options[0], "endangered", "weak SRS متوسط word should be drawn first in early band");

    const lateDraw = drawNextQuestion(deck, { position: 85, board: CLASSIC_BOARD });
    assert.equal(lateDraw.band, "late");
    assert.equal(lateDraw.usedFallback, false);
    assert.equal(lateDraw.question?.options[0], "habitat", "weak SRS کنکوری word should be drawn first in late band");

    const midDraw = drawNextQuestion(deck, { position: 50, board: CLASSIC_BOARD });
    assert.equal(midDraw.band, "mid");
    assert.equal(midDraw.usedFallback, false);
    assert.equal(midDraw.question?.options[0], "wildlife");
  });

  it("4.1: falls back safely when preferred level is missing and refills without immediate back-to-back repeat", () => {
    const onlyEasy = [q(1, "آموزشی", "forest"), q(2, "آموزشی", "river")];
    const deck = createQuestionDeck(onlyEasy, undefined, (items, n) => items.slice(0, n));

    const first = drawNextQuestion(deck, { position: 92, board: CLASSIC_BOARD });
    assert.equal(first.band, "late");
    assert.equal(first.usedFallback, true);
    assert.ok(first.question !== null);

    const second = drawNextQuestion(deck, { position: 94, board: CLASSIC_BOARD });
    assert.notEqual(second.question?.text, first.question?.text);

    const third = drawNextQuestion(deck, { position: 96, board: CLASSIC_BOARD });
    assert.ok(third.question !== null, "deck should auto-refill when exhausted");
    assert.notEqual(third.question?.text, second.question?.text, "refilled deck should avoid back-to-back repeat");
  });

  it("4.1: counts weak/due vocabulary questions while ignoring grammar items and unseen cards", () => {
    const now = 1_700_000_000_000;
    const pool = [
      q(1, "آموزشی", "protect", "vocabulary"),
      q(2, "متوسط", "protect", "vocabulary"), // duplicate headword -> counted once
      q(3, "متوسط", "wildlife", "vocabulary"),
      q(4, "استاندارد", "was written", "grammar"),
      q(5, "کنکوری", "unseenword", "vocabulary"),
    ];
    const srs: Record<string, SrsItem> = {
      protect: { box: 1, reps: 2, dueAt: now + 86_400_000, ease: 2.3, interval: 1, lapses: 1, seen: 3, wrong: 1, streak: 1, lastGrade: 1 },
      wildlife: { box: 4, reps: 5, dueAt: now - 1000, ease: 2.5, interval: 10, lapses: 0, seen: 5, wrong: 0, streak: 5, lastGrade: 2 },
      "was written": { box: 1, reps: 2, dueAt: now - 1000, ease: 2.3, interval: 1, lapses: 1, seen: 2, wrong: 1, streak: 0, lastGrade: 0 },
    };
    assert.equal(questionPickKey(pool[3]!), pool[3]!.text);
    assert.equal(countWeakQuestionsInPool(pool, srs, undefined, now), 2);
  });

  it("4.1: enforces <= 150 lines for question-deck.ts and <= 200 lines across snakes-ladders", () => {
    const dir = path.join(process.cwd(), "src/components/book/games/snakes-ladders");
    const deckLines = fs.readFileSync(path.join(dir, "question-deck.ts"), "utf8").split("\n").length;
    assert.ok(deckLines <= 150, `question-deck.ts must be <= 150 lines (got ${deckLines})`);
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith(".ts") && !file.endsWith(".tsx")) continue;
      const lines = fs.readFileSync(path.join(dir, file), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${file} exceeds 200 lines (${lines})`);
    }
  });
});
