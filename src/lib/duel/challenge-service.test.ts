import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { NextRequest } from "next/server";
import { GET as getRoomEvents } from "@/app/api/duel/rooms/[code]/events/route";
import { POST as postRoomAction } from "@/app/api/duel/rooms/[code]/action/route";
import { createRoom, joinRoom } from "./room-engine";
import { resetDuelStoreForTests } from "./room-store";
import { createGhostChallenge, lookupGhostChallenge } from "./challenge-service";
import { loadPersistedChallenges } from "./challenge-persistence";
import { createGhostRun, scoreOfflineRound } from "@/components/book/games/duel/offline-arena-engine";
import {
  collectVocabularySrsTargets,
  resolveAttemptLesson,
} from "@/components/book/games/duel/duel-transport-helpers";
import type { DuelServerQuestion } from "./room-types";

const SAMPLE_PACK: DuelServerQuestion[] = [
  { id: "q1", text: "Save means?", options: ["حفظ کردن", "رفتن"], answer: 0, lesson: 1, category: "vocabulary" },
  { id: "q2", text: "She ___ going.", options: ["is", "are"], answer: 0, lesson: 2, category: "grammar" },
  { id: "q3", text: "Protect means?", options: ["محافظت", "تخریب"], answer: 0, lesson: 1, category: "vocabulary" },
];

test("SSE events route rejects non-members with 403 and rematch route rejects unauthorized requests", async () => {
  resetDuelStoreForTests();
  const now = Date.now();
  const created = createRoom({
    name: "علی",
    config: { book: "vision-one", lesson: 1, category: "all", rounds: 3 },
    pack: SAMPLE_PACK,
    now,
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const { code, playerId: hostId } = created.data;
  const joined = joinRoom({ code, name: "سارا", now: now + 100 });
  assert.equal(joined.ok, true);
  if (!joined.ok) return;
  const guestId = joined.data.playerId;

  const intruderReq = new Request(`http://localhost/api/duel/rooms/${code}/events?playerId=p_intruder`);
  const intruderRes = await getRoomEvents(intruderReq, { params: Promise.resolve({ code }) });
  assert.equal(intruderRes.status, 403);

  const guestRematchReq = new NextRequest(`http://localhost/api/duel/rooms/${code}/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "rematch", playerId: guestId }),
  });
  const guestRematchRes = await postRoomAction(guestRematchReq, { params: Promise.resolve({ code }) });
  assert.equal(guestRematchRes.status, 403);

  const hostEarlyRematchReq = new NextRequest(`http://localhost/api/duel/rooms/${code}/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "rematch", playerId: hostId }),
  });
  const hostEarlyRes = await postRoomAction(hostEarlyRematchReq, { params: Promise.resolve({ code }) });
  assert.equal(hostEarlyRes.status, 409);
});

test("GhostChallenge persists atomically across simulated server restart and preserves questionDeltas", () => {
  const dir = mkdtempSync(join(tmpdir(), "vision-duel-p1-"));
  const file = join(dir, "duel-challenges.json");
  const prevEnv = process.env.VISIONONE_DUEL_CHALLENGES_PATH;
  process.env.VISIONONE_DUEL_CHALLENGES_PATH = file;
  try {
    resetDuelStoreForTests({ keepHydrationFlag: false });
    const now = 50_000;
    const res = createGhostChallenge({
      book: "vision-one",
      lesson: 1,
      category: "all",
      rounds: 3,
      creatorName: "زهرا",
      creatorScore: 28,
      creatorCorrect: 2,
      duration: 24,
      questionDeltas: [14, 0, 14, 99],
      questions: SAMPLE_PACK,
      now,
    });
    assert.equal(res.ok, true);
    if (!res.ok) return;
    assert.deepEqual(res.data.questionDeltas, [14, 0, 14]);
    assert.equal(loadPersistedChallenges(now + 1_000, file).length, 1);

    // Simulate server restart by wiping in-memory map and forcing re-hydration from disk
    resetDuelStoreForTests({ keepHydrationFlag: false });
    const reloaded = lookupGhostChallenge(res.data.id, now + 2_000);
    assert.ok(reloaded);
    assert.equal(reloaded.creatorName, "زهرا");
    assert.deepEqual(reloaded.questionDeltas, [14, 0, 14]);

    // Round-by-round ghost scoring uses real questionDeltas
    const run = createGhostRun("مهدی", reloaded, now + 3_000);
    run.myChoice = 0; run.myAnsweredAt = now + 4_000;
    const r0 = scoreOfflineRound(run);
    assert.equal(r0.scores.ghost_creator?.lastDelta, 14);
    assert.equal(r0.scores.ghost_creator?.lastCorrect, true);

    run.qIndex = 1; run.myChoice = 0; run.myAnsweredAt = now + 4_000;
    const r1 = scoreOfflineRound(run);
    assert.equal(r1.scores.ghost_creator?.lastDelta, 0);
    assert.equal(r1.scores.ghost_creator?.lastCorrect, false);

    // Legacy challenge without questionDeltas falls back cleanly to linear pace
    const legacy = createGhostRun("مهدی", { ...reloaded, questionDeltas: undefined }, now + 5_000);
    legacy.myChoice = 0; legacy.myAnsweredAt = now + 6_000;
    const lr0 = scoreOfflineRound(legacy);
    assert.equal(lr0.scores.ghost_creator?.score, Math.round((1 / 3) * 28));
  } finally {
    if (prevEnv === undefined) delete process.env.VISIONONE_DUEL_CHALLENGES_PATH;
    else process.env.VISIONONE_DUEL_CHALLENGES_PATH = prevEnv;
    resetDuelStoreForTests();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("SRS filter includes ONLY wrong vocabulary questions and resolveAttemptLesson preserves real lesson", () => {
  const targets = collectVocabularySrsTargets(SAMPLE_PACK, [1, 1, 0]);
  // q1 (vocab, wrong) -> included; q2 (grammar, wrong) -> EXCLUDED; q3 (vocab, right) -> excluded
  assert.deepEqual(targets, ["حفظ کردن"]);
  assert.equal(resolveAttemptLesson(2), 2);
  assert.equal(resolveAttemptLesson(-1), 0);
  assert.equal(resolveAttemptLesson(undefined), 0);
});

test("Phase 1 architectural line-count guardrails hold", () => {
  const limits: Array<[string, number]> = [
    ["src/lib/duel/challenge-persistence.ts", 100],
    ["src/lib/duel/room-store.ts", 190],
    ["src/lib/duel/room-presence.ts", 75],
    ["src/lib/duel/room-engine.ts", 195],
    ["src/lib/duel/room-engine.test.ts", 200],
    ["src/lib/duel/challenge-service.ts", 110],
    ["src/app/api/duel/rooms/[code]/events/route.ts", 115],
    ["src/app/api/duel/rooms/[code]/action/route.ts", 105],
    ["src/app/api/duel/challenges/route.ts", 85],
    ["src/components/book/games/duel/offline-arena-engine.ts", 155],
    ["src/components/book/games/duel/duel-transport-helpers.ts", 190],
    ["src/components/book/games/duel/use-duel-share.ts", 115],
    ["src/components/book/games/duel/use-duel-transport.ts", 170],
  ];
  for (const [rel, maxLines] of limits) {
    const lines = readFileSync(resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= maxLines, `${rel} has ${lines} lines (limit ${maxLines})`);
  }
});
