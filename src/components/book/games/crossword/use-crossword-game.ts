"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { useBook, useBookData } from "@/lib/book-context";
import { stopSpeaking } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";
import { useSRSData } from "@/lib/srs-store";
import { loadBest, subscribeGameData } from "../shared";
import { toggleSoundMuted, isSoundMuted } from "../kit/sound-engine";
import { useGamePause } from "../kit/use-pause";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import type { GameSessionTracker } from "../kit/telemetry";
import { loadLevelPref, saveLevelPref, scopeWithLevel, type DifficultyKey } from "../kit/difficulty";
import { useHintCoach } from "../kit/hint-coach";
import type { Candidate, Direction } from "./generator";
import { ALL_LESSONS, COUNT_OPTIONS, GAME_KEY, getDifficultyRules, resolveCrosswordLesson, type BestRecord, type Phase } from "./types";
import type { MissedWord } from "./draft";
import { buildCandidatePool, countWeakCandidates } from "./crossword-pool";
import { loadCrosswordDailyRecord } from "./daily-record";
import { useCrosswordDraftSync } from "./use-crossword-draft-sync";
import { useCrosswordActions } from "./use-crossword-actions";
import { useCrosswordTimer } from "./use-crossword-timer";
import {
  createInitialRoundState, crosswordRoundReducer, type CrosswordRoundState, type SetUpdater,
} from "./use-crossword-round-state";
import { useCrosswordSession } from "./use-crossword-session";

export function useCrosswordGame() {
  const data = useBookData();
  const { bookId } = useBook();
  const bid = bookId ?? "vision-one";
  const { speed } = useVoiceSpeed();

  const [round, dispatch] = useReducer(crosswordRoundReducer, bid, createInitialRoundState);
  const [rawLesson, setLesson] = useState<number>(ALL_LESSONS);
  const lesson = resolveCrosswordLesson(rawLesson, data.vocab.lessons);
  const [wordCount, setWordCount] = useState<number>(6);
  const [level, setLevel] = useState<DifficultyKey>(() => loadLevelPref(GAME_KEY));
  const [muted, setMuted] = useState(isSoundMuted());

  if (round.scopedBookId !== bid) {
    dispatch({ type: "RESET_FOR_BOOK", bookId: bid });
    if (rawLesson !== lesson) setLesson(lesson);
  }

  const setField = useCallback(<K extends keyof CrosswordRoundState>(key: K, value: SetUpdater<CrosswordRoundState[K]>) => {
    dispatch({ type: "SET_FIELD", key, value: value as SetUpdater<unknown> });
  }, []);
  const setPhase = useCallback((v: SetUpdater<Phase>) => setField("phase", v), [setField]);
  const setInputs = useCallback((v: SetUpdater<Record<string, string>>) => setField("inputs", v), [setField]);
  const setCursor = useCallback((v: SetUpdater<[number, number] | null>) => setField("cursor", v), [setField]);
  const setDir = useCallback((v: SetUpdater<Direction>) => setField("dir", v), [setField]);
  const setSolved = useCallback((v: SetUpdater<Set<number>>) => setField("solved", v), [setField]);
  const setHints = useCallback((v: SetUpdater<number>) => setField("hints", v), [setField]);
  const setLiveMsg = useCallback((msg: string) => setField("liveMsg", msg), [setField]);
  const setWrongChecked = useCallback((v: SetUpdater<number>) => setField("wrongChecked", v), [setField]);
  const setMissedWords = useCallback((v: SetUpdater<MissedWord[]>) => setField("missedWords", v), [setField]);
  const setExitAsk = useCallback((v: SetUpdater<boolean>) => setField("exitAsk", v), [setField]);
  const setDiscardAsk = useCallback((v: SetUpdater<boolean>) => setField("discardAsk", v), [setField]);

  const prevBookRef = useRef(bid);
  const sessionRef = useRef<GameSessionTracker | null>(null);
  const missedWordsRef = useRef(round.missedWords);
  const hintedWordsRef = useRef<string[]>(round.hintedWords);
  useEffect(() => { missedWordsRef.current = round.missedWords; }, [round.missedWords]);
  const hint = useHintCoach(GAME_KEY);
  const hintRef = useRef(hint);
  useEffect(() => { hintRef.current = hint; });

  const recordHintedWords = useCallback((words: string[]) => {
    if (words.length === 0) return;
    const merged = Array.from(new Set([...hintedWordsRef.current, ...words]));
    hintedWordsRef.current = merged;
    setField("hintedWords", merged);
  }, [setField]);

  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    if (round.phase === "playing") setLiveMsg(p ? "بازی متوقف شد" : "ادامهٔ بازی");
  });
  const resumeRef = useRef(resume);
  useEffect(() => { resumeRef.current = resume; }, [resume]);
  const timer = useCrosswordTimer(round.phase === "playing" && !paused);
  const timerResetRef = useRef(timer.resetTimer);
  useEffect(() => { timerResetRef.current = timer.resetTimer; }, [timer.resetTimer]);

  const { open: tutorialOpen, openHelp: openTutorial, close: closeTutorial } = useAutoTutorial(GAME_KEY, round.phase === "setup");
  const pausedForHelpRef = useRef(false);
  const handleHelp = useCallback(() => {
    if (round.phase === "playing") { pausedForHelpRef.current = true; pauseGame(); }
    openTutorial();
  }, [openTutorial, pauseGame, round.phase]);
  const handleTutorialOpenChange = useCallback((o: boolean) => {
    if (!o) { closeTutorial(); if (pausedForHelpRef.current) { pausedForHelpRef.current = false; resume(); } }
  }, [closeTutorial, resume]);

  const handleLevelChange = useCallback((lv: DifficultyKey) => {
    setLevel(lv);
    saveLevelPref(GAME_KEY, lv);
    if (lv === "easy") setWordCount((n) => Math.min(n, COUNT_OPTIONS[0]!));
    else if (lv === "hard") setWordCount((n) => Math.max(n, COUNT_OPTIONS[COUNT_OPTIONS.length - 1]!));
  }, []);

  const difficultyRules = useMemo(() => getDifficultyRules(level), [level]);
  const srsData = useSRSData();
  const pool = useMemo<Candidate[]>(
    () => buildCandidatePool(lesson === ALL_LESSONS ? data.vocab.all : data.vocab.ofLesson(lesson)),
    [data.vocab, lesson],
  );
  const weakCount = useMemo(() => countWeakCandidates(pool, srsData), [pool, srsData]);
  const scope = scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${wordCount}`, level);
  const best = useSyncExternalStore(subscribeGameData, () => {
    const b = loadBest<BestRecord>(bid, GAME_KEY, scope);
    return b && typeof b.time === "number" ? b.time : null;
  }, () => null);
  const todayDailyRecord = useSyncExternalStore(subscribeGameData, () => loadCrosswordDailyRecord(bid), () => null);

  const { savedDraft, flushDraftRef } = useCrosswordDraftSync({
    bid, scopedBookId: round.scopedBookId, phase: round.phase, puzzle: round.puzzle, lesson, wordCount,
    inputs: round.inputs, solved: round.solved, hints: round.hints, getSecs: timer.getSecs,
    dailySeed: round.dailySeed, wrongChecked: round.wrongChecked,
    missedWords: round.missedWords, hintedWords: round.hintedWords,
  });

  const finishRef = useRef<(hintsUsed?: number) => void>(() => {});
  const finishProxy = useCallback((hintsUsed?: number) => finishRef.current(hintsUsed), []);
  const act = useCrosswordActions({
    bookId: bid, puzzle: round.puzzle, phase: round.phase, paused, exitAsk: round.exitAsk,
    speed, maxHints: difficultyRules.maxHints, inputs: round.inputs, setInputs,
    cursor: round.cursor, setCursor, dir: round.dir, setDir, solved: round.solved, setSolved,
    hints: round.hints, setHints, setWrongChecked, setMissedWords, recordHintedWords,
    setLiveMsg, hintRef, onAllSolved: timer.pauseTimer, finishPuzzle: finishProxy,
  });
  const { clearActionTimers, setWrongCells, setCascadeCells } = act;

  const session = useCrosswordSession({
    bid, lesson, setLesson, wordCount, setWordCount, level, difficultyRules, scope, pool,
    savedDraft, round, dispatch, setExitAsk, setDiscardAsk, getSecs: timer.getSecs,
    resetTimer: timer.resetTimer, resume, clearActionTimers, setWrongCells, setCascadeCells,
    flushDraftRef, sessionRef, missedWordsRef, hintedWordsRef, hintRef,
  });
  useEffect(() => { finishRef.current = session.finishPuzzle; }, [session.finishPuzzle]);

  useEffect(() => {
    if (prevBookRef.current === bid) return;
    prevBookRef.current = bid;
    timerResetRef.current(0);
    pausedForHelpRef.current = false;
    hintedWordsRef.current = [];
    missedWordsRef.current = [];
    hintRef.current.reset();
    resumeRef.current();
    stopSpeaking();
    clearActionTimers();
    sessionRef.current?.abandon("exit");
    sessionRef.current = null;
  }, [bid, clearActionTimers]);

  useEffect(() => () => {
    flushDraftRef.current(); sessionRef.current?.abandon("unmount"); sessionRef.current = null;
    stopSpeaking(); clearActionTimers();
  }, [clearActionTimers, flushDraftRef]);
  return {
    data, ...round, setPhase, lesson, setLesson, wordCount, setWordCount, level, difficultyRules, handleLevelChange,
    pool, weakCount, best, todayDailyRecord, savedDraft, setDiscardAsk, timerStore: timer.store,
    paused, resume, togglePause, setExitAsk, muted, onMuteToggle: () => setMuted(toggleSoundMuted()),
    tutorialOpen, handleHelp, handleTutorialOpenChange, hint, ...session, ...act,
  };
}
