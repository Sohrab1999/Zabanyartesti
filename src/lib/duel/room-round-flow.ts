import {
  BASE_SCORE,
  MAX_SPEED_BONUS,
  QUESTION_MS,
  REVEAL_MS,
  type DuelRoomInternal,
} from "./room-types";
import {
  broadcastRoom,
  buildPublicQuestion,
  buildRoomSnapshot,
  buildScoresMap,
  clearRoomTimer,
  getRoom,
} from "./room-store";

export function computeSpeedBonus(elapsedMs: number, questionMs = QUESTION_MS): number {
  if (questionMs <= 0) return 0;
  const remainingRatio = Math.max(0, Math.min(1, (questionMs - elapsedMs) / questionMs));
  return Math.round(remainingRatio * MAX_SPEED_BONUS);
}

export function emitQuestion(
  room: DuelRoomInternal,
  scheduleTimers: boolean,
  now = Date.now(),
): void {
  clearRoomTimer(room);
  room.answers = {};
  room.reveal = null;
  room.qStartedAt = now;
  room.qEndsAt = now + QUESTION_MS;
  room.updatedAt = now;
  const qPub = buildPublicQuestion(room, now);
  if (!qPub) return;
  broadcastRoom(room.code, { type: "question", payload: { ...qPub, notice: room.notice } });
  if (scheduleTimers) {
    room.timer = setTimeout(() => revealCurrentQuestion(room.code, true, Date.now()), QUESTION_MS);
  }
}

export function advanceOrFinish(
  code: string,
  scheduleTimers: boolean,
  now = Date.now(),
): void {
  const room = getRoom(code);
  if (!room || room.phase !== "playing") return;
  clearRoomTimer(room);
  if (room.qIndex + 1 >= room.pack.length) {
    room.phase = "finished";
    room.reveal = null;
    room.updatedAt = now;
    const duration = Math.max(1, Math.round((now - room.matchStartedAt) / 1000));
    room.finished = {
      finalScores: room.players.map((p) => ({
        id: p.id,
        name: p.name,
        score: p.score,
        correct: p.correct,
      })),
      packSummary: room.pack.map(({ id, text, options, answer, lesson, category }) => ({
        id,
        text,
        options,
        answer,
        lesson,
        category,
      })),
      duration,
    };
    broadcastRoom(code, { type: "finished", payload: room.finished });
    broadcastRoom(code, { type: "room_update", payload: buildRoomSnapshot(room, now) });
    return;
  }
  room.qIndex += 1;
  emitQuestion(room, scheduleTimers, now);
}

export function revealCurrentQuestion(
  code: string,
  scheduleTimers = true,
  now = Date.now(),
): void {
  const room = getRoom(code);
  if (!room || room.phase !== "playing" || room.reveal !== null) return;
  clearRoomTimer(room);
  const q = room.pack[room.qIndex];
  if (!q) return;

  for (const p of room.players) {
    const ans = room.answers[p.id];
    if (ans && ans.choice === q.answer) {
      const delta = BASE_SCORE + computeSpeedBonus(Math.max(0, ans.answeredAt - room.qStartedAt));
      p.score += delta;
      p.correct += 1;
      p.lastDelta = delta;
      p.lastCorrect = true;
    } else {
      p.lastDelta = 0;
      p.lastCorrect = false;
    }
  }
  room.reveal = { index: room.qIndex, answer: q.answer, scores: buildScoresMap(room) };
  room.updatedAt = now;
  broadcastRoom(code, { type: "reveal", payload: room.reveal });
  if (scheduleTimers) {
    room.timer = setTimeout(() => advanceOrFinish(code, true, Date.now()), REVEAL_MS);
  }
}
