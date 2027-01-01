export const PORT = 3003;
export const QUESTION_MS = 15_000;
export const REVEAL_MS = 2_000;
export const GRACE_MS = 60_000;
export const MAX_PLAYERS = 2;
export const BASE_SCORE = 10;
export const MAX_BONUS = 5;
export const MAX_PACK = 30;
export const MAX_ROOMS = 300;
export const CODE_TTL_LOBBY_MS = 30 * 60_000;
export const CODE_TTL_ENDED_MS = 15 * 60_000;
export const CLEANUP_INTERVAL_MS = 15_000;

export const RATE_WINDOW_MS = 60_000;
export const RATE_LIMIT_CREATE = 12;
export const RATE_LIMIT_JOIN = 24;

export const BOT_SKILL_BASE = 0.65;
export const BOT_SKILL_MIN = 0.35;
export const BOT_SKILL_MAX = 0.9;
export const BOT_THINK_MIN_MS = 2_000;
export const BOT_THINK_MAX_MS = 8_000;
export const BOT_NAME = "ربات هوشمند";

export interface DuelQuestion {
  id: string;
  text: string;
  options: string[];
  answer: number;
}

export interface Player {
  id: string;
  name: string;
  score: number;
  correct: number;
  lastDelta: number;
  lastCorrect: boolean;
  connected: boolean;
  socketId: string | null;
  disconnectedAt: number | null;
  isBot?: boolean;
  botSkill?: number;
}

export interface PlayerPublic {
  id: string;
  name: string;
  score: number;
  correct: number;
  lastDelta: number;
  lastCorrect: boolean;
  connected: boolean;
  isBot?: boolean;
}

export type ScoresMap = Record<
  string,
  { name: string; score: number; lastDelta: number; lastCorrect: boolean }
>;

export interface CurrentQuestionPayload {
  index: number;
  total: number;
  text: string;
  options: string[];
  endsAt: number;
  serverNow: number;
}

export interface Room {
  code: string;
  hostId: string;
  players: Map<string, Player>;
  pack: DuelQuestion[];
  state: "lobby" | "playing" | "ended";
  currentIndex: number;
  phase: "question" | "reveal";
  answers: Map<string, { choice: number; correct: boolean; delta: number }>;
  current: CurrentQuestionPayload | null;
  revealAnswer: number | null;
  questionTimer: ReturnType<typeof setTimeout> | null;
  revealTimer: ReturnType<typeof setTimeout> | null;
  graceTimer: ReturnType<typeof setTimeout> | null;
  botTimer: ReturnType<typeof setTimeout> | null;
  startedAt: number | null;
  createdAt: number;
  lastActivity: number;
}

export interface RateBucket {
  count: number;
  resetAt: number;
}
