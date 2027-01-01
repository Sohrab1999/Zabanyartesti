import type { BookId } from "@/data/books/types";

export const ROOM_TTL_MS = 15 * 60 * 1000;
export const CHALLENGE_TTL_MS = 24 * 60 * 60 * 1000;
export const QUESTION_MS = 15_000;
export const REVEAL_MS = 2_200;
export const BASE_SCORE = 10;
export const MAX_SPEED_BONUS = 5;
export const ONLINE_ROUNDS = [5, 7, 10] as const;

export type DuelRoomCategory = "all" | "vocabulary" | "grammar";
export type DuelRoomPhase = "lobby" | "playing" | "finished";

export interface DuelRoomConfig {
  book: BookId;
  lesson: number;
  category: DuelRoomCategory;
  rounds: number;
}

export interface DuelServerQuestion {
  id: string;
  text: string;
  options: string[];
  answer: number;
  lesson?: number;
  category?: string;
}

export interface DuelPublicQuestion {
  index: number;
  total: number;
  text: string;
  options: string[];
  endsAt: number;
  serverNow: number;
}

export interface DuelPlayerState {
  id: string;
  name: string;
  score: number;
  correct: number;
  lastDelta: number;
  lastCorrect: boolean;
  connected: boolean;
}

export type DuelScoresMap = Record<
  string,
  { name: string; score: number; lastDelta: number; lastCorrect: boolean }
>;

export interface DuelRevealPayload {
  index: number;
  answer: number;
  scores: DuelScoresMap;
}

export interface DuelFinishedPayload {
  finalScores: Array<{ id: string; name: string; score: number; correct: number }>;
  packSummary: Array<{
    id: string;
    text: string;
    options: string[];
    answer: number;
    lesson?: number;
    category?: string;
  }>;
  duration: number;
}

export interface DuelRoomSnapshot {
  code: string;
  phase: DuelRoomPhase;
  hostId: string;
  config: DuelRoomConfig;
  players: DuelPlayerState[];
  scores: DuelScoresMap;
  question: DuelPublicQuestion | null;
  reveal: DuelRevealPayload | null;
  finished: DuelFinishedPayload | null;
  notice: string | null;
  serverNow: number;
}

export type DuelSseEvent =
  | { type: "snapshot"; payload: DuelRoomSnapshot }
  | { type: "room_update"; payload: DuelRoomSnapshot }
  | { type: "question"; payload: DuelPublicQuestion & { notice?: string | null } }
  | { type: "reveal"; payload: DuelRevealPayload }
  | { type: "finished"; payload: DuelFinishedPayload }
  | { type: "notice"; payload: { message: string } };

export interface DuelRoomInternal {
  code: string;
  phase: DuelRoomPhase;
  hostId: string;
  config: DuelRoomConfig;
  players: DuelPlayerState[];
  pack: DuelServerQuestion[];
  previousTexts: string[];
  qIndex: number;
  qStartedAt: number;
  qEndsAt: number;
  matchStartedAt: number;
  answers: Record<string, { choice: number; answeredAt: number }>;
  reveal: DuelRevealPayload | null;
  finished: DuelFinishedPayload | null;
  notice: string | null;
  updatedAt: number;
  timer: ReturnType<typeof setTimeout> | null;
}

export interface GhostChallenge {
  id: string;
  book: BookId;
  lesson: number;
  category: DuelRoomCategory;
  rounds: number;
  creatorName: string;
  creatorScore: number;
  creatorCorrect: number;
  duration: number;
  questionDeltas?: number[];
  questions: Array<{
    id: string;
    text: string;
    options: string[];
    answer: number;
    lesson?: number;
    category?: string;
  }>;
  createdAt: number;
}

export type DuelEngineResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status: number };
