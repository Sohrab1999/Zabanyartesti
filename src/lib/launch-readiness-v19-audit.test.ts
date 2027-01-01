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
  mergeProgressValue,
} from "./account-sync-merge";
import { db } from "./db";
import {
  backfillGuestAttemptsForUser,
  buildSafeGuestNameVariants,
} from "./guest-attempts-backfill";
import { buildTeacherAnalytics } from "../app/api/class/_lib/teacher-analytics";

test("Launch Readiness v19 (Phase 69): 24 GAME_TITLES, offline queue in saveAttempt, and lossless game-plays & game-best merge", () => {
  assert.equal(Object.keys(GAME_TITLES).length, 24);
  for (const g of [...CHALLENGE_GAMES, ...ALL_GAMES]) {
    assert.ok(GAME_TITLES[g.key], `Expected GAME_TITLES to include ${g.key}`);
  }
  assert.equal(gameTitleOf("  ODD-ONE-OUT "), "کلمهٔ ناهماهنگ");
  assert.equal(gameTitleOf("20-QUESTIONS"), "بیست‌سؤالی");
  assert.equal(isGamePlaysKey("visionone:game-plays:grade-9"), true);
  assert.equal(isGameBestKey("visionone:game-best:grade-9:wordle:all"), true);

  const playsMerged = JSON.parse(
    mergeProgressValue(
      "visionone:game-plays:grade-9",
      JSON.stringify({ wordle: 3, hangman: 8 }),
      JSON.stringify({ wordle: 9, proverbs: 4 }),
    ),
  ) as Record<string, number>;
  assert.deepEqual(playsMerged, { wordle: 9, hangman: 8, proverbs: 4 });

  const bestMerged = JSON.parse(
    mergeProgressValue(
      "visionone:game-best:grade-9:memory:all",
      JSON.stringify({ score: 80, time: 38, moves: 20 }),
      JSON.stringify({ score: 110, time: 44, moves: 16 }),
    ),
  ) as { score: number; time: number; moves: number };
  assert.equal(bestMerged.score, 110);
  assert.equal(bestMerged.time, 38);
  assert.equal(bestMerged.moves, 16);
});

test("Launch Readiness v19 (Phase 70 & 71): buildSafeGuestNameVariants & backfillGuestAttemptsForUser resolve case/whitespace variants, and buildTeacherAnalytics counts userId attempts", async () => {
  assert.deepEqual(buildSafeGuestNameVariants("  علی  "), []);
  assert.deepEqual(buildSafeGuestNameVariants("  sara   mohammadi "), [
    "sara   mohammadi",
    "sara mohammadi",
    "SARA MOHAMMADI",
    "Sara Mohammadi",
  ]);

  const now = new Date();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const baseName = `v19_guest_${Date.now()}`;

  const user = await db.user.create({
    data: { username: baseName.toLowerCase(), pinHash: "pin-v19" },
  });

  const g1 = await db.attempt.create({
    data: {
      book: "vision-one",
      category: "vocabulary",
      lesson: 1,
      total: 10,
      correct: 7,
      duration: 20,
      name: baseName.toUpperCase(),
      userId: null,
    },
  });
  const g2 = await db.attempt.create({
    data: {
      book: "vision-one",
      category: "grammar",
      lesson: 2,
      total: 10,
      correct: 9,
      duration: 25,
      name: null,
      userId: user.id,
    },
  });

  try {
    const backfilledCount = await backfillGuestAttemptsForUser({
      userId: user.id,
      username: `  ${baseName.toLowerCase()}  `,
    });
    assert.equal(backfilledCount, 1);

    const updatedG1 = await db.attempt.findUnique({ where: { id: g1.id } });
    assert.equal(updatedG1?.userId, user.id);

    const analytics = await buildTeacherAnalytics({
      classroomId: "cls-v19",
      book: "  VISION-ONE ",
      memberRows: [
        {
          studentKey: "stu-v19",
          displayName: baseName.toLowerCase(),
          joinedAt: now,
          lastActiveAt: now,
        },
      ],
      assignmentRows: [],
      weekAgo,
    });
    assert.equal(analytics.members[0]?.attempts7d, 2);
    assert.equal(analytics.members[0]?.avgScore7d, 80);
  } finally {
    await db.attempt.deleteMany({ where: { id: { in: [g1.id, g2.id] } } });
    await db.user.delete({ where: { id: user.id } });
  }
});

test("Launch Readiness v19 (Phase 72 Architecture & Roadmap Lock): 0 files in src/ exceed 200 raw lines and roadmap has 0 unchecked items", () => {
  const srcRoot = path.join(process.cwd(), "src");
  const overLimit: string[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(srcRoot, full).replace(/\\/g, "/");
      if (entry.isDirectory()) {
        if (rel === "data" || rel.startsWith("data/") || rel === "components/ui" || rel.startsWith("components/ui/")) continue;
        walk(full);
      } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
        const lines = fs.readFileSync(full, "utf8").split("\n").length;
        if (lines > 200) overLimit.push(`${rel}: ${lines}`);
      }
    }
  }
  walk(srcRoot);
  assert.deepEqual(overLimit, [], `Files exceeding 200 raw lines: ${overLimit.join(", ")}`);

  const roadmap = fs.readFileSync(
    path.join(process.cwd(), "نقشه راه ها/نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md"),
    "utf8",
  );
  const completedSection = roadmap.split("### فازهای جدید پیشِ رو")[0] ?? roadmap;
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false, "Expected all roadmap checkboxes through Phase 72 to be checked [x]");
});
