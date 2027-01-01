import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { parseDeepLink } from "@/lib/deep-link";
import { formatDuelRoomCodeFa } from "@/components/book/games/duel/duel-formatters";
import {
  collectVocabularySrsTargets,
  resolveAttemptLesson,
} from "@/components/book/games/duel/duel-transport-helpers";
import {
  createGhostChallenge,
  createRoom,
  joinRoom,
  lookupGhostChallenge,
  requestRematch,
  setPlayerConnected,
  startRoom,
  submitAnswer,
} from "@/lib/duel/room-engine";
import { resetDuelStoreForTests } from "@/lib/duel/room-store";
import { GET as sseGet } from "@/app/api/duel/rooms/[code]/events/route";
import { POST as actionPost } from "@/app/api/duel/rooms/[code]/action/route";
import type { DuelServerQuestion } from "@/lib/duel/room-types";

const ROOT = process.cwd();
const EMOJI_RE = /\p{Extended_Pictographic}/u;

const SAMPLE_PACK: DuelServerQuestion[] = [
  { id: "q1", text: "Choose the synonym of rapid.", options: ["fast", "slow", "calm", "late"], answer: 0, lesson: 2, category: "vocabulary" },
  { id: "q2", text: "She ___ to school every day.", options: ["go", "goes", "going", "gone"], answer: 1, lesson: 2, category: "grammar" },
];

test("Gen2 DeepLink parses ?duel= and ?challenge= cleanly", () => {
  const duelLink = parseDeepLink("?book=vision-one&view=games&duel=3940");
  assert.equal(duelLink.book, "vision-one");
  assert.equal(duelLink.view, "games");
  assert.equal(duelLink.duel, "3940");

  const chLink = parseDeepLink("?book=vision-one&view=games&challenge=ab12cd");
  assert.equal(chLink.book, "vision-one");
  assert.equal(chLink.challenge, "AB12CD");
});

test("Gen2 room code formatter converts digits without thousands separator", () => {
  assert.equal(formatDuelRoomCodeFa("3940"), "۳۹۴۰");
  assert.equal(formatDuelRoomCodeFa("0123"), "۰۱۲۳");
  assert.equal(formatDuelRoomCodeFa("9005").includes("٬"), false);
});

test("Gen2 SSE membership guard, rematch authorization, and disconnect reveal trigger", async () => {
  resetDuelStoreForTests();
  const now = Date.now();
  const created = createRoom({
    name: "سارا",
    config: { bookId: "vision-one", lesson: 2, category: "all", rounds: 2 },
    pack: SAMPLE_PACK,
    now,
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const { code, playerId: p1 } = created.data;

  const joined = joinRoom({ code, name: "امیر", now: now + 500 });
  assert.equal(joined.ok, true);
  if (!joined.ok) return;
  const p2 = joined.data.playerId;

  // Non-member SSE rejected with 403
  const sseRes = await sseGet(
    new NextRequest(`http://localhost:3000/api/duel/rooms/${code}/events?playerId=intruder`),
    { params: Promise.resolve({ code }) },
  );
  assert.equal(sseRes.status, 403);

  // Start room -> p1 answers -> p2 disconnects -> immediate reveal
  const started = startRoom({ code, playerId: p1, scheduleTimers: false, now: now + 1000 });
  assert.equal(started.ok, true);
  const ans = submitAnswer({ code, playerId: p1, choice: 0, scheduleTimers: false, now: now + 1500 });
  assert.equal(ans.ok, true);
  if (ans.ok) assert.equal(ans.data.revealed, false);

  setPlayerConnected(code, p2, false, now + 2000, false);
  const afterDisconnect = submitAnswer({ code, playerId: p2, choice: 0, scheduleTimers: false, now: now + 2500 });
  assert.equal(afterDisconnect.ok, false);

  // Rematch rejected while not finished or by non-host
  const rematchRes = await actionPost(
    new NextRequest(`http://localhost:3000/api/duel/rooms/${code}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "rematch", playerId: p2 }),
    }),
    { params: Promise.resolve({ code }) },
  );
  assert.equal(rematchRes.status, 403);
  const directRematch = requestRematch({ code, playerId: p1, freshPack: SAMPLE_PACK, scheduleTimers: false });
  assert.equal(directRematch.ok, false);
});

test("Gen2 GhostChallenge persists across simulated restart with questionDeltas", () => {
  const prevFile = process.env.VISIONONE_DUEL_CHALLENGES_PATH;
  const tmpFile = path.join(ROOT, ".tmp-duel-gen2-challenges.json");
  process.env.VISIONONE_DUEL_CHALLENGES_PATH = tmpFile;
  try {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    resetDuelStoreForTests({ keepHydrationFlag: false });
    const now = Date.now();
    const created = createGhostChallenge({
      book: "vision-one",
      lesson: 2,
      category: "all",
      rounds: SAMPLE_PACK.length,
      creatorName: "سارا",
      creatorScore: 28,
      creatorCorrect: 2,
      duration: 15,
      questions: SAMPLE_PACK,
      questionDeltas: [15, 13],
      now,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;
    assert.deepEqual(created.data.questionDeltas, [15, 13]);

    // Simulate cold server restart
    resetDuelStoreForTests({ keepHydrationFlag: false });
    const loaded = lookupGhostChallenge(created.data.id, now + 5_000);
    assert.ok(loaded, "Persisted GhostChallenge should hydrate after cold restart");
    assert.equal(loaded.creatorName, "سارا");
    assert.deepEqual(loaded.questionDeltas, [15, 13]);
  } finally {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    if (prevFile === undefined) delete process.env.VISIONONE_DUEL_CHALLENGES_PATH;
    else process.env.VISIONONE_DUEL_CHALLENGES_PATH = prevFile;
    resetDuelStoreForTests();
  }
});

test("Gen2 SRS filter includes ONLY wrong vocabulary answers and preserves real lesson", () => {
  const targets = collectVocabularySrsTargets(SAMPLE_PACK, [1, 0]); // both wrong: q1=vocab, q2=grammar
  assert.deepEqual(targets, ["fast"]);
  assert.equal(resolveAttemptLesson(2), 2);
  assert.equal(resolveAttemptLesson(-1), 0);
});

test("Gen2 architectural & Zero-Pill visual lock across ALL duel ecosystem files", () => {
  assert.equal(
    fs.existsSync(path.join(ROOT, "src/components/book/games/duel/arena-setup-lobby.tsx")),
    false,
    "Dead arena-setup-lobby.tsx must remain deleted",
  );

  const duelDirs = [
    path.join(ROOT, "src/components/book/games/duel"),
    path.join(ROOT, "src/lib/duel"),
  ];
  const files: string[] = [path.join(ROOT, "src/components/book/games/duel-game.tsx")];
  for (const dir of duelDirs) {
    for (const entry of fs.readdirSync(dir)) {
      if ((entry.endsWith(".ts") || entry.endsWith(".tsx")) && !entry.endsWith(".test.ts")) {
        files.push(path.join(dir, entry));
      }
    }
  }

  for (const abs of files) {
    const rel = path.relative(ROOT, abs);
    const src = fs.readFileSync(abs, "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= 185, `${rel} exceeded 185-line ceiling (${lines} lines)`);
    assert.equal(src.includes("<Badge"), false, `${rel} must not use static <Badge> pills`);
    assert.equal(src.includes("violet-"), false, `${rel} must not use non-native violet-* classes`);
    assert.equal(/text-\[10(\.5)?px\]/.test(src), false, `${rel} must not use sub-11px font sizes`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} must not contain raw Unicode emojis`);
    assert.equal(src.includes("آمارت"), false, `${rel} must not contain آمارت typo`);
    assert.equal(src.includes("(Tabletop)"), false, `${rel} must not contain English (Tabletop)`);
    assert.equal(src.includes("دوئل سرعتی"), false, `${rel} must not contain legacy دوئل سرعتی`);
  }
});
