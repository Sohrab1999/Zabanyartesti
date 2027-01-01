import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PLAYABLE_GAME_MAP } from "../games-catalog";
import {
  buildLocalChallengeFinishedEvent,
  calcLocalRoundPoints,
} from "../../components/book/games/duel/duel-local-helpers";

test("calcLocalRoundPoints returns 0 on wrong and scales speed bonus on correct", () => {
  assert.equal(calcLocalRoundPoints(false, 1200), 0);
  const fast = calcLocalRoundPoints(true, 1000);
  const slow = calcLocalRoundPoints(true, 9000);
  assert.ok(fast > slow, `fast (${fast}) should exceed slow (${slow})`);
  assert.ok(fast >= 10 && fast <= 15);
  assert.ok(slow >= 10 && slow <= 15);
});

test("buildLocalChallengeFinishedEvent builds valid GhostChallenge FinishedEvent with metadata", () => {
  const finished = buildLocalChallengeFinishedEvent({
    name1: "سارا",
    name2: "استاد تطبیقی",
    wins1: 2,
    wins2: 1,
    matchSecs: 24,
    p1Deltas: [14, 0, 12],
    reviewLog: [
      { id: "1-q", text: "Q1?", options: ["a", "b", "c", "d"], answer: 1, myChoice: 1, lesson: 2, category: "vocabulary" },
      { id: "2-q", text: "Q2?", options: ["a", "b", "c", "d"], answer: 0, myChoice: 2, lesson: 2, category: "grammar" },
      { id: "3-q", text: "Q3?", options: ["a", "b", "c", "d"], answer: 3, myChoice: 3, lesson: 3, category: "vocabulary" },
    ],
  });
  assert.equal(finished.finalScores[0]?.id, "local_me");
  assert.equal(finished.finalScores[0]?.score, 26);
  assert.equal(finished.finalScores[0]?.correct, 2);
  assert.equal(finished.packSummary.length, 3);
  assert.equal(finished.packSummary[0]?.lesson, 2);
  assert.equal(finished.packSummary[0]?.category, "vocabulary");
  assert.equal(finished.duration, 24);
});

test("naming convergence removes دوئل سرعتی and (Tabletop) across duel UI and catalog", () => {
  assert.equal(PLAYABLE_GAME_MAP["duel-online"].name, "آرنای دوئل");
  assert.equal(PLAYABLE_GAME_MAP.duel.name, "دوئل دونفره (روی یک دستگاه)");

  const setupSrc = readFileSync(join(process.cwd(), "src/components/book/games/duel/duel-setup-view.tsx"), "utf8");
  const gameSrc = readFileSync(join(process.cwd(), "src/components/book/games/duel-game.tsx"), "utf8");
  const boardSrc = readFileSync(join(process.cwd(), "src/components/book/games/duel/duel-play-board.tsx"), "utf8");
  const padSrc = readFileSync(join(process.cwd(), "src/components/book/games/duel/duel-player-pad.tsx"), "utf8");
  const clockSrc = readFileSync(join(process.cwd(), "src/components/book/games/duel/use-local-duel-clock.ts"), "utf8");

  assert.ok(!setupSrc.includes("دوئل سرعتی"), "duel-setup-view must not use دوئل سرعتی");
  assert.ok(!gameSrc.includes("دوئل سرعتی"), "duel-game must not use دوئل سرعتی");
  assert.ok(!boardSrc.includes("(Tabletop)"), "duel-play-board must not include English (Tabletop)");
  assert.ok(boardSrc.includes("نمای روبه‌رو"), "duel-play-board must show نمای روبه‌رو");
  assert.ok(boardSrc.includes("min-h-10"), "tabletop toggle button must be >= 40px");
  assert.ok(padSrc.includes("grid-cols-2"), "mobile local-2p pad must use 2x2 grid");
  assert.ok(padSrc.includes("hidden") && padSrc.includes("sm:inline-flex"), "kbd badges must hide on touch screens");
  assert.ok(clockSrc.includes("useAutoTutorial(\n    GAME_KEY,\n    false,") || clockSrc.includes("useAutoTutorial(GAME_KEY, false)"), "arrival popup must be disabled on setup");
});

test("Phase 3 architectural line-count guardrails hold across all modified/created files", () => {
  const limits: Record<string, number> = {
    "src/components/book/games/duel/duel-player-pad.tsx": 120,
    "src/components/book/games/duel/duel-play-board.tsx": 145,
    "src/components/book/games/duel/duel-local-helpers.ts": 90,
    "src/components/book/games/duel/duel-local-challenge-btn.tsx": 85,
    "src/components/book/games/duel-game.tsx": 180,
    "src/components/book/games/duel/duel-setup-view.tsx": 120,
    "src/components/book/games/duel/use-local-duel.ts": 200,
    "src/components/book/games/duel/use-local-duel-clock.ts": 200,
    "src/components/book/games/duel/use-duel-transport.ts": 160,
  };
  for (const [relPath, maxLines] of Object.entries(limits)) {
    const lineCount = readFileSync(join(process.cwd(), relPath), "utf8").split("\n").length;
    assert.ok(lineCount <= maxLines, `${relPath} has ${lineCount} lines (limit ${maxLines})`);
  }
});
