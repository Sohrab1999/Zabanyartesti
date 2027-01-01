// ─── مدل اسکیمای نسخهٔ ۲ Draft جدول متقاطع + توابع خالص نگاشت و بازیابی ───

import {
  cellKey, cellsOf, draftCellKey, parseDraftCellKey, parseKey,
  type CrosswordPuzzle, type Direction,
} from "./grid-math";

export const DRAFT_VERSION = 2;
export const DRAFT_TTL_MS = 72 * 60 * 60 * 1000;
export const MAX_FUTURE_SKEW_MS = 5 * 60 * 1000;
export const MAX_BOOK_ID_LEN = 80;
export const MAX_SEED_LEN = 120;
export const MAX_WORD_TEXT_LEN = 80;
export const MAX_MEANING_LEN = 240;
export const MAX_MISSED_WORDS = 30;

export interface MissedWord {
  front: string;
  back: string;
}

export interface CrosswordDraft {
  version: number;
  bookId: string;
  lesson: number;
  wordCount: number;
  cells: Record<string, string>;
  savedAt: number;
  puzzle: CrosswordPuzzle;
  solved: number[];
  hints: number;
  secs: number;
  dailySeed: string | null;
  wrongChecked: number;
  missedWords: MissedWord[];
  hintedWords?: string[];
}

/** تبدیل نقشهٔ حروف داخلی (`"r:c"`) به فرمت ذخیره‌سازی Draft (`"r,c"`) */
export function buildDraftCells(inputs: Record<string, string>): Record<string, string> {
  const cells: Record<string, string> = {};
  for (const [k, v] of Object.entries(inputs)) {
    if (!v || !/^[A-Z]$/.test(v)) continue;
    const [r, c] = parseKey(k);
    if (Number.isInteger(r) && Number.isInteger(c) && r >= 0 && c >= 0) {
      cells[draftCellKey(r, c)] = v;
    }
  }
  return cells;
}

/** بازسازی نقشهٔ حروف، واژگان حل‌شده و مکان‌نمای اولیه از یک Draft معتبر */
export function restoreDraftState(draft: CrosswordDraft): {
  inputs: Record<string, string>;
  solvedSet: Set<number>;
  cursor: [number, number];
  dir: Direction;
} {
  const inputs: Record<string, string> = {};
  for (const [k, v] of Object.entries(draft.cells)) {
    const coord = parseDraftCellKey(k);
    if (coord) inputs[cellKey(coord[0], coord[1])] = v;
  }
  const solvedSet = new Set<number>(draft.solved);
  for (const p of draft.puzzle.placements) {
    if (solvedSet.has(p.id)) {
      cellsOf(p).forEach(([r, c], i) => {
        inputs[cellKey(r, c)] = p.word[i]!;
      });
    }
  }
  const targetP = draft.puzzle.placements.find((p) => !solvedSet.has(p.id)) ?? draft.puzzle.placements[0]!;
  const cursor: [number, number] =
    cellsOf(targetP).find(([r, c]) => !inputs[cellKey(r, c)]) ?? [targetP.row, targetP.col];
  return { inputs, solvedSet, cursor, dir: targetP.dir };
}
