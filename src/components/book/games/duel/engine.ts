import type { QuizQuestionSeed } from "@/data/types";
import { faNum, shuffle } from "@/lib/utils";

// ─── تایپ‌ها و ثابت‌های دوئل دونفره (روی یک دستگاه) ───
export const GAME_KEY = "duel";
export const ALL_LESSON = -1;
export const ROUND_TIME = 10;
export const ROUNDS = [5, 7, 9] as const;
export const RESULT_MS = 1200;
export const BASE_ORDER = [0, 1, 2, 3];

export type LocalPhase = "setup" | "playing" | "done";
export type CatKey = "all" | "vocabulary" | "grammar";
/** برندهٔ دور: ۰ = بازیکن ۱، ۱ = بازیکن ۲، ‎-۱ = تساوی */
export type RoundWinner = 0 | 1 | -1;

export interface BestRecord { score: number; }
export interface RoundOutcome { c1: boolean; c2: boolean; winner: RoundWinner; }
export interface DuelConfig { lesson: number; rounds: number; p1: string; p2: string; }

export function lessonLabel(l: number): string {
  return l === 0 ? "جمع‌بندی" : `درس ${faNum(l)}`;
}

export function filterDuelPool(
  seed: readonly QuizQuestionSeed[],
  lesson: number,
  cat: CatKey,
): QuizQuestionSeed[] {
  return seed.filter(
    (item) =>
      (lesson === ALL_LESSON || item.lesson === lesson) &&
      (cat === "all" || item.category === cat),
  );
}

/** تولید دو ترتیب گزینهٔ متفاوت برای دو نیمهٔ صفحه تا تقلب چشمی ممکن نباشد */
export function makeDistinctOrders(rng: () => number = Math.random): [number[], number[]] {
  const o1 = shuffle(BASE_ORDER, rng);
  let o2 = shuffle(BASE_ORDER, rng);
  let tries = 0;
  while (o2.join(",") === o1.join(",") && tries < 8) {
    o2 = shuffle(BASE_ORDER, rng);
    tries += 1;
  }
  if (o2.join(",") === o1.join(",")) o2 = [...o1.slice(1), o1[0]!];
  return [o1, o2];
}

/** داوری خالص یک دور بر اساس انتخاب و زمان پاسخ دو بازیکن */
export function evaluateDuelRound(
  answer: number,
  a1: number | null,
  a2: number | null,
  p1Ms: number,
  p2Ms: number,
): RoundOutcome {
  const c1 = a1 !== null && a1 === answer;
  const c2 = a2 !== null && a2 === answer;
  const winner: RoundWinner =
    c1 && c2 ? (p1Ms <= p2Ms ? 0 : 1) : c1 ? 0 : c2 ? 1 : -1;
  return { c1, c2, winner };
}

/** ستاره‌بندی صفحهٔ نتیجه: برد = ۳، مساوی/باخت نزدیک = ۲، باخت با اختلاف بیشتر یا صفر = ۱ */
export function calcDuelStars(wins1: number, wins2: number): 1 | 2 | 3 {
  if (wins1 > wins2) return 3;
  if (wins1 > 0 && wins2 - wins1 <= 1) return 2;
  return 1;
}

/** امتیاز عددی استاندارد دوئل محلی برای ثبت در رده‌بندی هفتگی (detail.score) */
export function calcLocalDuelScore(wins1: number, wins2: number): number {
  const safe1 = Math.max(0, Math.floor(wins1));
  const safe2 = Math.max(0, Math.floor(wins2));
  return safe1 * 25 + (safe1 > safe2 ? 15 : 0);
}

/** ساختار مشترک مرور سؤالات پایان دوئل (آنلاین و محلی) */
export interface DuelReviewEntry {
  id: string;
  text: string;
  options: readonly string[];
  answer: number;
  myChoice: number | null;
  lesson?: number;
  category?: string;
}

// ─── تایپ‌ها و ثابت‌های دوئل آنلاین (DuelArena) ───
export const NAME_KEY = "visionone:duel:name";
export const PACK_SIZE = 10;
export const QUESTION_MS = 15000;
export type ArenaPhase = "setup" | "lobby" | "playing" | "finished";

export interface DuelQuestion {
  id: string;
  text: string;
  options: string[];
  answer: number;
  lesson?: number;
  category?: string;
}

export interface PlayerPublic {
  id: string;
  name: string;
  score: number;
  correct: number;
  lastDelta: number;
  lastCorrect: boolean;
  connected: boolean;
}

export type ScoresMap = Record<string, { name: string; score: number; lastDelta: number; lastCorrect: boolean }>;

export interface QuestionEvent {
  index: number;
  total: number;
  text: string;
  options: string[];
  endsAt: number;
  serverNow: number;
}

export interface RevealEvent { index: number; answer: number; scores: ScoresMap; }

export interface FinishedEvent {
  finalScores: { id: string; name: string; score: number; correct: number }[];
  packSummary: DuelQuestion[];
  duration: number;
}

export interface DuelArenaProps {
  onLockChange?: (locked: boolean) => void;
  onModeChange?: (mode: "online" | "offline-bot" | "ghost-challenge") => void;
  onRequestClose?: () => void;
  onExit?: () => void;
  initialJoinCode?: string;
  initialChallengeId?: string;
  onOpenLocal2P?: () => void;
}

export {
  calcDuelWinRate, computeOnlineResult, describeOpt, formatDuelRoomCodeFa, getDuelExitDialogCopy,
  resolveDuelLesson, resolveInitialSetupTab, toEnDigits, updateDuelStreaks, type ArenaSetupTab,
} from "./duel-formatters";
