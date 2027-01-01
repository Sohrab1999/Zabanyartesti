import type { Socket } from "socket.io";
import {
  MAX_PACK,
  type DuelQuestion,
  type PlayerPublic,
  type Room,
  type ScoresMap,
} from "./duel-types";

export const rooms = new Map<string, Room>();
export const socketToRoom = new Map<string, { code: string; playerId: string }>();

export function now(): number {
  return Date.now();
}

export function touch(room: Room): void {
  room.lastActivity = now();
}

export function newPlayerId(): string {
  return `p${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function generateCode(): string {
  for (let i = 0; i < 500; i++) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    if (!rooms.has(code)) return code;
  }
  return String(Date.now() % 10000).padStart(4, "0");
}

export function sanitizeName(raw: unknown): string {
  const s = typeof raw === "string" ? raw.trim().replace(/\s+/g, " ").slice(0, 24) : "";
  return s.length > 0 ? s : "مهمان";
}

export function sanitizePack(raw: unknown): DuelQuestion[] | null {
  if (!Array.isArray(raw)) return null;
  const out: DuelQuestion[] = [];
  for (const item of raw.slice(0, MAX_PACK)) {
    if (!item || typeof item !== "object") continue;
    const q = item as Record<string, unknown>;
    const text = typeof q.text === "string" ? q.text.trim().slice(0, 400) : "";
    const options = Array.isArray(q.options)
      ? q.options.filter((o): o is string => typeof o === "string" && o.trim().length > 0).map((o) => o.slice(0, 120))
      : [];
    const answer = typeof q.answer === "number" && Number.isInteger(q.answer) ? q.answer : -1;
    if (!text || options.length < 2 || answer < 0 || answer >= options.length) continue;
    out.push({
      id: typeof q.id === "string" ? q.id.slice(0, 40) : `q${out.length + 1}`,
      text,
      options,
      answer,
    });
  }
  return out.length >= 1 ? out : null;
}

export function playersPublic(room: Room): PlayerPublic[] {
  return [...room.players.values()].map((p) => ({
    id: p.id,
    name: p.name,
    score: p.score,
    correct: p.correct,
    lastDelta: p.lastDelta,
    lastCorrect: p.lastCorrect,
    connected: p.connected,
    ...(p.isBot ? { isBot: true } : {}),
  }));
}

export function allBots(room: Room): boolean {
  return [...room.players.values()].every((p) => p.isBot === true);
}

export function scoresOf(room: Room): ScoresMap {
  const out: ScoresMap = {};
  for (const p of room.players.values()) {
    out[p.id] = { name: p.name, score: p.score, lastDelta: p.lastDelta, lastCorrect: p.lastCorrect };
  }
  return out;
}

export function clearTimers(room: Room): void {
  if (room.questionTimer) clearTimeout(room.questionTimer);
  if (room.revealTimer) clearTimeout(room.revealTimer);
  if (room.botTimer) clearTimeout(room.botTimer);
  room.questionTimer = null;
  room.revealTimer = null;
  room.botTimer = null;
}

export function deleteRoom(code: string): void {
  const room = rooms.get(code);
  if (!room) return;
  clearTimers(room);
  if (room.graceTimer) clearTimeout(room.graceTimer);
  rooms.delete(code);
  for (const [sid, ctx] of socketToRoom) {
    if (ctx.code === code) socketToRoom.delete(sid);
  }
}

export function emitError(socket: Socket, message: string): void {
  socket.emit("error", { message, fatal: true });
}

export function socketRateKey(socket: Socket, action: string): string {
  const forwarded = socket.handshake.headers["x-forwarded-for"];
  const ip = typeof forwarded === "string" ? forwarded.split(",")[0].trim() : socket.handshake.address || socket.id;
  return `${action}:${ip}:${socket.id}`;
}

export function createBaseRoom(code: string, hostId: string, pack: DuelQuestion[]): Room {
  const t = now();
  return {
    code,
    hostId,
    players: new Map(),
    pack,
    state: "lobby",
    currentIndex: 0,
    phase: "question",
    answers: new Map(),
    current: null,
    revealAnswer: null,
    questionTimer: null,
    revealTimer: null,
    graceTimer: null,
    botTimer: null,
    startedAt: null,
    createdAt: t,
    lastActivity: t,
  };
}
