// ─── مدل وضعیت دور جدول متقاطع و ردیوسر ریست یکپارچهٔ تغییر کتاب (TASK-008) ───

import type { CrosswordPuzzle, Direction } from "./grid-math";
import type { MissedWord } from "./draft-schema";
import type { CrosswordDailyRecord } from "./daily-record";
import type { Phase } from "./types";

export interface CrosswordRoundState {
  scopedBookId: string;
  phase: Phase;
  dailySeed: string | null;
  puzzle: CrosswordPuzzle | null;
  inputs: Record<string, string>;
  cursor: [number, number] | null;
  dir: Direction;
  solved: Set<number>;
  hints: number;
  finalSecs: number;
  isRecord: boolean;
  xpGained: number;
  dailyRecord: CrosswordDailyRecord | null;
  isNewDailyBest: boolean;
  liveMsg: string;
  wrongChecked: number;
  missedWords: MissedWord[];
  hintedWords: string[];
  exitAsk: boolean;
  discardAsk: boolean;
}

export function createInitialRoundState(bookId: string): CrosswordRoundState {
  return {
    scopedBookId: bookId,
    phase: "setup",
    dailySeed: null,
    puzzle: null,
    inputs: {},
    cursor: null,
    dir: "across",
    solved: new Set(),
    hints: 0,
    finalSecs: 0,
    isRecord: false,
    xpGained: 0,
    dailyRecord: null,
    isNewDailyBest: false,
    liveMsg: "",
    wrongChecked: 0,
    missedWords: [],
    hintedWords: [],
    exitAsk: false,
    discardAsk: false,
  };
}

export type SetUpdater<T> = T | ((prev: T) => T);

export type RoundAction =
  | { type: "RESET_FOR_BOOK"; bookId: string }
  | {
      type: "START_ROUND";
      puzzle: CrosswordPuzzle;
      dailySeed: string | null;
      cursor: [number, number];
      dir: Direction;
      liveMsg: string;
    }
  | {
      type: "RESUME_DRAFT";
      puzzle: CrosswordPuzzle;
      dailySeed: string | null;
      inputs: Record<string, string>;
      solved: Set<number>;
      hints: number;
      wrongChecked: number;
      missedWords: MissedWord[];
      hintedWords: string[];
      cursor: [number, number] | null;
      dir: Direction;
    }
  | {
      type: "FINISH_ROUND";
      finalSecs: number;
      isRecord: boolean;
      xpGained: number;
      dailyRecord?: CrosswordDailyRecord | null;
      isNewDailyBest?: boolean;
    }
  | { type: "EXIT_TO_SETUP" }
  | { type: "SET_FIELD"; key: keyof CrosswordRoundState; value: SetUpdater<unknown> };

export function crosswordRoundReducer(
  state: CrosswordRoundState,
  action: RoundAction,
): CrosswordRoundState {
  switch (action.type) {
    case "RESET_FOR_BOOK":
      return createInitialRoundState(action.bookId);
    case "START_ROUND":
      return {
        ...createInitialRoundState(state.scopedBookId),
        phase: "playing",
        puzzle: action.puzzle,
        dailySeed: action.dailySeed,
        cursor: action.cursor,
        dir: action.dir,
        liveMsg: action.liveMsg,
      };
    case "RESUME_DRAFT":
      return {
        ...createInitialRoundState(state.scopedBookId),
        phase: "playing",
        puzzle: action.puzzle,
        dailySeed: action.dailySeed,
        inputs: action.inputs,
        solved: action.solved,
        hints: action.hints,
        wrongChecked: action.wrongChecked,
        missedWords: action.missedWords,
        hintedWords: action.hintedWords,
        cursor: action.cursor,
        dir: action.dir,
        liveMsg: "ادامهٔ جدول ناتمام",
      };
    case "FINISH_ROUND":
      return {
        ...state,
        phase: "done",
        finalSecs: action.finalSecs,
        isRecord: action.isRecord,
        xpGained: action.xpGained,
        dailyRecord: action.dailyRecord ?? null,
        isNewDailyBest: action.isNewDailyBest ?? false,
      };
    case "EXIT_TO_SETUP":
      return {
        ...state,
        phase: "setup",
        exitAsk: false,
      };
    case "SET_FIELD": {
      const prev = state[action.key];
      const next = typeof action.value === "function"
        ? (action.value as (p: unknown) => unknown)(prev)
        : action.value;
      return Object.is(prev, next) ? state : { ...state, [action.key]: next };
    }
  }
}
