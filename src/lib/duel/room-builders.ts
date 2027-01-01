import type {
  DuelPublicQuestion,
  DuelRoomInternal,
  DuelRoomSnapshot,
  DuelScoresMap,
} from "./room-types";

export function makePlayerId(): string {
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function generateUniqueRoomCode(hasCode: (code: string) => boolean): string {
  for (let i = 0; i < 60; i++) {
    const code = String(1000 + Math.floor(Math.random() * 9000));
    if (!hasCode(code)) return code;
  }
  return String(1000 + (Date.now() % 9000));
}

export function generateUniqueChallengeId(hasId: (id: string) => boolean): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let tries = 0; tries < 40; tries++) {
    let id = "";
    for (let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)]!;
    if (!hasId(id)) return id;
  }
  return `CH${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export function buildScoresMap(room: DuelRoomInternal): DuelScoresMap {
  const map: DuelScoresMap = {};
  for (const p of room.players) {
    map[p.id] = {
      name: p.name,
      score: p.score,
      lastDelta: p.lastDelta,
      lastCorrect: p.lastCorrect,
    };
  }
  return map;
}

export function buildPublicQuestion(
  room: DuelRoomInternal,
  now = Date.now(),
): DuelPublicQuestion | null {
  if (room.phase !== "playing") return null;
  const q = room.pack[room.qIndex];
  return q
    ? {
        index: room.qIndex,
        total: room.pack.length,
        text: q.text,
        options: q.options,
        endsAt: room.qEndsAt,
        serverNow: now,
      }
    : null;
}

export function buildRoomSnapshot(room: DuelRoomInternal, now = Date.now()): DuelRoomSnapshot {
  return {
    code: room.code,
    phase: room.phase,
    hostId: room.hostId,
    config: room.config,
    players: room.players.map((p) => ({ ...p })),
    scores: buildScoresMap(room),
    question: buildPublicQuestion(room, now),
    reveal: room.reveal,
    finished: room.finished,
    notice: room.notice,
    serverNow: now,
  };
}
