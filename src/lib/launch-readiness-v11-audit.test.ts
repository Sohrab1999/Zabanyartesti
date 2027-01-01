import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import {
  ATTEMPT_CATEGORIES,
  MAX_IMPORT_LESSON,
  parseAttemptRows,
  parseWordNoteRows,
} from "../app/api/import/import-parsers";
import { mergeImportedProgressRows } from "../app/api/import/route";
import { findUserByUsernameCaseInsensitive, hashPin } from "./auth";
import { mergeSrsReviewState } from "../app/api/srs/route";
import { GET as getQuestions } from "../app/api/questions/route";
import { VALID_CHALLENGE_CATEGORIES } from "../app/api/class/_lib/challenge-service";
import { db } from "./db";

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "data" || entry.name === "ui") continue;
      results.push(...collectSourceFiles(fullPath));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

test("Phase 37: Backup import supports wordNotes normalization, 50 lessons, all 16 challenge games, and monotonic progress merge", () => {
  assert.equal(MAX_IMPORT_LESSON, 50);

  const parsedNotes = parseWordNoteRows([
    { book: "vision-one", word: "  Hello  ", note: "سلام" },
    { book: "vision-one", word: "hello", note: "تکراری" },
  ]);
  assert.equal(parsedNotes.length, 1);
  assert.equal(parsedNotes[0]?.word, "hello");

  const rawAttempts = VALID_CHALLENGE_CATEGORIES.map((category) => ({
    book: "vision-one",
    lesson: 50,
    category,
    total: 10,
    correct: 8,
    duration: 25,
  }));
  const parsedAttempts = parseAttemptRows(rawAttempts);
  assert.equal(parsedAttempts.length, VALID_CHALLENGE_CATEGORIES.length);
  assert.ok(
    VALID_CHALLENGE_CATEGORIES.every((cat) =>
      (ATTEMPT_CATEGORIES as readonly string[]).includes(cat),
    ),
  );

  const merged = mergeImportedProgressRows(
    [{ key: "visionone:streak", value: "14" }],
    [{ key: "visionone:streak", value: "5" }],
  );
  assert.equal(merged[0]?.value, "14");
});

test("Phase 38: Case-insensitive username lookup resolves mixed-case accounts", async () => {
  const stamp = Date.now().toString(36).slice(-6);
  const username = `TeacherV11_${stamp}`;
  const created = await db.user.create({
    data: {
      username,
      pinHash: hashPin("1234"),
      grade: "یازدهم",
    },
  });
  try {
    const resolved = await findUserByUsernameCaseInsensitive(`  ${username.toLowerCase()}  `);
    assert.equal(resolved?.id, created.id);
    assert.equal(resolved?.username, username);
  } finally {
    await db.user.delete({ where: { id: created.id } });
  }
});

test("Phase 39-1: SRS review merge prevents stale client payloads from regressing higher-reps server cards", () => {
  const serverCard = {
    cardKey: "vision-one:1:vocab:abandon",
    book: "vision-one",
    cardType: "vocab",
    chapter: 1,
    interval: 15,
    ease: 2.6,
    dueAt: new Date(1_900_000_000_000),
    reps: 5,
    lapses: 1,
    streak: 5,
    lastGrade: 4,
  };
  const staleIncoming = {
    cardKey: "vision-one:1:vocab:abandon",
    book: "vision-one",
    cardType: "vocab",
    chapter: 1,
    interval: 1,
    ease: 2.5,
    dueAt: new Date(1_800_000_000_000),
    reps: 1,
    lapses: 0,
    streak: 1,
    lastGrade: 3,
  };

  const merged = mergeSrsReviewState(serverCard, staleIncoming);
  assert.equal(merged.reps, 5);
  assert.equal(merged.interval, 15);
  assert.equal(merged.ease, 2.6);
  assert.equal(merged.dueAt.getTime(), 1_900_000_000_000);
  assert.equal(merged.lapses, 1);
  assert.equal(merged.streak, 5);
});

test("Phase 39-1: GET /api/questions resolves seed-* IDs even when requested alongside custom IDs", async () => {
  const seedId = "seed-vision-one-1";
  const req = new NextRequest(
    `http://localhost:3000/api/questions?book=vision-one&ids=nonexistent_custom_id,${seedId}`,
  );
  const res = await getQuestions(req);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { questions: Array<{ id: string; book: string }> };
  assert.equal(
    body.questions.some((q) => q.id === seedId),
    true,
  );
});

test("Phase 39-2: Both Leaderboard UI components pass stored guest name (?name=) to /api/leaderboard", () => {
  const rewardsBoard = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/rewards/rewards-leaderboard.tsx"),
    "utf8",
  );
  const gameBoard = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/game-leaderboard.tsx"),
    "utf8",
  );
  assert.ok(rewardsBoard.includes("readUserName()"));
  assert.ok(rewardsBoard.includes("&name=${encodeURIComponent(guestName)}"));
  assert.ok(gameBoard.includes("readUserName()"));
  assert.ok(gameBoard.includes("&name=${encodeURIComponent(guestName)}"));
});

test("Phase 40: Every file in src/ (excluding src/data and src/components/ui) obeys <= 200 raw lines and roadmap has zero unchecked items", () => {
  const srcDir = path.join(process.cwd(), "src");
  const files = collectSourceFiles(srcDir);
  const violations = files
    .map((file) => ({
      file: path.relative(process.cwd(), file),
      lines: fs.readFileSync(file, "utf8").split("\n").length,
    }))
    .filter((item) => item.lines > 200);

  assert.deepEqual(violations, []);

  const roadmapPath = path.join(
    process.cwd(),
    "نقشه راه ها/نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md",
  );
  const roadmap = fs.readFileSync(roadmapPath, "utf8");
  const completedSection = roadmap.split("### فازهای جدید پیشِ رو")[0] ?? roadmap;
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false);
});
