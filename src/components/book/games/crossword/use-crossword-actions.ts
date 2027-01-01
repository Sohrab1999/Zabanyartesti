"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { faNum } from "../shared";
import type { useHintCoach } from "../kit/hint-coach";
import { cellKey, type CrosswordPuzzle, type Direction, type Placement } from "./generator";
import { FINISH_MS, POP_MS, SHAKE_MS } from "./types";
import { collectHintedWordsForCell } from "./attempt-summary";
import {
  computeActiveWordCells, computeBackspaceStep, computeCascadeCells, computeLockedCells,
  computeNextCursor, evaluateWordErrors, findNewlySolved, pickHintTarget,
  resolveCellSelection, resolveCurrentWord,
} from "./crossword-engine";
import { findAdjacentClue, findEntryCellForClue, findNextUnsolvedClue } from "./clue-navigation";
import { emitKeyTapFeedback, emitSolvedWordsFeedback, emitWrongWordFeedback } from "./crossword-feedback";
import { useCrosswordHistory } from "./use-crossword-history";
import { useCrosswordKeyboard } from "./use-crossword-keyboard";

type StateSet<T> = React.Dispatch<React.SetStateAction<T>>;
interface UseCrosswordActionsArgs {
  bookId: string; puzzle: CrosswordPuzzle | null; phase: "setup" | "playing" | "done";
  paused: boolean; exitAsk: boolean; speed: number; maxHints: number | null;
  inputs: Record<string, string>; setInputs: StateSet<Record<string, string>>;
  cursor: [number, number] | null; setCursor: StateSet<[number, number] | null>;
  dir: Direction; setDir: StateSet<Direction>; solved: Set<number>; setSolved: StateSet<Set<number>>;
  hints: number; setHints: StateSet<number>; setWrongChecked: StateSet<number>;
  setMissedWords: StateSet<{ front: string; back: string }[]>;
  recordHintedWords: (words: string[]) => void; setLiveMsg: (msg: string) => void;
  hintRef: React.MutableRefObject<ReturnType<typeof useHintCoach>>;
  onAllSolved: () => void; finishPuzzle: (hintsUsed?: number) => void;
}

export function useCrosswordActions({
  bookId, puzzle, phase, paused, exitAsk, speed, maxHints, inputs, setInputs, cursor, setCursor, dir, setDir,
  solved, setSolved, hints, setHints, setWrongChecked, setMissedWords, recordHintedWords, setLiveMsg,
  hintRef, onAllSolved, finishPuzzle,
}: UseCrosswordActionsArgs) {
  const [scopedBook, setScopedBook] = useState(bookId);
  const [wrongCells, setWrongCells] = useState<Set<string>>(new Set());
  const [cascadeCells, setCascadeCells] = useState<Map<string, number>>(new Map());
  const wrongClearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cascadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintsRef = useRef(hints);
  useEffect(() => { hintsRef.current = hints; }, [hints]);

  if (scopedBook !== bookId) { setScopedBook(bookId); setWrongCells(new Set()); setCascadeCells(new Map()); }
  const clearActionTimers = useCallback(() => {
    if (wrongClearTimer.current) { clearTimeout(wrongClearTimer.current); wrongClearTimer.current = null; }
    if (cascadeTimer.current) { clearTimeout(cascadeTimer.current); cascadeTimer.current = null; }
    if (finishTimer.current) { clearTimeout(finishTimer.current); finishTimer.current = null; }
  }, []);
  const currentWord = useMemo<Placement | null>(() => resolveCurrentWord(puzzle, cursor, dir), [puzzle, cursor, dir]);
  const activeWordCells = useMemo(() => computeActiveWordCells(currentWord), [currentWord]);
  const lockedCells = useMemo(() => computeLockedCells(puzzle, solved), [puzzle, solved]);
  const isFinishing = useCallback(() => finishTimer.current !== null, []);
  const history = useCrosswordHistory({
    puzzle, currentWord, inputs, setInputs, cursor, setCursor, dir, setDir, lockedCells, setWrongCells, setLiveMsg, isFinishing,
  });
  const { recordSnapshot, undoLast } = history;

  const checkSolvedWords = useCallback((nextInputs: Record<string, string>, hintsAfter?: number): boolean => {
    if (!puzzle) return false;
    const newlySolved = findNewlySolved(puzzle, solved, nextInputs);
    if (newlySolved.length === 0) return false;
    const nextSolved = new Set(solved);
    for (const p of newlySolved) nextSolved.add(p.id);
    setSolved(nextSolved);
    setCascadeCells(computeCascadeCells(newlySolved));
    if (cascadeTimer.current) clearTimeout(cascadeTimer.current);
    cascadeTimer.current = setTimeout(() => setCascadeCells(new Map()), POP_MS);
    setLiveMsg(emitSolvedWordsFeedback(newlySolved, nextSolved.size, puzzle.placements.length, speed));
    const allDone = nextSolved.size >= puzzle.placements.length;
    if (allDone && !finishTimer.current) {
      onAllSolved();
      finishTimer.current = setTimeout(() => { finishTimer.current = null; finishPuzzle(hintsAfter); }, FINISH_MS);
      return false;
    }
    if (!allDone && currentWord && nextSolved.has(currentWord.id)) {
      const nextClue = findNextUnsolvedClue(puzzle, currentWord, nextSolved);
      if (nextClue) { setDir(nextClue.dir); setCursor(findEntryCellForClue(nextClue, nextInputs)); return true; }
    }
    return false;
  }, [puzzle, solved, currentWord, speed, setSolved, setDir, setCursor, setLiveMsg, onAllSolved, finishPuzzle]);

  const typeChar = useCallback((ch: string) => {
    if (!puzzle || !cursor || finishTimer.current) return;
    const [r, c] = cursor, k = cellKey(r, c);
    if (lockedCells.has(k)) {
      const nextPos = computeNextCursor(currentWord, r, c, inputs);
      if (nextPos) setCursor(nextPos);
      return;
    }
    const upper = ch.toUpperCase();
    if (!/^[A-Z]$/.test(upper)) return;
    emitKeyTapFeedback(); recordSnapshot(inputs);
    const next = { ...inputs, [k]: upper };
    setInputs(next);
    setWrongCells((prev) => { if (!prev.has(k)) return prev; const s = new Set(prev); s.delete(k); return s; });
    if (!checkSolvedWords(next)) {
      const nextPos = computeNextCursor(currentWord, r, c, next);
      if (nextPos) setCursor(nextPos);
    }
  }, [puzzle, cursor, lockedCells, currentWord, inputs, recordSnapshot, setInputs, setCursor, checkSolvedWords]);

  const backspace = useCallback(() => {
    if (finishTimer.current) return;
    const step = computeBackspaceStep(puzzle, cursor, currentWord, inputs, lockedCells);
    if (step.nextCursor) setCursor(step.nextCursor);
    if (step.nextInputs) { recordSnapshot(inputs); setInputs(step.nextInputs); }
  }, [puzzle, cursor, currentWord, inputs, lockedCells, recordSnapshot, setInputs, setCursor]);

  const selectCell = useCallback((r: number, c: number) => {
    const sel = resolveCellSelection(puzzle, cursor, dir, r, c);
    if (!sel) return;
    setCursor(sel.nextCursor);
    if (sel.nextDir !== dir) setDir(sel.nextDir);
  }, [puzzle, cursor, dir, setCursor, setDir]);

  const checkCurrentWord = useCallback(() => {
    if (!puzzle || !currentWord || finishTimer.current) return;
    const { badCells, chosenPattern } = evaluateWordErrors(puzzle, currentWord, inputs);
    if (badCells.length === 0) { toast.info("حروف واردشده در این واژه فعلاً درست‌اند."); setLiveMsg("حروف واردشده در این واژه درست‌اند"); return; }
    emitWrongWordFeedback();
    setWrongCells(new Set(badCells)); setWrongChecked((n) => n + badCells.length);
    setMissedWords((prev) => prev.some((m) => m.front === currentWord.raw) ? prev : [...prev, { front: currentWord.raw, back: currentWord.meaning }]);
    hintRef.current.recordMistake({ prompt: currentWord.meaning, answer: currentWord.raw, chosen: chosenPattern });
    setLiveMsg(`${faNum(badCells.length)} حرف نادرست در این واژه مشخص شد`);
    if (wrongClearTimer.current) clearTimeout(wrongClearTimer.current);
    wrongClearTimer.current = setTimeout(() => setWrongCells(new Set()), SHAKE_MS);
  }, [puzzle, currentWord, inputs, setWrongChecked, setMissedWords, hintRef, setLiveMsg]);

  const revealHint = useCallback(() => {
    if (!puzzle || !cursor || finishTimer.current) return;
    if (maxHints !== null && hintsRef.current >= maxHints) {
      const msg = `سقف راهنمای این سطح (${faNum(maxHints)} بار) پر شده است`;
      toast.info(msg); setLiveMsg(msg); return;
    }
    const picked = pickHintTarget(puzzle, cursor, currentWord, inputs);
    if (!picked) { toast.info("این واژه کامل است!"); return; }
    emitKeyTapFeedback();
    recordHintedWords(collectHintedWordsForCell(puzzle, solved, picked.cell[0], picked.cell[1]));
    const next = { ...inputs, [picked.key]: picked.letter };
    const nextHints = hintsRef.current + 1;
    hintsRef.current = nextHints;
    setInputs(next); setCursor(picked.cell); setHints(nextHints);
    setLiveMsg(`راهنما: حرف ${picked.letter} آشکار شد`);
    checkSolvedWords(next, nextHints);
  }, [puzzle, cursor, maxHints, inputs, currentWord, solved, recordHintedWords, setInputs, setCursor, setHints, setLiveMsg, checkSolvedWords]);

  const selectClue = useCallback((p: Placement) => {
    setDir(p.dir); setCursor(findEntryCellForClue(p, inputs));
  }, [inputs, setDir, setCursor]);
  const stepClue = useCallback((delta: 1 | -1) => {
    const target = findAdjacentClue(puzzle, currentWord, delta);
    if (target) selectClue(target);
  }, [puzzle, currentWord, selectClue]);

  useCrosswordKeyboard({ puzzle, phase, paused, exitAsk, cursor, typeChar, backspace, setDir, setCursor, stepClue, undoLast });
  return {
    currentWord, activeWordCells, lockedCells, wrongCells, setWrongCells, cascadeCells, setCascadeCells,
    clearActionTimers, typeChar, backspace, selectCell, checkCurrentWord, revealHint, selectClue, stepClue,
    undoLast, clearCurrentWord: history.clearCurrentWord, canUndo: history.canUndo, canClearWord: history.canClearWord,
  };
}
