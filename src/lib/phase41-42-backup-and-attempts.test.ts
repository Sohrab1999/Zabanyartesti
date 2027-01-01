import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { mergeProgressValue } from "./account-sync-merge";
import { restoreBackup } from "./progress-backup";
import { MAX_PROGRESS as EXPORT_MAX_PROGRESS } from "../app/api/export/route";
import { mergeImportedReviewStateRows } from "../app/api/import/route";
import { buildLeaderboard } from "../app/api/attempts/attempts-analytics";
import { GET as getAttempts, POST as postAttempt } from "../app/api/attempts/route";
import { db } from "./db";

test("Phase 41-1: mergeProgressValue and restoreBackup merge localStorage collections, counters, and SRS cards without regression, and /api/export supports 3000 keys", () => {
  assert.equal(EXPORT_MAX_PROGRESS, 3000);

  const srsServer = JSON.stringify({
    abandon: { ease: 2.5, interval: 1, reps: 1, lapses: 0, streak: 1, dueAt: 1_700_000_000_000, lastGrade: 1 },
  });
  const srsLocal = JSON.stringify({
    abandon: { ease: 2.6, interval: 14, reps: 5, lapses: 1, streak: 5, dueAt: 1_800_000_000_000, lastGrade: 2 },
    keen: { ease: 2.5, interval: 3, reps: 2, lapses: 0, streak: 2, dueAt: 1_750_000_000_000, lastGrade: 2 },
  });
  const mergedSrs = JSON.parse(mergeProgressValue("visionone:book:vision-one:srs", srsServer, srsLocal)) as Record<
    string,
    { reps: number; interval: number; lapses: number; streak: number }
  >;
  assert.equal(mergedSrs.abandon?.reps, 5);
  assert.equal(mergedSrs.abandon?.interval, 14);
  assert.equal(mergedSrs.keen?.reps, 2);

  const store = new Map<string, string>([
    ["visionone:learned:vision-one", JSON.stringify(["abandon", "keen"])],
    ["visionone:streak", "18"],
    ["visionone:book:vision-one:srs", srsLocal],
  ]);
  const prevStorage = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    },
  });
  try {
    const written = restoreBackup({
      "visionone:learned:vision-one": JSON.stringify(["keen", "oath"]),
      "visionone:streak": "6",
      "visionone:book:vision-one:srs": srsServer,
    });
    assert.equal(written, 3);
    assert.deepEqual(JSON.parse(store.get("visionone:learned:vision-one")!), ["keen", "oath", "abandon"]);
    assert.equal(store.get("visionone:streak"), "18");
    const restoredSrs = JSON.parse(store.get("visionone:book:vision-one:srs")!) as Record<string, { reps: number }>;
    assert.equal(restoredSrs.abandon?.reps, 5);
    assert.equal(restoredSrs.keen?.reps, 2);
  } finally {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: prevStorage });
  }
});

test("Phase 41-2: mergeImportedReviewStateRows protects server SRS cards with higher reps from older backup overwrites", () => {
  const existingServer = [
    {
      book: "vision-one",
      cardKey: "abandon",
      cardType: "word",
      chapter: 1,
      ease: 2.6,
      interval: 21,
      reps: 6,
      lapses: 1,
      streak: 6,
      dueAt: new Date(1_900_000_000_000),
      lastGrade: 2,
    },
  ];
  const incomingBackup = [
    {
      book: "vision-one",
      cardKey: "abandon",
      cardType: "word",
      chapter: 1,
      ease: 2.3,
      interval: 1,
      reps: 2,
      lapses: 2,
      streak: 1,
      dueAt: new Date(1_700_000_000_000),
      lastGrade: 1,
    },
  ];

  const merged = mergeImportedReviewStateRows(existingServer, incomingBackup);
  assert.equal(merged.length, 1);
  assert.equal(merged[0]?.reps, 6);
  assert.equal(merged[0]?.interval, 21);
  assert.equal(merged[0]?.lapses, 2);
  assert.equal(merged[0]?.streak, 6);
});

test("Phase 42-1: buildLeaderboard merges case-insensitive & multi-space names, and /api/attempts sanitizes blank names and category", async () => {
  const leaders = buildLeaderboard([
    { name: "  ali   ahmadi ", total: 10, correct: 8, createdAt: new Date("2026-01-01T10:00:00Z") },
    { name: "Ali Ahmadi", total: 10, correct: 10, createdAt: new Date("2026-01-02T10:00:00Z") },
    { name: "   ", total: 5, correct: 5, createdAt: new Date("2026-01-03T10:00:00Z") },
  ]);
  assert.equal(leaders.length, 1);
  assert.equal(leaders[0]?.name, "Ali Ahmadi");
  assert.equal(leaders[0]?.quizzes, 2);
  assert.equal(leaders[0]?.answered, 20);
  assert.equal(leaders[0]?.accuracy, 90);
  assert.equal(leaders[0]?.best, 100);

  const postReq = new NextRequest("http://localhost:3000/api/attempts", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "10.42.1.1" },
    body: JSON.stringify({
      book: "vision-one",
      category: "  Flappy-Quiz  ",
      lesson: 1,
      total: 10,
      correct: 9,
      duration: 20,
      name: "    ",
    }),
  });
  const postRes = await postAttempt(postReq);
  assert.equal(postRes.status, 200);
  const { id } = (await postRes.json()) as { ok: boolean; id: string };

  try {
    const saved = await db.attempt.findUnique({ where: { id } });
    assert.equal(saved?.name, null);
    assert.equal(saved?.category, "flappy-quiz");

    const getRes = await getAttempts(new NextRequest("http://localhost:3000/api/attempts?book=vision-one"));
    assert.equal(getRes.status, 200);
  } finally {
    await db.attempt.delete({ where: { id } });
  }

  for (const rel of [
    "src/lib/account-sync-merge.ts",
    "src/lib/progress-backup.ts",
    "src/app/api/export/route.ts",
    "src/app/api/import/route.ts",
    "src/app/api/attempts/attempts-analytics.ts",
    "src/app/api/attempts/route.ts",
  ]) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 raw lines, got ${lines}`);
  }
});
