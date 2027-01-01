import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { db } from "./db";
import {
  backfillGuestAttemptsForUser,
  GUEST_NAME_BACKFILL_WINDOW_MS,
  isSafeGuestBackfillName,
} from "./guest-attempts-backfill";
import { mergeServerAndIncomingProgress } from "../app/api/progress/route";
import {
  GET as getLeaderboard,
  normalizeLeaderboardNameKey,
} from "../app/api/leaderboard/route";
import {
  MAX_NOTES_TAKE,
  normalizeNoteWord as normalizeNoteWordServer,
} from "../app/api/notes/route";
import { normalizeNoteWord as normalizeNoteWordClient } from "../hooks/use-word-notes";

test("Phase 33.1: backfillGuestAttemptsForUser prevents hijacking homonym or stale guest attempts while linking validIds", async () => {
  assert.equal(isSafeGuestBackfillName("علی"), false);
  assert.equal(isSafeGuestBackfillName("سارا"), false);
  assert.equal(isSafeGuestBackfillName("مهمان"), false);
  assert.equal(isSafeGuestBackfillName("Ali"), false);
  assert.equal(isSafeGuestBackfillName("کامیار_۳۱۳"), true);

  const stamp = Date.now().toString(36);
  const user = await db.user.create({
    data: { username: `u33_${stamp}`.slice(0, 18), pinHash: "h33", grade: "دهم" },
  });

  const ownById = await db.attempt.create({
    data: {
      book: "vision-one",
      category: "vocab",
      lesson: 1,
      total: 10,
      correct: 9,
      duration: 25,
      name: "علی",
      userId: null,
    },
  });
  const otherStudentCommonName = await db.attempt.create({
    data: {
      book: "vision-one",
      category: "vocab",
      lesson: 2,
      total: 10,
      correct: 10,
      duration: 20,
      name: "علی",
      userId: null,
    },
  });
  const staleDistinctName = `دانش‌آموز_متمایز_${stamp}`;
  const staleAttempt = await db.attempt.create({
    data: {
      book: "vision-one",
      category: "grammar",
      lesson: 1,
      total: 8,
      correct: 7,
      duration: 30,
      name: staleDistinctName,
      userId: null,
      createdAt: new Date(Date.now() - GUEST_NAME_BACKFILL_WINDOW_MS - 60_000),
    },
  });

  try {
    const count = await backfillGuestAttemptsForUser({
      userId: user.id,
      username: "علی",
      guestName: staleDistinctName,
      attemptIds: [ownById.id],
    });
    assert.equal(count, 1);

    const checkOwn = await db.attempt.findUnique({ where: { id: ownById.id } });
    const checkOtherCommon = await db.attempt.findUnique({ where: { id: otherStudentCommonName.id } });
    const checkStale = await db.attempt.findUnique({ where: { id: staleAttempt.id } });

    assert.equal(checkOwn?.userId, user.id);
    assert.equal(checkOtherCommon?.userId, null);
    assert.equal(checkStale?.userId, null);
  } finally {
    await db.attempt.deleteMany({
      where: { id: { in: [ownById.id, otherStudentCommonName.id, staleAttempt.id] } },
    });
    await db.user.delete({ where: { id: user.id } });
  }
});

test("Phase 33.2: mergeServerAndIncomingProgress preserves omitted server keys and merges shared numeric/notes/array keys", () => {
  const existingRows = [
    { key: "visionone:streak", value: "18" },
    { key: "visionone:xp", value: "450" },
    { key: "visionone:book:grade-7:notes", value: JSON.stringify({ hello: "سلام" }) },
    { key: "visionone:learned:vision-one", value: JSON.stringify(["abandon", "keen"]) },
  ];
  const incomingEntries: Array<[string, string]> = [
    ["visionone:streak", "5"],
    ["visionone:book:grade-7:notes", JSON.stringify({ world: "جهان" })],
    ["visionone:learned:vision-one", JSON.stringify(["keen", "oath"])],
  ];

  const merged = new Map(mergeServerAndIncomingProgress(existingRows, incomingEntries));
  assert.equal(merged.get("visionone:xp"), "450");
  assert.equal(merged.get("visionone:streak"), "18");
  assert.deepEqual(JSON.parse(merged.get("visionone:book:grade-7:notes")!), {
    hello: "سلام",
    world: "جهان",
  });
  assert.deepEqual(JSON.parse(merged.get("visionone:learned:vision-one")!), [
    "abandon",
    "keen",
    "oath",
  ]);
});

test("Phase 34.1 & 34.2: Leaderboard normalizes names + guest ?name= rank, and Notes normalize word keys + bound take=1500", async () => {
  assert.equal(normalizeLeaderboardNameKey("  Ali   Reza "), "ali reza");
  assert.equal(MAX_NOTES_TAKE, 1500);
  assert.equal(normalizeNoteWordServer("  Abandon  "), "abandon");
  assert.equal(normalizeNoteWordClient("  Abandon  "), "abandon");

  const stamp = Date.now().toString(36);
  const playerUpper = `Player_${stamp}`;
  const playerLower = `  player_${stamp.toLowerCase()}  `;

  const a1 = await db.attempt.create({
    data: { book: "hill-inter", category: "vocab", lesson: 1, total: 10, correct: 8, duration: 20, name: playerUpper },
  });
  const a2 = await db.attempt.create({
    data: { book: "hill-inter", category: "vocab", lesson: 2, total: 10, correct: 9, duration: 22, name: playerLower },
  });

  try {
    const req = new NextRequest(
      `http://localhost:3000/api/leaderboard?book=hill-inter&name=${encodeURIComponent(playerLower)}`,
    );
    const res = await getLeaderboard(req);
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      rows: Array<{ name: string; quizzes: number; xp: number }>;
      me: { xp: number; rank: number } | null;
    };

    const matchingRows = body.rows.filter(
      (r) => normalizeLeaderboardNameKey(r.name) === normalizeLeaderboardNameKey(playerUpper),
    );
    assert.equal(matchingRows.length, 1);
    assert.equal(matchingRows[0]?.quizzes, 2);
    assert.equal(matchingRows[0]?.xp, (8 * 10 + 25) + (9 * 10 + 25));
    assert.ok(body.me);
    assert.equal(body.me?.xp, matchingRows[0]?.xp);
    assert.ok((body.me?.rank ?? 0) >= 1);
  } finally {
    await db.attempt.deleteMany({ where: { id: { in: [a1.id, a2.id] } } });
  }

  for (const rel of [
    "src/lib/guest-attempts-backfill.ts",
    "src/app/api/progress/route.ts",
    "src/app/api/leaderboard/route.ts",
    "src/app/api/notes/route.ts",
    "src/hooks/use-word-notes.ts",
  ]) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 raw lines, got ${lines}`);
  }
});
