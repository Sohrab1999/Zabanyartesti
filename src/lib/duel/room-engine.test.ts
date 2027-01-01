import test from "node:test";
import assert from "node:assert/strict";
import type { QuizQuestionSeed } from "@/data/types";
import { buildDuelPackFromSeeds } from "./pack-generator";
import {
  advanceRevealForTests,
  computeSpeedBonus,
  createGhostChallenge,
  createRoom,
  getRoomSnapshotForRejoin,
  joinRoom,
  leaveRoom,
  lookupGhostChallenge,
  requestRematch,
  setPlayerConnected,
  startRoom,
  submitAnswer,
  validateRematchRequest,
} from "./room-engine";
import { getRoom, getRoomCount, MAX_ROOMS, resetDuelStoreForTests, subscribeRoom } from "./room-store";
import type { DuelRoomConfig, DuelSseEvent } from "./room-types";

const SAMPLE_SEEDS: QuizQuestionSeed[] = Array.from({ length: 12 }, (_, i) => ({
  lesson: i < 6 ? 1 : 2,
  scope: "lesson",
  level: "medium",
  category: i % 2 === 0 ? "vocabulary" : "grammar",
  text: `Sample question number ${i + 1} for duel test`,
  options: [`OptA-${i}`, `OptB-${i}`, `OptC-${i}`, `OptD-${i}`],
  answer: i % 4,
}));

const BASE_CFG: DuelRoomConfig = {
  book: "vision-one",
  lesson: -1,
  category: "all",
  rounds: 3,
};

test("full online duel lifecycle: create -> join -> start -> answer -> reveal -> finish -> fresh rematch", () => {
  resetDuelStoreForTests();
  const pack1 = buildDuelPackFromSeeds(SAMPLE_SEEDS, { lesson: -1, category: "all", rounds: 3 });
  assert.equal(pack1.length, 3);

  const created = createRoom({ name: "سارا", config: BASE_CFG, pack: pack1, now: 1_000 });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const { code, playerId: hostId } = created.data;
  assert.match(code, /^\d{4}$/);

  const events: DuelSseEvent[] = [];
  const unsub = subscribeRoom(code, hostId, (ev) => events.push(ev));

  const joined = joinRoom({ code, name: "علی", now: 2_000 });
  assert.equal(joined.ok, true);
  if (!joined.ok) return;
  const guestId = joined.data.playerId;

  // اتاق پر شده — بازیکن سوم باید رد شود
  const third = joinRoom({ code, name: "رضا", now: 2_500 });
  assert.equal(third.ok, false);

  const started = startRoom({ code, playerId: hostId, scheduleTimers: false, now: 3_000 });
  assert.equal(started.ok, true);

  // هر ۳ سؤال را پاسخ می‌دهیم: میزبان سریع‌تر درست می‌زند، مهمان غلط می‌زند
  for (let i = 0; i < 3; i++) {
    const room = getRoom(code)!;
    const correctAns = room.pack[i]!.answer;
    const wrongAns = (correctAns + 1) % 4;
    const r1 = submitAnswer({ code, playerId: hostId, choice: correctAns, scheduleTimers: false, now: 3_500 + i * 5_000 });
    assert.equal(r1.ok, true);
    const r2 = submitAnswer({ code, playerId: guestId, choice: wrongAns, scheduleTimers: false, now: 4_500 + i * 5_000 });
    assert.equal(r2.ok, true);
    if (r2.ok) assert.equal(r2.data.revealed, true);
    advanceRevealForTests(code, 6_000 + i * 5_000);
  }

  const endSnap = getRoomSnapshotForRejoin(code, 20_000);
  assert.ok(endSnap);
  assert.equal(endSnap.phase, "finished");
  assert.ok(endSnap.finished);
  assert.equal(endSnap.finished.packSummary.length, 3);
  const hostFinal = endSnap.finished.finalScores.find((p) => p.id === hostId)!;
  const guestFinal = endSnap.finished.finalScores.find((p) => p.id === guestId)!;
  assert.equal(hostFinal.correct, 3);
  assert.ok(hostFinal.score >= 30);
  assert.equal(guestFinal.score, 0);

  // Rematch باید سؤالات کاملاً تازه تولید کند و پیام روشن بفرستد
  const prevTexts = pack1.map((q) => q.text);
  const pack2 = buildDuelPackFromSeeds(SAMPLE_SEEDS, {
    lesson: -1,
    category: "all",
    rounds: 3,
    excludeTexts: prevTexts,
  });
  for (const q of pack2) {
    assert.equal(prevTexts.includes(q.text), false, "rematch must exclude previous round questions");
  }

  const rematch = requestRematch({ code, playerId: hostId, freshPack: pack2, scheduleTimers: false, now: 25_000 });
  assert.equal(rematch.ok, true);
  if (rematch.ok) {
    assert.equal(rematch.data.phase, "playing");
    assert.equal(rematch.data.notice, "دور جدید با سؤالات تازه شروع شد!");
    assert.equal(rematch.data.players[0]!.score, 0);
  }
  assert.ok(events.some((e) => e.type === "finished"));
  unsub();
});

test("disconnect, rejoin snapshot recovery, and host transfer on leave", () => {
  resetDuelStoreForTests();
  const pack = buildDuelPackFromSeeds(SAMPLE_SEEDS, { lesson: 1, category: "vocabulary", rounds: 3 });
  const created = createRoom({ name: "مریم", config: BASE_CFG, pack, now: 1_000 });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const { code, playerId: p1 } = created.data;
  const joined = joinRoom({ code, name: "نیما", now: 1_500 });
  assert.equal(joined.ok, true);
  if (!joined.ok) return;
  const p2 = joined.data.playerId;

  setPlayerConnected(code, p2, false, 2_000);
  const snap1 = getRoomSnapshotForRejoin(code, 2_100);
  assert.equal(snap1?.players.find((p) => p.id === p2)?.connected, false);

  setPlayerConnected(code, p2, true, 2_500);
  const snap2 = getRoomSnapshotForRejoin(code, 2_600);
  assert.equal(snap2?.players.find((p) => p.id === p2)?.connected, true);

  leaveRoom(code, p1, 3_000);
  const snap3 = getRoomSnapshotForRejoin(code, 3_100);
  assert.equal(snap3?.hostId, p2);
});

test("speed bonus bounds and Ghost Challenge creation/lookup", () => {
  resetDuelStoreForTests();
  assert.equal(computeSpeedBonus(0, 15_000), 5);
  assert.equal(computeSpeedBonus(15_000, 15_000), 0);
  assert.equal(computeSpeedBonus(20_000, 15_000), 0);

  const pack = buildDuelPackFromSeeds(SAMPLE_SEEDS, { lesson: 2, category: "all", rounds: 3 });
  const res = createGhostChallenge({
    book: "vision-one",
    lesson: 2,
    category: "all",
    rounds: 3,
    creatorName: "کیان",
    creatorScore: 42,
    creatorCorrect: 3,
    duration: 28,
    questions: pack.map(({ id, text, options, answer }) => ({ id, text, options, answer })),
    now: 10_000,
  });
  assert.equal(res.ok, true);
  if (!res.ok) return;

  const found = lookupGhostChallenge(res.data.id.toLowerCase(), 11_000);
  assert.ok(found);
  assert.equal(found.creatorName, "کیان");
  assert.equal(found.creatorScore, 42);
  assert.equal(found.questions.length, 3);
});

test("Phase 1.1: disconnect triggers immediate reveal, rematch enforces guards, MAX_ROOMS caps store", () => {
  resetDuelStoreForTests();
  const pack = buildDuelPackFromSeeds(SAMPLE_SEEDS, { lesson: -1, category: "all", rounds: 2 });
  const c = createRoom({ name: "میزبان", config: { ...BASE_CFG, rounds: 2 }, pack, now: 1_000 });
  assert.equal(c.ok, true);
  if (!c.ok) return;
  const { code, playerId: hostId } = c.data;
  const j = joinRoom({ code, name: "مهمان", now: 1_100 });
  assert.equal(j.ok, true);
  if (!j.ok) return;
  const guestId = j.data.playerId;

  const remLobby = validateRematchRequest(code, hostId);
  assert.equal(remLobby.ok ? 200 : remLobby.status, 409);
  const remGuest = validateRematchRequest(code, guestId);
  assert.equal(remGuest.ok ? 200 : remGuest.status, 403);

  startRoom({ code, playerId: hostId, scheduleTimers: false, now: 1_200 });
  const ans = submitAnswer({ code, playerId: hostId, choice: 0, scheduleTimers: false, now: 1_500 });
  assert.equal(ans.ok && ans.data.revealed, false);

  setPlayerConnected(code, guestId, false, 1_800, false);
  assert.ok(getRoomSnapshotForRejoin(code, 1_900)?.reveal);

  resetDuelStoreForTests();
  for (let i = 0; i < MAX_ROOMS + 10; i++) {
    createRoom({ name: `P${i}`, config: BASE_CFG, pack, now: 10_000 + i * 10 });
  }
  assert.equal(getRoomCount(), MAX_ROOMS);
});
