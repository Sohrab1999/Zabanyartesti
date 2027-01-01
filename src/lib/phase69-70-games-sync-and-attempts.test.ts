import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { CHALLENGE_GAMES } from "../components/book/class/use-class-challenge";
import { ALL_GAMES } from "../components/book/games/hub/catalog";
import { GAME_TITLES, gameTitleOf } from "../components/book/games/shared";
import {
  isGameBestKey,
  isGamePlaysKey,
  mergeGameBestObjects,
  mergeGamePlaysObjects,
  mergeProgressValue,
} from "./account-sync-merge";
import { db } from "./db";
import { buildTeacherAnalytics } from "../app/api/class/_lib/teacher-analytics";

test("Phase 69.1: GAME_TITLES covers all 22 catalog games + cloze/falling, gameTitleOf normalizes keys, and saveAttempt queues offline", () => {
  assert.equal(CHALLENGE_GAMES.length, 22);
  assert.equal(ALL_GAMES.length, 15);
  for (const g of [...CHALLENGE_GAMES, ...ALL_GAMES]) {
    assert.ok(
      typeof GAME_TITLES[g.key] === "string" && GAME_TITLES[g.key]!.trim().length > 0,
      `Missing GAME_TITLES entry for catalog game: ${g.key}`,
    );
  }
  assert.equal(GAME_TITLES["cloze"], "جای خالی");
  assert.equal(GAME_TITLES["falling"], "کلمات بارانی");
  assert.equal(gameTitleOf("  Spelling-Bee  "), "کندوی املا");
  assert.equal(gameTitleOf("CONNECTIONS"), "چهارگانهٔ ارتباطی");
  assert.equal(gameTitleOf("unknown-game"), "unknown-game");

  const sharedSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/games/shared.ts"),
    "utf8",
  );
  assert.ok(sharedSrc.includes('enqueueOffline({ url: "/api/attempts", method: "POST", body: payload })'));
});

test("Phase 69.2: mergeProgressValue losslessly merges visionone:game-plays:* (Math.max per game) and visionone:game-best:* (max score, min time/moves)", () => {
  assert.equal(isGamePlaysKey("visionone:game-plays:vision-one"), true);
  assert.equal(isGameBestKey("visionone:game-best:vision-one:match:all"), true);

  const playsMerged = JSON.parse(
    mergeProgressValue(
      "visionone:game-plays:vision-one",
      JSON.stringify({ match: 4, wordle: 2, riddles: 5 }),
      JSON.stringify({ match: 7, wordle: 1, connections: 3 }),
    ),
  ) as Record<string, number>;
  assert.deepEqual(playsMerged, {
    match: 7,
    wordle: 2,
    riddles: 5,
    connections: 3,
  });

  const bestMerged = JSON.parse(
    mergeProgressValue(
      "visionone:game-best:vision-one:match:all",
      JSON.stringify({ score: 120, time: 45, moves: 18 }),
      JSON.stringify({ score: 150, time: 52, moves: 14 }),
    ),
  ) as { score: number; time: number; moves: number };
  assert.equal(bestMerged.score, 150);
  assert.equal(bestMerged.time, 45);
  assert.equal(bestMerged.moves, 14);

  assert.deepEqual(
    mergeGamePlaysObjects({ memory: 3 }, { memory: 6, proverbs: 2 }),
    { memory: 6, proverbs: 2 },
  );
  assert.deepEqual(
    mergeGameBestObjects({ score: 90, time: 30 }, { score: 80, time: 22 }),
    { score: 90, time: 22 },
  );
});

test("Phase 70.1 & 70.2: POST /api/attempts falls back to session.user.username and buildTeacherAnalytics resolves userId-linked attempts with null name & normalizes book", async () => {
  const attemptsRouteSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/attempts/route.ts"),
    "utf8",
  );
  assert.ok(attemptsRouteSrc.includes("session?.user?.username"));
  assert.ok(attemptsRouteSrc.includes(": sessionUsername"));

  const now = new Date();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const username = `p70_student_${Date.now()}`;

  const user = await db.user.create({
    data: {
      username,
      pinHash: "hash-p70",
    },
  });

  const aNamed = await db.attempt.create({
    data: {
      book: "vision-one",
      category: "vocabulary",
      lesson: 1,
      total: 10,
      correct: 8,
      duration: 25,
      name: username.toUpperCase(),
      userId: user.id,
    },
  });
  const aNullName = await db.attempt.create({
    data: {
      book: "vision-one",
      category: "grammar",
      lesson: 2,
      total: 10,
      correct: 10,
      duration: 30,
      name: null,
      userId: user.id,
    },
  });

  try {
    const analytics = await buildTeacherAnalytics({
      classroomId: "cls-phase-70",
      book: "  VISION-ONE  ",
      memberRows: [
        {
          studentKey: "stu-p70",
          displayName: `  ${username}  `,
          joinedAt: now,
          lastActiveAt: now,
        },
      ],
      assignmentRows: [],
      weekAgo,
    });

    assert.equal(analytics.members.length, 1);
    assert.equal(analytics.members[0]?.attempts7d, 2);
    assert.equal(analytics.members[0]?.avgScore7d, 90);
    assert.equal(analytics.problem.weekSummary.attempts, 2);
    assert.equal(analytics.problem.weekSummary.avgPercent, 90);
    assert.equal(analytics.problem.weekSummary.activeMembers, 1);
  } finally {
    await db.attempt.deleteMany({ where: { id: { in: [aNamed.id, aNullName.id] } } });
    await db.user.delete({ where: { id: user.id } });
  }
});
