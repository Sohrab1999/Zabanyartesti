import type { Server, Socket } from "socket.io";
import {
  BOT_NAME, BOT_SKILL_BASE, BOT_SKILL_MAX, BOT_SKILL_MIN,
  MAX_PLAYERS, MAX_ROOMS, RATE_LIMIT_CREATE, RATE_LIMIT_JOIN,
} from "./duel-types";
import {
  createBaseRoom, emitError, generateCode, newPlayerId,
  now, playersPublic, rooms, sanitizeName, sanitizePack, scoresOf, socketRateKey, socketToRoom, touch,
} from "./duel-room-store";
import { checkSocketRate } from "./duel-rate-limit";
import type { DuelEngine } from "./duel-game-loop";

export function attachRoomHandlers(io: Server, socket: Socket, engine: DuelEngine): void {
  socket.on("create", (raw: unknown) => {
    if (!checkSocketRate(socketRateKey(socket, "create"), RATE_LIMIT_CREATE)) {
      emitError(socket, "درخواست‌های پیاپی زیاد است — چند لحظه صبر کن");
      return;
    }
    engine.detachSocket(socket.id);
    const data = (raw ?? {}) as { name?: unknown; pack?: unknown };
    if (rooms.size >= MAX_ROOMS) { emitError(socket, "سرور شلوغ است — چند لحظه بعد تلاش کن"); return; }
    const pack = sanitizePack(data.pack);
    if (!pack) { emitError(socket, "بستهٔ سؤال نامعتبر است"); return; }
    const playerId = newPlayerId();
    const room = createBaseRoom(generateCode(), playerId, pack);
    room.players.set(playerId, {
      id: playerId, name: sanitizeName(data.name), score: 0, correct: 0, lastDelta: 0, lastCorrect: true,
      connected: true, socketId: socket.id, disconnectedAt: null,
    });
    rooms.set(room.code, room);
    socketToRoom.set(socket.id, { code: room.code, playerId });
    socket.emit("created", { code: room.code, playerId, total: pack.length });
    engine.broadcastRoom(room);
  });

  socket.on("play_bot", (raw: unknown) => {
    if (!checkSocketRate(socketRateKey(socket, "create"), RATE_LIMIT_CREATE)) {
      emitError(socket, "درخواست‌های پیاپی زیاد است — چند لحظه صبر کن");
      return;
    }
    engine.detachSocket(socket.id);
    const data = (raw ?? {}) as { name?: unknown; pack?: unknown; winRate?: unknown };
    if (rooms.size >= MAX_ROOMS) { emitError(socket, "سرور شلوغ است — چند لحظه بعد تلاش کن"); return; }
    const pack = sanitizePack(data.pack);
    if (!pack) { emitError(socket, "بستهٔ سؤال نامعتبر است"); return; }
    const winRate = typeof data.winRate === "number" && Number.isFinite(data.winRate) ? Math.min(1, Math.max(0, data.winRate)) : 0.5;
    const skill = Math.min(BOT_SKILL_MAX, Math.max(BOT_SKILL_MIN, BOT_SKILL_BASE + (winRate - 0.5) * 0.6));
    const playerId = newPlayerId();
    const botId = newPlayerId();
    const room = createBaseRoom(generateCode(), playerId, pack);
    room.players.set(playerId, {
      id: playerId, name: sanitizeName(data.name), score: 0, correct: 0, lastDelta: 0, lastCorrect: true,
      connected: true, socketId: socket.id, disconnectedAt: null,
    });
    room.players.set(botId, {
      id: botId, name: BOT_NAME, score: 0, correct: 0, lastDelta: 0, lastCorrect: true,
      connected: true, socketId: null, disconnectedAt: null, isBot: true, botSkill: skill,
    });
    rooms.set(room.code, room);
    socketToRoom.set(socket.id, { code: room.code, playerId });
    socket.emit("created", { code: room.code, playerId, total: pack.length });
    engine.broadcastRoom(room);
  });

  socket.on("join", (raw: unknown) => {
    if (!checkSocketRate(socketRateKey(socket, "join"), RATE_LIMIT_JOIN)) {
      emitError(socket, "درخواست‌های پیاپی زیاد است — چند لحظه صبر کن");
      return;
    }
    const data = (raw ?? {}) as { code?: unknown; name?: unknown };
    const code = typeof data.code === "string" ? data.code.replace(/\D/g, "").slice(0, 4) : "";
    const room = rooms.get(code);
    if (!room) { emitError(socket, "کد اتاق پیدا نشد"); return; }
    if (room.state !== "lobby") {
      emitError(socket, room.state === "ended" ? "این دوئل تمام شده است — اتاق جدید بساز" : "بازی همین حالا در جریان است — منتظر دور بعد بمان");
      return;
    }
    if (room.players.size >= MAX_PLAYERS) { emitError(socket, "اتاق پر است"); return; }
    engine.detachSocket(socket.id);
    const playerId = newPlayerId();
    room.players.set(playerId, {
      id: playerId, name: sanitizeName(data.name), score: 0, correct: 0, lastDelta: 0, lastCorrect: true,
      connected: true, socketId: socket.id, disconnectedAt: null,
    });
    socketToRoom.set(socket.id, { code: room.code, playerId });
    touch(room);
    engine.clearGraceIfAllConnected(room);
    engine.broadcastRoom(room);
  });

  socket.on("rejoin", (raw: unknown) => {
    if (!checkSocketRate(socketRateKey(socket, "join"), RATE_LIMIT_JOIN)) {
      emitError(socket, "درخواست‌های پیاپی زیاد است — چند لحظه صبر کن");
      return;
    }
    const data = (raw ?? {}) as { code?: unknown; playerId?: unknown };
    const code = typeof data.code === "string" ? data.code.replace(/\D/g, "").slice(0, 4) : "";
    const playerId = typeof data.playerId === "string" ? data.playerId : "";
    const room = rooms.get(code);
    if (!room) { emitError(socket, "اتاق دیگر وجود ندارد — دور تمام شده است"); return; }
    const p = room.players.get(playerId);
    if (!p) { emitError(socket, "جایگاه شما در اتاق پیدا نشد"); return; }

    const prevCtx = socketToRoom.get(socket.id);
    if (prevCtx && (prevCtx.code !== room.code || prevCtx.playerId !== playerId)) engine.detachSocket(socket.id);
    if (p.socketId && p.socketId !== socket.id) {
      socketToRoom.delete(p.socketId);
      io.sockets.sockets.get(p.socketId)?.disconnect(true);
    }
    p.connected = true; p.socketId = socket.id; p.disconnectedAt = null;
    socketToRoom.set(socket.id, { code: room.code, playerId });
    touch(room);
    engine.clearGraceIfAllConnected(room);
    socket.emit("joined", { code: room.code, players: playersPublic(room), hostId: room.hostId, state: room.state, you: playerId });
    if (room.state === "playing") {
      if (room.phase === "question" && room.current) socket.emit("question", { ...room.current, serverNow: now() });
      else if (room.phase === "reveal" && room.revealAnswer !== null) socket.emit("reveal", { index: room.currentIndex, answer: room.revealAnswer, scores: scoresOf(room) });
    } else if (room.state === "ended") {
      const duration = room.startedAt ? Math.max(1, Math.round((now() - room.startedAt) / 1000)) : 0;
      const finalScores = [...room.players.values()].map((pl) => ({ id: pl.id, name: pl.name, score: pl.score, correct: pl.correct })).sort((a, b) => b.score - a.score || b.correct - a.correct);
      socket.emit("finished", { finalScores, packSummary: room.pack, duration });
    }
    for (const other of room.players.values()) {
      if (other.id !== playerId) engine.emitToSocket(room, other.id, "opponent-back", { name: p.name, message: `${p.name} دوباره وصل شد — ادامه می‌دهیم!` });
    }
  });
}
