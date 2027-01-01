import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { db } from "./db";
import { OFFLINE_QUEUE_KEY } from "./offline-queue";
import { collectBackup, parseBackup, restoreBackup } from "./progress-backup";
import { GET as getAttempts } from "../app/api/attempts/route";
import { buildLeaderboard, resolveLeaderboardWithUsers } from "../app/api/attempts/attempts-analytics";
import { parseAttemptRows } from "../app/api/import/import-parsers";

test("Phase 73.1 & 73.2: progress-backup excludes OFFLINE_QUEUE_KEY in collectBackup/parseBackup/restoreBackup and account-sync queues 5xx on pushSnapshot", () => {
  const store = new Map<string, string>();
  const prevStorage = (globalThis as { localStorage?: Storage }).localStorage;
  (globalThis as { localStorage?: unknown }).localStorage = {
    get length() {
      return store.size;
    },
    key(idx: number) {
      return [...store.keys()][idx] ?? null;
    },
    getItem(k: string) {
      return store.has(k) ? store.get(k)! : null;
    },
    setItem(k: string, v: string) {
      store.set(k, String(v));
    },
    removeItem(k: string) {
      store.delete(k);
    },
    clear() {
      store.clear();
    },
  };

  try {
    store.set("visionone:learned:vision-one", JSON.stringify(["w1", "w2"]));
    store.set(OFFLINE_QUEUE_KEY, JSON.stringify([{ id: "q1", url: "/api/progress", method: "PUT", body: {} }]));

    const backup = collectBackup();
    assert.equal(OFFLINE_QUEUE_KEY in backup.data, false);
    assert.ok("visionone:learned:vision-one" in backup.data);

    const parsed = parseBackup(
      JSON.stringify({
        app: "vision-one",
        version: 2,
        exportedAt: new Date().toISOString(),
        data: {
          "visionone:learned:vision-one": JSON.stringify(["w2", "w3"]),
          [OFFLINE_QUEUE_KEY]: JSON.stringify([{ id: "stale" }]),
        },
      }),
    );
    assert.equal(parsed.ok, true);
    assert.equal(OFFLINE_QUEUE_KEY in parsed.entries, false);

    const restoredCount = restoreBackup({
      "visionone:learned:vision-one": JSON.stringify(["w3", "w4"]),
      [OFFLINE_QUEUE_KEY]: JSON.stringify([{ id: "hijack" }]),
    });
    assert.equal(restoredCount, 1);
    assert.deepEqual(
      JSON.parse(store.get("visionone:learned:vision-one") ?? "[]"),
      ["w3", "w4", "w1", "w2"],
    );
    assert.deepEqual(
      JSON.parse(store.get(OFFLINE_QUEUE_KEY) ?? "[]"),
      [{ id: "q1", url: "/api/progress", method: "PUT", body: {} }],
    );
  } finally {
    if (prevStorage === undefined) {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    } else {
      (globalThis as { localStorage?: Storage }).localStorage = prevStorage;
    }
  }

  const syncSrc = fs.readFileSync(path.join(process.cwd(), "src/lib/account-sync.ts"), "utf8");
  assert.ok(syncSrc.includes("if (res.status >= 500)"));
  assert.ok(syncSrc.includes('window.dispatchEvent(new CustomEvent("visionone:game-data"))'));
});

test("Phase 74.1 & 74.2: GET /api/attempts resolves userId-linked null-name attempts in leaderboard, and parseAttemptRows serializes object detail + applies fallbackName", async () => {
  const parsed = parseAttemptRows(
    [
      {
        book: "  VISION-ONE ",
        category: "VOCABULARY",
        lesson: 2,
        total: 10,
        correct: 9,
        duration: 35,
        name: "",
        detail: [{ id: "q1", chosen: 1, answer: 0 }],
      },
    ],
    "  sara_session  ",
  );
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0]?.name, "sara_session");
  assert.equal(parsed[0]?.detail, JSON.stringify([{ id: "q1", chosen: 1, answer: 0 }]));

  const username = `p74_leader_${Date.now()}`;
  const user = await db.user.create({
    data: { username, pinHash: "pin-p74" },
  });
  const attempt = await db.attempt.create({
    data: {
      book: "collocations",
      category: "vocabulary",
      lesson: 1,
      total: 10,
      correct: 10,
      duration: 20,
      name: null,
      userId: user.id,
    },
  });

  try {
    const resolved = await resolveLeaderboardWithUsers([
      {
        name: null,
        userId: user.id,
        total: 10,
        correct: 10,
        createdAt: new Date(),
      },
    ]);
    assert.equal(resolved.length, 1);
    assert.equal(resolved[0]?.name, username);
    assert.equal(resolved[0]?.best, 100);

    const direct = buildLeaderboard(
      [{ name: null, userId: user.id, total: 10, correct: 8, createdAt: new Date() }],
      new Map([[user.id, username]]),
    );
    assert.equal(direct[0]?.name, username);

    const res = await getAttempts(
      new NextRequest("http://localhost:3000/api/attempts?book=collocations", {
        headers: { "x-forwarded-for": "10.74.1.1" },
      }),
    );
    assert.equal(res.status, 200);
    const body = (await res.json()) as { leaderboard: Array<{ name: string; best: number }> };
    assert.ok(body.leaderboard.some((r) => r.name === username && r.best === 100));
  } finally {
    await db.attempt.delete({ where: { id: attempt.id } }).catch(() => null);
    await db.user.delete({ where: { id: user.id } }).catch(() => null);
  }
});
