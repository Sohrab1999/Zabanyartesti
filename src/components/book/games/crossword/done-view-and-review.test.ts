import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { CrosswordPuzzle } from "./grid-math";
import {
  CROSSWORD_GAME_NAME,
  buildSolvedWordReviewList,
  computeCrosswordStars,
  resolveDoneReplayConfig,
} from "./done-summary";
import { createInitialRoundState, crosswordRoundReducer } from "./use-crossword-round-state";

const CW_DIR = path.resolve("src/components/book/games/crossword");

function makeSamplePuzzle(): CrosswordPuzzle {
  return {
    rows: 3,
    cols: 4,
    grid: [
      [{ letter: "C", num: 1 }, { letter: "A", num: null }, { letter: "T", num: 2 }, { letter: "", num: null }],
      [{ letter: "A", num: null }, { letter: "", num: null }, { letter: "E", num: null }, { letter: "", num: null }],
      [{ letter: "R", num: 3 }, { letter: "U", num: null }, { letter: "N", num: null }, { letter: "", num: null }],
    ],
    placements: [
      { id: 2, num: 2, dir: "down", row: 0, col: 2, word: "TEN", raw: "ten", meaning: "ده" },
      { id: 3, num: 3, dir: "across", row: 2, col: 0, word: "RUN", raw: "run", meaning: "دویدن" },
      { id: 1, num: 1, dir: "down", row: 0, col: 0, word: "CAR", raw: "car", meaning: "ماشین" },
      { id: 0, num: 1, dir: "across", row: 0, col: 0, word: "CAT", raw: "cat", meaning: "گربه" },
    ],
  };
}

describe("TASK-015: DoneView ResultScreen config, XP feedback, daily replay split, and solved word review", () => {
  it("computes per-game star ratings accurately across boundaries", () => {
    assert.equal(computeCrosswordStars(0, 0), 3);
    assert.equal(computeCrosswordStars(1, 0), 2);
    assert.equal(computeCrosswordStars(0, 1), 2);
    assert.equal(computeCrosswordStars(6, 2), 2);
    assert.equal(computeCrosswordStars(7, 0), 1);
    assert.equal(computeCrosswordStars(0, 3), 1);
  });

  it("builds a sorted review list of all solved words with missed/hinted flags", () => {
    const puzzle = makeSamplePuzzle();
    const list = buildSolvedWordReviewList(
      puzzle,
      [{ front: "Run", back: "دویدن" }],
      ["CAR"],
    );

    assert.equal(list.length, 4);
    assert.deepEqual(
      list.map((w) => `${w.dir}:${w.num}:${w.word}`),
      ["across:1:cat", "across:3:run", "down:1:car", "down:2:ten"],
    );
    assert.equal(list[0]?.wasMissed, false);
    assert.equal(list[0]?.wasHinted, false);
    assert.equal(list[1]?.wasMissed, true);
    assert.equal(list[2]?.wasHinted, true);
  });

  it("separates 'جدول جدید' from 'تکرار روزانه' only when completing a daily puzzle", () => {
    let calls: string[] = [];
    const standard = resolveDoneReplayConfig({
      isDaily: false,
      onNewPuzzle: () => calls.push("new"),
      onReplayDaily: () => calls.push("daily"),
    });
    assert.equal(standard.replayLabel, "جدول جدید");
    assert.equal(standard.secondaryReplay, undefined);
    standard.onReplay();
    assert.deepEqual(calls, ["new"]);

    calls = [];
    const daily = resolveDoneReplayConfig({
      isDaily: true,
      onNewPuzzle: () => calls.push("new"),
      onReplayDaily: () => calls.push("daily"),
    });
    assert.equal(daily.replayLabel, "جدول جدید");
    assert.equal(daily.secondaryReplay?.label, "تکرار روزانه");
    daily.onReplay();
    daily.secondaryReplay?.onClick();
    assert.deepEqual(calls, ["new", "daily"]);
  });

  it("stores xpGained in FINISH_ROUND and resets it on new round or book switch", () => {
    const init = createInitialRoundState("vision-one");
    assert.equal(init.xpGained, 0);
    const done = crosswordRoundReducer(init, {
      type: "FINISH_ROUND",
      finalSecs: 42,
      isRecord: true,
      xpGained: 38,
    });
    assert.equal(done.phase, "done");
    assert.equal(done.xpGained, 38);

    const reset = crosswordRoundReducer(done, { type: "RESET_FOR_BOOK", bookId: "vision-two" });
    assert.equal(reset.xpGained, 0);
  });

  it("wires game, gameName, celebrate, SpeakButton size md, and DS_CLEAN_ZERO cleanly", () => {
    assert.equal(CROSSWORD_GAME_NAME, "جدول کلمات متقاطع");

    const doneSrc = fs.readFileSync(path.join(CW_DIR, "done-view.tsx"), "utf8");
    assert.match(doneSrc, /game=\{GAME_KEY\}/);
    assert.match(doneSrc, /gameName=\{CROSSWORD_GAME_NAME\}/);
    assert.match(doneSrc, /\bcelebrate\b/);
    assert.match(doneSrc, /data-cw-xp-banner/);
    assert.match(doneSrc, /<SolvedWordsCard\b/);
    assert.doesNotMatch(doneSrc, /<Badge\b/);

    const cardSrc = fs.readFileSync(path.join(CW_DIR, "solved-words-card.tsx"), "utf8");
    assert.match(cardSrc, /<SpeakButton[^>]*size="md"/);
    assert.match(cardSrc, /aria-expanded=\{open\}/);
    assert.match(cardSrc, /مرور واژگان این جدول/);
    assert.doesNotMatch(cardSrc, /text-\[(?:9|10|11)px\]/);
    assert.doesNotMatch(cardSrc, /<Badge\b/);
  });
});
