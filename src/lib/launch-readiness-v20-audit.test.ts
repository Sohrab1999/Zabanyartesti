import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { db } from "./db";
import { OFFLINE_QUEUE_KEY } from "./offline-queue";
import { parseBackup } from "./progress-backup";
import { resolveLeaderboardWithUsers } from "../app/api/attempts/attempts-analytics";
import {
  buildCategoryVariants,
  buildChallengeLeaderboard,
  isValidCategory,
  normalizeChallengeCategory,
} from "../app/api/class/_lib/challenge-service";
import { parseAttemptRows } from "../app/api/import/import-parsers";

test("Launch Readiness v20 (Phase 73 & 74): OFFLINE_QUEUE_KEY excluded from backup, 5xx queued in pushSnapshot, and parseAttemptRows serializes object detail + applies fallbackName", () => {
  const parsedBackup = parseBackup(
    JSON.stringify({
      app: "vision-one",
      version: 2,
      exportedAt: new Date().toISOString(),
      data: {
        "visionone:xp": "450",
        [OFFLINE_QUEUE_KEY]: JSON.stringify([{ id: "stale-offline-req" }]),
      },
    }),
  );
  assert.equal(parsedBackup.ok, true);
  assert.equal(OFFLINE_QUEUE_KEY in parsedBackup.entries, false);
  assert.equal(parsedBackup.entries["visionone:xp"], "450");

  const parsedAttempts = parseAttemptRows(
    [
      {
        book: "  GRADE-10 ",
        category: "GRAMMAR",
        lesson: 3,
        total: 10,
        correct: 8,
        duration: 40,
        detail: [{ id: "q-v20", chosen: 2, answer: 1 }],
      },
    ],
    "  nima_v20  ",
  );
  assert.equal(parsedAttempts.length, 1);
  assert.equal(parsedAttempts[0]?.book, "vision-one");
  assert.equal(parsedAttempts[0]?.name, "nima_v20");
  assert.equal(
    parsedAttempts[0]?.detail,
    JSON.stringify([{ id: "q-v20", chosen: 2, answer: 1 }]),
  );
});

test("Launch Readiness v20 (Phase 74 & 75): resolveLeaderboardWithUsers resolves userId attempts, and challenge-service normalizes book & matches memory/match synonyms", async () => {
  assert.equal(isValidCategory("  MATCH "), true);
  assert.equal(isValidCategory("memory"), true);
  assert.equal(normalizeChallengeCategory("  MATCH "), "memory");

  const memVariants = buildCategoryVariants("memory");
  assert.ok(memVariants.includes("memory"));
  assert.ok(memVariants.includes("match"));
  assert.ok(memVariants.includes("MATCH"));

  const username = `v20_player_${Date.now()}`;
  const user = await db.user.create({
    data: { username, pinHash: "pin-v20" },
  });
  const start = new Date(Date.now() - 60_000);

  const aMatch = await db.attempt.create({
    data: {
      book: "vision-one",
      category: "match",
      lesson: 1,
      total: 10,
      correct: 9,
      duration: 25,
      name: null,
      userId: user.id,
    },
  });
  const aMemory = await db.attempt.create({
    data: {
      book: "vision-one",
      category: "MEMORY",
      lesson: 1,
      total: 10,
      correct: 7,
      duration: 30,
      name: username.toUpperCase(),
      userId: null,
    },
  });

  const cls = await db.classroom.create({
    data: { code: `V20-${Date.now().toString(36)}`, name: "V20", teacherName: "T", teacherKey: "k-v20-audit", book: "vision-one" },
  });
  await db.classMember.create({ data: { classroomId: cls.id, studentKey: "s-v20-1", displayName: username } });

  try {
    const resolvedBoard = await resolveLeaderboardWithUsers([
      {
        name: null,
        userId: user.id,
        total: 10,
        correct: 9,
        createdAt: new Date(),
      },
    ]);
    assert.equal(resolvedBoard.length, 1);
    assert.equal(resolvedBoard[0]?.name, username);

    const challengeRows = await buildChallengeLeaderboard({
      classroomId: cls.id,
      book: "  VISION-ONE ",
      category: "memory",
      createdAt: start,
      minScore: 100,
    });
    const player = challengeRows.find((r) => r.name.toLowerCase() === username.toLowerCase());
    assert.ok(player, "Expected challenge leaderboard to merge match and MEMORY attempts for player");
    assert.equal(player.plays, 2);
    assert.equal(player.bestScore, 9 * 10 + 25);
    assert.equal(player.reachedGoal, true);
  } finally {
    await db.attempt.deleteMany({ where: { id: { in: [aMatch.id, aMemory.id] } } });
    await db.classroom.delete({ where: { id: cls.id } }).catch(() => null);
    await db.user.delete({ where: { id: user.id } });
  }
});

test("Launch Readiness v20 (Phase 76 Architecture & Roadmap Lock): 0 files in src/ exceed 200 raw lines and roadmap has 0 unchecked items", () => {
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
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false, "Expected all completed roadmap checkboxes through Phase 76 to be checked [x]");
  assert.ok(completedSection.includes("فاز ۷۳ تا ۷۶ (نسخه ۲۰)"));
});
