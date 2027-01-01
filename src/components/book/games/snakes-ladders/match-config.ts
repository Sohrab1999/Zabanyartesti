/**
 * ساختار پیکربندی فعال دور و ساخت ایمن نشست جدید/بازیابی‌شده (بدون وابستگی به React closure).
 */

import type { QuizQuestionSeed } from "@/data/types";
import { filterSnakesPool, type SnakesSavedSession } from "./autosave";
import { CLASSIC_BOARD, getBoardById, todayBoardSeed } from "./boards-catalog";
import { createEmptyQuestionDeck, type QuestionDeck } from "./question-deck";
import {
  ALL_LESSON,
  MIN_POOL,
  resolveSnakesLesson,
  type BoardDefinition,
  type BoardId,
  type BotPersona,
  type CatKey,
  type Journey,
  type MatchMistake,
  type Mode,
  type Player,
  type PlayerInventory,
  type PStats,
} from "./types";

export interface ActiveMatchConfig {
  boardId: BoardId;
  seed?: number;
  mode: Mode;
  botPersona: BotPersona;
  count: number;
  lesson: number;
  cat: CatKey;
  board: BoardDefinition;
}

export interface MatchMutableState {
  players: Player[];
  pos: number[];
  stats: PStats[];
  jumps: Journey[];
  inv: PlayerInventory[];
  cur: number;
  q: QuizQuestionSeed | null;
  deck: QuestionDeck;
  mistakes: MatchMistake[];
  rolls: number;
  qNum: number;
  lock: boolean;
  botSkill: number;
  cfg: ActiveMatchConfig;
}

export const DEFAULT_MATCH_CFG: ActiveMatchConfig = {
  boardId: "classic",
  mode: "hotseat",
  botPersona: "adaptive",
  count: 2,
  lesson: ALL_LESSON,
  cat: "all",
  board: CLASSIC_BOARD,
};

export function createEmptyMatchState(botSkill: number, lock = false): MatchMutableState {
  return {
    players: [],
    pos: [],
    stats: [],
    jumps: [],
    inv: [],
    cur: 0,
    q: null,
    deck: createEmptyQuestionDeck(),
    mistakes: [],
    rolls: 0,
    qNum: 0,
    lock,
    botSkill,
    cfg: DEFAULT_MATCH_CFG,
  };
}

/** ساخت پیکربندی شروع بازی جدید با ثبت بذر قطعی در بورد روزانه */
export function buildStartConfig(params: {
  boardId: BoardId;
  mode: Mode;
  botPersona: BotPersona;
  count: number;
  lesson: number;
  cat: CatKey;
}): ActiveMatchConfig {
  const seed = params.boardId === "daily-seeded" ? todayBoardSeed() : undefined;
  return { ...params, seed, board: getBoardById(params.boardId, seed ?? todayBoardSeed()) };
}

/** ساخت پیکربندی و مخزن سؤال معتبر برای بازیابی یک دور ذخیره‌شده بدون تکیه بر state قبلی */
export function resolveResumePayload(
  saved: SnakesSavedSession,
  seedList: readonly QuizQuestionSeed[],
  lessons: readonly number[],
): { cfg: ActiveMatchConfig; pool: QuizQuestionSeed[] } | null {
  const resLesson = resolveSnakesLesson(saved.lesson, lessons);
  const resPool = filterSnakesPool(seedList, resLesson, saved.cat);
  if (resPool.length < MIN_POOL) return null;
  const resSeed = saved.boardId === "daily-seeded" ? (saved.seed ?? todayBoardSeed()) : saved.seed;
  const resBoard = getBoardById(saved.boardId, resSeed ?? todayBoardSeed());
  return {
    cfg: {
      boardId: saved.boardId,
      seed: resSeed,
      mode: saved.mode,
      botPersona: saved.botPersona,
      count: saved.count,
      lesson: resLesson,
      cat: saved.cat,
      board: resBoard,
    },
    pool: resPool,
  };
}
