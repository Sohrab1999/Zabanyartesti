import type { Server } from "socket.io";
import {
  BASE_SCORE,
  BOT_SKILL_BASE,
  BOT_THINK_MAX_MS,
  BOT_THINK_MIN_MS,
  MAX_BONUS,
  QUESTION_MS,
  REVEAL_MS,
  type Player,
  type Room,
} from "./duel-types";
import { clearTimers, now, playersPublic, scoresOf, touch } from "./duel-room-store";
import { createGraceAndCleanup } from "./duel-grace-cleanup";

export function createDuelEngine(io: Server) {
  function emitToSocket(room: Room, playerId: string, event: string, payload: unknown): void {
    const p = room.players.get(playerId);
    if (!p || p.isBot || !p.socketId) return;
    io.sockets.sockets.get(p.socketId)?.emit(event, payload);
  }

  function emitToAll(room: Room, event: string, payload: unknown): void {
    for (const p of room.players.values()) emitToSocket(room, p.id, event, payload);
  }

  function broadcastRoom(room: Room): void {
    for (const p of room.players.values()) {
      emitToSocket(room, p.id, "joined", {
        code: room.code, players: playersPublic(room), hostId: room.hostId, state: room.state, you: p.id,
      });
    }
  }

  const grace = createGraceAndCleanup(io, emitToSocket, emitToAll, broadcastRoom);

  function finishGame(room: Room): void {
    clearTimers(room);
    room.state = "ended";
    room.phase = "reveal";
    room.current = null;
    room.revealAnswer = null;
    touch(room);
    const duration = room.startedAt ? Math.max(1, Math.round((now() - room.startedAt) / 1000)) : 0;
    const finalScores = [...room.players.values()]
      .map((p) => ({ id: p.id, name: p.name, score: p.score, correct: p.correct }))
      .sort((a, b) => b.score - a.score || b.correct - a.correct);
    emitToAll(room, "finished", { finalScores, packSummary: room.pack, duration });
  }

  function closeQuestion(room: Room): void {
    if (room.phase !== "question") return;
    if (room.questionTimer) clearTimeout(room.questionTimer);
    room.questionTimer = null;
    room.phase = "reveal";
    const q = room.pack[room.currentIndex];
    room.revealAnswer = q.answer;
    touch(room);
    emitToAll(room, "score", { questionIndex: room.currentIndex, scores: scoresOf(room) });
    emitToAll(room, "reveal", { index: room.currentIndex, answer: q.answer, scores: scoresOf(room) });
    room.revealTimer = setTimeout(() => { room.currentIndex += 1; startQuestion(room); }, REVEAL_MS);
  }

  function registerAnswer(room: Room, p: Player, choice: number): void {
    if (room.phase !== "question" || !room.current) return;
    const q = room.pack[room.currentIndex];
    const remaining = Math.max(0, room.current.endsAt - now());
    const bonus = Math.round((MAX_BONUS * remaining) / QUESTION_MS);
    const correct = choice === q.answer;
    const delta = correct ? BASE_SCORE + bonus : 0;
    p.score += delta;
    if (correct) p.correct += 1;
    p.lastDelta = delta;
    p.lastCorrect = correct;
    room.answers.set(p.id, { choice, correct, delta });
    touch(room);
    emitToAll(room, "score", { questionIndex: room.currentIndex, scores: scoresOf(room) });
    const connected = [...room.players.values()].filter((pl) => pl.connected);
    if (connected.length > 0 && room.answers.size >= connected.length) closeQuestion(room);
  }

  function botAnswer(room: Room, bot: Player): void {
    if (room.state !== "playing" || room.phase !== "question" || !room.current || room.answers.has(bot.id)) return;
    const q = room.pack[room.currentIndex];
    const correct = Math.random() < (bot.botSkill ?? BOT_SKILL_BASE);
    const wrongs = q.options.map((_, i) => i).filter((i) => i !== q.answer);
    const choice = correct ? q.answer : (wrongs[Math.floor(Math.random() * wrongs.length)] ?? q.answer);
    registerAnswer(room, bot, choice);
  }

  function startQuestion(room: Room): void {
    if (room.currentIndex >= room.pack.length) { finishGame(room); return; }
    clearTimers(room);
    room.state = "playing";
    room.phase = "question";
    room.revealAnswer = null;
    room.answers = new Map();
    const q = room.pack[room.currentIndex];
    const t = now();
    room.current = { index: room.currentIndex, total: room.pack.length, text: q.text, options: q.options, endsAt: t + QUESTION_MS, serverNow: t };
    touch(room);
    emitToAll(room, "question", { ...room.current, serverNow: t });
    room.questionTimer = setTimeout(() => closeQuestion(room), QUESTION_MS + 150);
    const bot = [...room.players.values()].find((p) => p.isBot);
    if (bot && bot.botSkill !== undefined) {
      const think = BOT_THINK_MIN_MS + Math.floor(Math.random() * (BOT_THINK_MAX_MS - BOT_THINK_MIN_MS + 1));
      room.botTimer = setTimeout(() => { room.botTimer = null; botAnswer(room, bot); }, think);
    }
  }

  return {
    emitToSocket,
    emitToAll,
    broadcastRoom,
    clearGraceIfAllConnected: grace.clearGraceIfAllConnected,
    detachSocket: grace.detachSocket,
    startQuestion,
    registerAnswer,
    startCleanupLoop: grace.startCleanupLoop,
  };
}

export type DuelEngine = ReturnType<typeof createDuelEngine>;
