import type {
  DuelEngineResult,
  DuelRoomConfig,
  DuelRoomInternal,
  DuelRoomSnapshot,
  DuelServerQuestion,
} from "./room-types";
import {
  broadcastRoom,
  buildRoomSnapshot,
  generateRoomCode,
  getRoom,
  makePlayerId,
  pruneExpiredRooms,
  setRoom,
} from "./room-store";
import {
  advanceOrFinish,
  computeSpeedBonus,
  emitQuestion,
  revealCurrentQuestion,
} from "./room-round-flow";
import {
  leaveRoom as leaveRoomRaw,
  setPlayerConnected as setPlayerConnectedRaw,
} from "./room-presence";
import { sanitizePlayerName } from "./challenge-service";

export { createGhostChallenge, lookupGhostChallenge, sanitizePlayerName } from "./challenge-service";
export { getRoomSnapshotForRejoin } from "./room-presence";
export { computeSpeedBonus, revealCurrentQuestion };

export function createRoom(input: {
  name: string;
  config: DuelRoomConfig;
  pack: DuelServerQuestion[];
  now?: number;
}): DuelEngineResult<{ code: string; playerId: string; snapshot: DuelRoomSnapshot }> {
  const now = input.now ?? Date.now();
  pruneExpiredRooms(now);
  if (input.pack.length === 0) return { ok: false, error: "برای این کتاب سؤال کافی پیدا نشد", status: 400 };
  const code = generateRoomCode();
  const playerId = makePlayerId();
  const room: DuelRoomInternal = {
    code, phase: "lobby", hostId: playerId, config: input.config,
    players: [{ id: playerId, name: sanitizePlayerName(input.name), score: 0, correct: 0, lastDelta: 0, lastCorrect: false, connected: true }],
    pack: input.pack, previousTexts: [], qIndex: 0, qStartedAt: 0, qEndsAt: 0, matchStartedAt: 0,
    answers: {}, reveal: null, finished: null, notice: null, updatedAt: now, timer: null,
  };
  setRoom(room, now);
  return { ok: true, data: { code, playerId, snapshot: buildRoomSnapshot(room, now) } };
}

export function joinRoom(input: {
  code: string;
  name: string;
  now?: number;
}): DuelEngineResult<{ playerId: string; snapshot: DuelRoomSnapshot }> {
  const now = input.now ?? Date.now();
  pruneExpiredRooms(now);
  const room = getRoom(input.code);
  if (!room) return { ok: false, error: "اتاقی با این کد پیدا نشد یا منقضی شده است", status: 404 };
  if (room.phase !== "lobby") return { ok: false, error: "مسابقهٔ این اتاق شروع شده است", status: 409 };
  if (room.players.length >= 2) return { ok: false, error: "ظرفیت اتاق تکمیل است", status: 409 };

  const playerId = makePlayerId();
  room.players.push({ id: playerId, name: sanitizePlayerName(input.name), score: 0, correct: 0, lastDelta: 0, lastCorrect: false, connected: true });
  room.notice = null;
  room.updatedAt = now;
  const snapshot = buildRoomSnapshot(room, now);
  broadcastRoom(room.code, { type: "room_update", payload: snapshot });
  return { ok: true, data: { playerId, snapshot } };
}

export function startRoom(input: {
  code: string;
  playerId: string;
  scheduleTimers?: boolean;
  now?: number;
}): DuelEngineResult<DuelRoomSnapshot> {
  const now = input.now ?? Date.now();
  const room = getRoom(input.code);
  if (!room) return { ok: false, error: "اتاق پیدا نشد", status: 404 };
  if (room.hostId !== input.playerId) return { ok: false, error: "فقط میزبان می‌تواند دوئل را شروع کند", status: 403 };
  if (room.players.length < 2) return { ok: false, error: "برای شروع باید هر دو بازیکن در اتاق باشند", status: 400 };
  if (room.phase !== "lobby") return { ok: false, error: "دوئل قبلاً شروع شده است", status: 409 };

  room.phase = "playing"; room.qIndex = 0; room.finished = null; room.notice = null; room.matchStartedAt = now;
  emitQuestion(room, input.scheduleTimers ?? true, now);
  const snapshot = buildRoomSnapshot(room, now);
  broadcastRoom(room.code, { type: "room_update", payload: snapshot });
  return { ok: true, data: snapshot };
}

export function submitAnswer(input: {
  code: string;
  playerId: string;
  choice: number;
  scheduleTimers?: boolean;
  now?: number;
}): DuelEngineResult<{ accepted: boolean; revealed: boolean; snapshot: DuelRoomSnapshot }> {
  const now = input.now ?? Date.now();
  const room = getRoom(input.code);
  if (!room) return { ok: false, error: "اتاق پیدا نشد", status: 404 };
  if (room.phase !== "playing" || room.reveal !== null) return { ok: false, error: "در این لحظه امکان ثبت پاسخ نیست", status: 409 };
  if (!room.players.some((p) => p.id === input.playerId)) return { ok: false, error: "عضو این اتاق نیستی", status: 403 };
  if (room.answers[input.playerId]) return { ok: true, data: { accepted: false, revealed: false, snapshot: buildRoomSnapshot(room, now) } };

  room.answers[input.playerId] = { choice: Math.trunc(input.choice), answeredAt: now };
  room.updatedAt = now;
  const active = room.players.filter((p) => p.connected);
  const everyoneAnswered = active.length > 0 && active.every((p) => Boolean(room.answers[p.id]));
  if (everyoneAnswered) revealCurrentQuestion(room.code, input.scheduleTimers ?? true, now);
  return { ok: true, data: { accepted: true, revealed: everyoneAnswered, snapshot: buildRoomSnapshot(room, now) } };
}

export function validateRematchRequest(code: string, playerId: string): DuelEngineResult<DuelRoomInternal> {
  const room = getRoom(code);
  if (!room) return { ok: false, error: "اتاق پیدا نشد", status: 404 };
  if (room.hostId !== playerId) return { ok: false, error: "فقط میزبان می‌تواند دور دوباره را شروع کند", status: 403 };
  if (room.phase !== "finished") return { ok: false, error: "دور دوباره فقط پس از پایان مسابقه مجاز است", status: 409 };
  if (room.players.length < 2) return { ok: false, error: "حریف از اتاق خارج شده است", status: 400 };
  return { ok: true, data: room };
}

export function requestRematch(input: {
  code: string;
  playerId: string;
  freshPack: DuelServerQuestion[];
  scheduleTimers?: boolean;
  now?: number;
}): DuelEngineResult<DuelRoomSnapshot> {
  const now = input.now ?? Date.now();
  const check = validateRematchRequest(input.code, input.playerId);
  if (!check.ok) return check;
  const room = check.data;
  if (input.freshPack.length === 0) return { ok: false, error: "بستهٔ سؤال تازه در دسترس نیست", status: 400 };

  room.previousTexts = [...new Set([...room.previousTexts, ...room.pack.map((q) => q.text)])].slice(-40);
  room.pack = input.freshPack; room.phase = "playing"; room.qIndex = 0; room.finished = null; room.reveal = null;
  room.matchStartedAt = now; room.notice = "دور جدید با سؤالات تازه شروع شد!";
  for (const p of room.players) { p.score = 0; p.correct = 0; p.lastDelta = 0; p.lastCorrect = false; }
  emitQuestion(room, input.scheduleTimers ?? true, now);
  const snapshot = buildRoomSnapshot(room, now);
  broadcastRoom(room.code, { type: "room_update", payload: snapshot });
  return { ok: true, data: snapshot };
}

export function setPlayerConnected(code: string, playerId: string, connected: boolean, now = Date.now(), scheduleTimers = true): void {
  setPlayerConnectedRaw(code, playerId, connected, now, (c, t) => revealCurrentQuestion(c, scheduleTimers, t));
}

export function leaveRoom(code: string, playerId: string, now = Date.now(), scheduleTimers = true): void {
  leaveRoomRaw(code, playerId, now, (c, t) => revealCurrentQuestion(c, scheduleTimers, t));
}

export function advanceRevealForTests(code: string, now = Date.now()): void {
  advanceOrFinish(code, false, now);
}
