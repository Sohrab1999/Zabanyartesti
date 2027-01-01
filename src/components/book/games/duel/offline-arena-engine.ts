import type { GhostChallenge } from "@/lib/duel/room-types";
import type { DuelBotPersona } from "./duel-bot-ai";
import {
  QUESTION_MS,
  type DuelQuestion,
  type FinishedEvent,
  type PlayerPublic,
  type RevealEvent,
  type ScoresMap,
} from "./engine";

export interface ActiveOfflineRun {
  mode: "offline-bot" | "ghost-challenge";
  pack: DuelQuestion[];
  qIndex: number;
  qStartedAt: number;
  matchStartedAt: number;
  meId: string;
  meName: string;
  meScore: number;
  meCorrect: number;
  oppId: string;
  oppName: string;
  oppScore: number;
  oppCorrect: number;
  persona: DuelBotPersona;
  myChoice: number | null;
  myAnsweredAt: number;
  botChoice: number | null;
  botAnsweredAt: number;
  myAnswers: (number | null)[];
  revealed: boolean;
  ghostTargetScore: number;
  ghostTargetCorrect: number;
  ghostDeltas?: number[];
}

export function calcOfflineSpeedBonus(elapsedMs: number): number {
  const ratio = Math.max(0, Math.min(1, (QUESTION_MS - elapsedMs) / QUESTION_MS));
  return Math.round(ratio * 5);
}

export function createOfflineStartRoster(meId: string, meName: string, oppId: string, oppName: string): {
  players: PlayerPublic[];
  scores: ScoresMap;
} {
  return {
    players: [
      { id: meId, name: meName, score: 0, correct: 0, lastDelta: 0, lastCorrect: false, connected: true },
      { id: oppId, name: oppName, score: 0, correct: 0, lastDelta: 0, lastCorrect: false, connected: true },
    ],
    scores: {
      [meId]: { name: meName, score: 0, lastDelta: 0, lastCorrect: false },
      [oppId]: { name: oppName, score: 0, lastDelta: 0, lastCorrect: false },
    },
  };
}

export function scoreOfflineRound(run: ActiveOfflineRun): RevealEvent {
  const q = run.pack[run.qIndex]!;
  run.myAnswers[run.qIndex] = run.myChoice;

  let myDelta = 0;
  let myOk = false;
  if (run.myChoice === q.answer) {
    myDelta = 10 + calcOfflineSpeedBonus(Math.max(0, run.myAnsweredAt - run.qStartedAt));
    run.meScore += myDelta;
    run.meCorrect += 1;
    myOk = true;
  }

  let oppDelta = 0;
  let oppOk = false;
  if (run.mode === "offline-bot") {
    if (run.botChoice === q.answer) {
      oppDelta = 10 + calcOfflineSpeedBonus(Math.max(0, run.botAnsweredAt - run.qStartedAt));
      run.oppScore += oppDelta;
      run.oppCorrect += 1;
      oppOk = true;
    }
  } else if (run.ghostDeltas && run.qIndex < run.ghostDeltas.length) {
    oppDelta = Math.max(0, Math.trunc(run.ghostDeltas[run.qIndex] ?? 0));
    run.oppScore += oppDelta;
    oppOk = oppDelta > 0;
    if (oppOk) run.oppCorrect += 1;
  } else {
    const paceScore = Math.round(((run.qIndex + 1) / run.pack.length) * run.ghostTargetScore);
    oppDelta = Math.max(0, paceScore - run.oppScore);
    run.oppScore = paceScore;
    oppOk = oppDelta > 0;
  }

  return {
    index: run.qIndex,
    answer: q.answer,
    scores: {
      [run.meId]: { name: run.meName, score: run.meScore, lastDelta: myDelta, lastCorrect: myOk },
      [run.oppId]: { name: run.oppName, score: run.oppScore, lastDelta: oppDelta, lastCorrect: oppOk },
    },
  };
}

export function buildOfflineFinishedEvent(run: ActiveOfflineRun, now = Date.now()): FinishedEvent {
  const duration = Math.max(1, Math.round((now - run.matchStartedAt) / 1000));
  const oppFinalScore = run.mode === "ghost-challenge" ? run.ghostTargetScore : run.oppScore;
  const oppFinalCorrect = run.mode === "ghost-challenge" ? run.ghostTargetCorrect : run.oppCorrect;
  return {
    finalScores: [
      { id: run.meId, name: run.meName, score: run.meScore, correct: run.meCorrect },
      { id: run.oppId, name: run.oppName, score: oppFinalScore, correct: oppFinalCorrect },
    ],
    packSummary: run.pack,
    duration,
  };
}

export function createGhostRun(name: string, challenge: GhostChallenge, now = Date.now()): ActiveOfflineRun {
  return {
    mode: "ghost-challenge",
    pack: challenge.questions,
    qIndex: 0,
    qStartedAt: now,
    matchStartedAt: now,
    meId: "local_me",
    meName: name.trim() || "تو",
    meScore: 0,
    meCorrect: 0,
    oppId: "ghost_creator",
    oppName: challenge.creatorName,
    oppScore: 0,
    oppCorrect: 0,
    persona: "adaptive",
    myChoice: null,
    myAnsweredAt: 0,
    botChoice: null,
    botAnsweredAt: 0,
    myAnswers: [],
    revealed: false,
    ghostTargetScore: challenge.creatorScore,
    ghostTargetCorrect: challenge.creatorCorrect,
    ghostDeltas: challenge.questionDeltas ? [...challenge.questionDeltas] : undefined,
  };
}
