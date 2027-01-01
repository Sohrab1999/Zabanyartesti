import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { VALID_CHALLENGE_CATEGORIES } from "../app/api/class/_lib/challenge-service";
import { CHALLENGE_GAMES } from "../components/book/class/use-class-challenge";
import { LEADERBOARD_GAMES } from "../components/book/games/leaderboard-helpers";
import {
  ensureNotes,
  getCachedNotesState,
  persistWordNote,
} from "../hooks/use-word-notes";
import { OFFLINE_QUEUE_KEY } from "./offline-queue";

test("Launch Readiness v22 (Phase 81 & 82): LEADERBOARD_GAMES has 22 games matching CHALLENGE_GAMES, and leaderboard UI covers rank > rows.length, rank === 0, isMe highlight, and event listeners", () => {
  assert.equal(LEADERBOARD_GAMES.length, 22);
  assert.equal(CHALLENGE_GAMES.length, 22);
  assert.equal(VALID_CHALLENGE_CATEGORIES.length, 22);

  const leaderboardKeys = LEADERBOARD_GAMES.map((g) => g.key);
  const challengeKeys = CHALLENGE_GAMES.map((g) => g.key);
  assert.deepEqual(leaderboardKeys, challengeKeys);
  assert.deepEqual([...leaderboardKeys].sort(), [...VALID_CHALLENGE_CATEGORIES].sort());

  const leaderboardRowsSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/games/leaderboard-rows.tsx"),
    "utf8",
  );
  assert.ok(leaderboardRowsSrc.includes("board.me.rank === 0 || board.me.rank > board.rows.length"));
  assert.ok(leaderboardRowsSrc.includes("خارج از ۱۰ برتر"));

  const gameLeaderboardSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/game-leaderboard.tsx"),
    "utf8",
  );
  assert.ok(gameLeaderboardSrc.includes('addEventListener("visionone:game-data"'));
  assert.ok(gameLeaderboardSrc.includes('addEventListener("storage"'));

  const rewardsLeaderboardSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/rewards/rewards-leaderboard.tsx"),
    "utf8",
  );
  assert.ok(rewardsLeaderboardSrc.includes("board.me.rank > 0"));
  assert.ok(rewardsLeaderboardSrc.includes("هنوز این هفته امتیازی ثبت نکرده‌ای"));
  assert.ok(rewardsLeaderboardSrc.includes("board.me.rank === rank"));
  assert.ok(rewardsLeaderboardSrc.includes("جای تو"));
  assert.ok(rewardsLeaderboardSrc.includes('addEventListener("visionone:game-data"'));
  assert.ok(rewardsLeaderboardSrc.includes('addEventListener("storage"'));
});

test("Launch Readiness v22 (Phase 83 & 84): use-word-notes normalizes bookId, initializes cache when st is absent, enqueues offline on 5xx/network failure, and all src/ files obey <= 200 raw lines", async () => {
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  const prevStorage = (globalThis as { localStorage?: unknown }).localStorage;
  const prevNavigator = (globalThis as { navigator?: unknown }).navigator;
  const prevFetch = globalThis.fetch;

  const mockStorage = {
    get length() { return store.size; },
    key(i: number) { return Array.from(store.keys())[i] ?? null; },
    getItem(k: string) { return store.get(k) ?? null; },
    setItem(k: string, v: string) { store.set(k, String(v)); },
    removeItem(k: string) { store.delete(k); },
    clear() { store.clear(); },
  };

  Object.defineProperty(globalThis, "localStorage", { value: mockStorage, configurable: true });
  Object.defineProperty(globalThis, "navigator", { value: { onLine: true }, configurable: true });
  Object.defineProperty(globalThis, "window", {
    value: {
      localStorage: mockStorage,
      addEventListener() {},
      dispatchEvent() { return true; },
    },
    configurable: true,
  });

  try {
    ensureNotes("  VISION-ONE  ", false);
    const guestState = getCachedNotesState("vision-one");
    assert.equal(guestState?.status, "guest");

    globalThis.fetch = (async () => new Response("Bad Gateway", { status: 502 })) as typeof fetch;
    const saved502 = await persistWordNote("  GRADE-11 ", "  Abandon  ", "  ترک کردن  ");
    assert.equal(saved502, true);

    const cached11 = getCachedNotesState("grade-11");
    assert.equal(cached11?.status, "ready");
    assert.equal(cached11?.rows.get("abandon")?.note, "ترک کردن");

    globalThis.fetch = (async () => {
      throw new Error("Network unreachable");
    }) as typeof fetch;
    const savedNetErr = await persistWordNote("  HILL-ADV ", "  Endure ", "  تحمل کردن  ");
    assert.equal(savedNetErr, true);

    const cachedHill = getCachedNotesState("hill-adv");
    assert.equal(cachedHill?.status, "ready");
    assert.equal(cachedHill?.rows.get("endure")?.note, "تحمل کردن");

    const queued = JSON.parse(store.get(OFFLINE_QUEUE_KEY) ?? "[]") as Array<{
      url: string;
      method: string;
      body: { book: string; word: string; note: string };
    }>;
    const noteItems = queued.filter((q) => q.url === "/api/notes" && q.method === "PUT");
    assert.equal(noteItems.length, 2);
    assert.deepEqual(noteItems[0]?.body, { book: "grade-11", word: "abandon", note: "ترک کردن" });
    assert.deepEqual(noteItems[1]?.body, { book: "hill-adv", word: "endure", note: "تحمل کردن" });
  } finally {
    globalThis.fetch = prevFetch;
    Object.defineProperty(globalThis, "window", { value: prevWindow, configurable: true });
    Object.defineProperty(globalThis, "localStorage", { value: prevStorage, configurable: true });
    Object.defineProperty(globalThis, "navigator", { value: prevNavigator, configurable: true });
  }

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
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false, "Expected all roadmap checkboxes through Phase 84 to be checked [x]");
});
