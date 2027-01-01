"use client";

import { useCallback, useMemo, useState } from "react";
import { faNum } from "../shared";
import type { CrosswordPuzzle, Direction, Placement } from "./generator";
import {
  applyUndoSnapshot, computeClearWordInputs, hasClearableLetters,
  hasUndoableChange, pushHistorySnapshot, type HistorySnapshot,
} from "./crossword-history";
import { emitKeyTapFeedback } from "./crossword-feedback";

type StateSet<T> = React.Dispatch<React.SetStateAction<T>>;

interface UseCrosswordHistoryArgs {
  puzzle: CrosswordPuzzle | null;
  currentWord: Placement | null;
  inputs: Record<string, string>;
  setInputs: StateSet<Record<string, string>>;
  cursor: [number, number] | null;
  setCursor: StateSet<[number, number] | null>;
  dir: Direction;
  setDir: StateSet<Direction>;
  lockedCells: ReadonlySet<string>;
  setWrongCells: StateSet<Set<string>>;
  setLiveMsg: (msg: string) => void;
  isFinishing: () => boolean;
}

/** مدیریت پشتهٔ محدود واگرد (Undo) و پاک‌سازی واژهٔ فعال؛ با تغییر پازل به‌صورت خودکار ریست می‌شود */
export function useCrosswordHistory({
  puzzle, currentWord, inputs, setInputs, cursor, setCursor, dir, setDir,
  lockedCells, setWrongCells, setLiveMsg, isFinishing,
}: UseCrosswordHistoryArgs) {
  const [scopedPuzzle, setScopedPuzzle] = useState(puzzle);
  const [stack, setStack] = useState<HistorySnapshot[]>([]);

  if (scopedPuzzle !== puzzle) {
    setScopedPuzzle(puzzle);
    setStack([]);
  }

  const recordSnapshot = useCallback((snapInputs: Record<string, string>) => {
    setStack((prev) => pushHistorySnapshot(prev, { inputs: snapInputs, cursor, dir }));
  }, [cursor, dir]);

  const canUndo = useMemo(
    () => hasUndoableChange(stack, inputs, lockedCells),
    [stack, inputs, lockedCells],
  );
  const canClearWord = useMemo(
    () => hasClearableLetters(currentWord, inputs, lockedCells),
    [currentWord, inputs, lockedCells],
  );

  const undoLast = useCallback(() => {
    if (!puzzle || isFinishing()) return;
    const applied = applyUndoSnapshot(stack, inputs, lockedCells);
    if (!applied) {
      if (stack.length > 0) setStack([]);
      return;
    }
    emitKeyTapFeedback();
    setStack(applied.nextStack);
    setInputs(applied.nextInputs);
    setWrongCells(new Set());
    if (applied.nextCursor) setCursor(applied.nextCursor);
    setDir(applied.nextDir);
    setLiveMsg("آخرین تغییر واگرد شد");
  }, [puzzle, isFinishing, stack, inputs, lockedCells, setInputs, setWrongCells, setCursor, setDir, setLiveMsg]);

  const clearCurrentWord = useCallback(() => {
    if (!puzzle || !currentWord || isFinishing()) return;
    const cleared = computeClearWordInputs(currentWord, inputs, lockedCells);
    if (!cleared) return;
    emitKeyTapFeedback();
    recordSnapshot(inputs);
    setInputs(cleared.nextInputs);
    setWrongCells(new Set());
    if (cleared.nextCursor) setCursor(cleared.nextCursor);
    setLiveMsg(`${faNum(cleared.clearedCount)} حرف قفل‌نشدهٔ این واژه پاک شد`);
  }, [puzzle, currentWord, isFinishing, inputs, lockedCells, recordSnapshot, setInputs, setWrongCells, setCursor, setLiveMsg]);

  return { recordSnapshot, undoLast, clearCurrentWord, canUndo, canClearWord };
}
