"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useBook, useBookData } from "@/lib/book-context";
import { stopSpeaking } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";
import { subscribeGameData } from "../shared";
import { countWeak } from "../kit/smart-pick";
import { isSoundMuted } from "../kit/sound-engine";
import { useGamePause } from "../kit/use-pause";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import { type GameSessionTracker } from "../kit/telemetry";
import { resolveActiveStreak, todayKey } from "./helpers";
import { GAME_KEY, MAX_ROWS, WORD_LEN } from "./constants";
import { EMPTY_META_SNAPSHOT, getDailyStateSnapshot, getWordleMetaSnapshot } from "./daily-store";
import { EMPTY_WORDLE_STATS, getWordleStatsSnapshot } from "./stats-store";
import {
  buildKeyStatusMap, buildWordlePools, filterPoolByLesson, getEligibleLessons, pickDailyWord,
} from "./wordle-engine";
import type { BestMoves, DailyState, MetaSnapshot, Mode, Phase, WordLevel, WordleBookStats } from "./types";
import { useWordleActions } from "./use-wordle-actions";
import { useWordleKeyboard } from "./use-wordle-keyboard";

export function useWordleGame() {
  const data = useBookData();
  const { bookId } = useBook();
  const activeBookId: string = bookId ?? "";

  const [scopedBookId, setScopedBookId] = useState(activeBookId);
  const [activeDayKey, setActiveDayKey] = useState<string>(() => todayKey());
  const [phase, setPhase] = useState<Phase>("setup"), [mode, setMode] = useState<Mode>("daily"), [wordLen, setWordLen] = useState<WordLevel>(5);
  const [selectedLesson, setSelectedLesson] = useState<number | null>(null), [hardMode, setHardMode] = useState(false);
  const [guesses, setGuesses] = useState<string[]>([]), [answer, setAnswer] = useState(""), [input, setInput] = useState("");
  const [revealRow, setRevealRow] = useState(-1), [flipCols, setFlipCols] = useState(0), [shakeKey, setShakeKey] = useState(0);
  const [isRecord, setIsRecord] = useState(false), [liveMsg, setLiveMsg] = useState(""), [finalSecs, setFinalSecs] = useState(0);
  const [dailyClosed, setDailyClosed] = useState(true), [exitAsk, setExitAsk] = useState(false), [muted, setMuted] = useState(isSoundMuted());

  if (scopedBookId !== activeBookId) {
    setScopedBookId(activeBookId); setPhase("setup"); setGuesses([]); setAnswer(""); setInput("");
    setSelectedLesson(null); setRevealRow(-1); setFlipCols(0); setShakeKey(0); setIsRecord(false);
    setLiveMsg(""); setFinalSecs(0); setDailyClosed(true); setExitAsk(false);
  }

  const { speed } = useVoiceSpeed();
  const locked = useRef(false), inputRef = useRef(""), timers = useRef<number[]>([]), startedAt = useRef(0), baseElapsedRef = useRef(0);
  const pausedAccumRef = useRef(0), pauseStartedRef = useRef(0), sessionRef = useRef<GameSessionTracker | null>(null);
  const recentWordsRef = useRef<Record<WordLevel, string[]>>({ 4: [], 5: [], 6: [] });

  useEffect(() => {
    const sync = (): void => setMuted(isSoundMuted());
    sync(); window.addEventListener("storage", sync); return () => window.removeEventListener("storage", sync);
  }, []);

  const pools = useMemo(() => buildWordlePools(data.vocab.all), [data.vocab]);
  const poolsByLen = pools.byLen;
  const eligibleLessons = useMemo(() => getEligibleLessons(poolsByLen[wordLen]), [poolsByLen, wordLen]);
  const effectiveLesson = selectedLesson !== null && eligibleLessons.some((l) => l.lesson === selectedLesson) ? selectedLesson : null;
  const infinitePool = useMemo(() => filterPoolByLesson(poolsByLen[wordLen], effectiveLesson), [poolsByLen, wordLen, effectiveLesson]);
  const dailyAnswer = useMemo(() => pickDailyWord(poolsByLen[5], activeBookId, activeDayKey), [poolsByLen, activeBookId, activeDayKey]);

  const dailyRaw = useSyncExternalStore<DailyState | null>(subscribeGameData, () => getDailyStateSnapshot(activeBookId), () => null);
  const rawMeta = useSyncExternalStore<MetaSnapshot>(subscribeGameData, () => getWordleMetaSnapshot(activeBookId), () => EMPTY_META_SNAPSHOT);
  const bookStats = useSyncExternalStore<WordleBookStats>(subscribeGameData, () => getWordleStatsSnapshot(activeBookId), () => EMPTY_WORDLE_STATS);

  const dailyToday = useMemo<DailyState | null>(() => {
    if (!dailyRaw || dailyRaw.date !== activeDayKey || poolsByLen[5].length === 0 || !dailyAnswer) return null;
    if (dailyRaw.status === "playing") {
      if (dailyRaw.guesses.some((g) => g === dailyAnswer)) return { ...dailyRaw, status: "won" };
      if (dailyRaw.guesses.length >= MAX_ROWS) return { ...dailyRaw, status: "lost" };
    }
    return dailyRaw;
  }, [dailyRaw, activeDayKey, dailyAnswer, poolsByLen]);

  const meta = useMemo<MetaSnapshot>(
    () => ({ ...rawMeta, activeStreak: resolveActiveStreak(rawMeta.streak, activeDayKey, dailyToday?.status) }),
    [rawMeta, activeDayKey, dailyToday?.status],
  );
  const weakCount = useMemo(() => {
    void bookStats.played;
    return countWeak(infinitePool, (w) => w.word.toLowerCase());
  }, [infinitePool, bookStats.played]);
  const bestForLen = useCallback(
    (n: WordLevel): BestMoves | null => (n === 4 ? meta.infBest4 : n === 5 ? meta.infBest : meta.infBest6),
    [meta.infBest, meta.infBest4, meta.infBest6],
  );

  const dailyLive = mode === "daily" && !dailyClosed && dailyToday !== null;
  const dailyPlayingView = dailyLive && (dailyToday.status === "playing" || revealRow !== -1);
  const dailyDoneView = dailyLive && !dailyPlayingView;
  const infinitePlaying = phase === "playing" && !dailyLive;
  const playingActive = dailyPlayingView || infinitePlaying;

  useEffect(() => {
    if (dailyPlayingView) return;
    const syncDay = () => { const now = todayKey(); setActiveDayKey((prev) => (prev === now ? prev : now)); };
    const onVis = () => { if (document.visibilityState === "visible") syncDay(); };
    syncDay(); window.addEventListener("focus", syncDay); document.addEventListener("visibilitychange", onVis);
    return () => { window.removeEventListener("focus", syncDay); document.removeEventListener("visibilitychange", onVis); };
  }, [dailyPlayingView]);

  const activeLen: WordLevel = dailyLive ? WORD_LEN : ((answer.length || wordLen) as WordLevel);
  const poolMap = pools.entryByLen[activeLen];
  const activeAnswer = dailyLive ? dailyAnswer : answer;
  const activeCommitted = dailyPlayingView ? dailyToday.guesses : guesses;
  const answerEntry = activeAnswer ? (poolMap.get(activeAnswer) ?? null) : null;
  const keyStatus = useMemo(() => buildKeyStatusMap(activeCommitted, activeAnswer, activeLen), [activeCommitted, activeAnswer, activeLen]);

  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    if (p) pauseStartedRef.current = Date.now();
    else if (pauseStartedRef.current) { pausedAccumRef.current += Date.now() - pauseStartedRef.current; pauseStartedRef.current = 0; }
    if (playingActive) setLiveMsg(p ? "بازی متوقف شد" : "ادامهٔ بازی");
  });

  const { open: tutorialOpen, openHelp: openTutorial, close: closeTutorial } = useAutoTutorial(GAME_KEY, phase === "setup");
  const pausedForHelpRef = useRef(false);
  const handleHelp = useCallback(() => { if (playingActive) { pausedForHelpRef.current = true; pauseGame(); } openTutorial(); }, [openTutorial, pauseGame, playingActive]);
  const handleTutorialOpenChange = useCallback((o: boolean) => { if (!o) { closeTutorial(); if (pausedForHelpRef.current) { pausedForHelpRef.current = false; resume(); } } }, [closeTutorial, resume]);

  useEffect(() => {
    sessionRef.current?.abandon("exit"); stopSpeaking();
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = []; locked.current = false; inputRef.current = ""; startedAt.current = 0; baseElapsedRef.current = 0;
    pausedAccumRef.current = 0; pauseStartedRef.current = 0;
    recentWordsRef.current = { 4: [], 5: [], 6: [] };
  }, [activeBookId]);

  useEffect(() => () => {
    sessionRef.current?.abandon("unmount"); stopSpeaking();
    for (const t of timers.current) window.clearTimeout(t);
  }, []);

  const act = useWordleActions({
    activeBookId, activeDayKey, speed, wordLen, poolsByLen, infinitePool, poolMap, hardMode, dailyToday, dailyAnswer,
    dailyPlayingView, activeLen, activeAnswer, activeCommitted,
    inputRef, setInput, setGuesses, setAnswer, setRevealRow, setFlipCols, setShakeKey,
    setIsRecord, setFinalSecs, setLiveMsg, setDailyClosed, setMode, setPhase,
    setExitAsk, resume, locked, timers, startedAt, baseElapsedRef,
    pausedAccumRef, pauseStartedRef, recentWordsRef, sessionRef,
  });

  useWordleKeyboard({
    active: playingActive, paused, exitAsk, tutorialOpen,
    onSubmit: act.submitGuess, onErase: act.eraseLetter, onTypeLetter: act.typeLetter,
  });

  const displayFinalSecs = dailyDoneView
    ? (dailyToday?.durationSecs ?? (finalSecs || dailyToday?.elapsedSecs || 0))
    : finalSecs;

  return {
    phase, setPhase, mode, setMode, wordLen, setWordLen, guesses, answer, input,
    selectedLesson: effectiveLesson, setSelectedLesson, eligibleLessons, infinitePool, weakCount,
    hardMode, setHardMode, bookStats, revealRow, flipCols, shakeKey, isRecord, liveMsg,
    finalSecs: displayFinalSecs, exitAsk, setExitAsk, muted, setMuted, poolsByLen, dailyToday,
    dailyAnswer, activeDayKey, meta, bestForLen, dailyPlayingView, dailyDoneView, infinitePlaying,
    activeLen, activeAnswer, activeCommitted, answerEntry, keyStatus, paused, resume, togglePause,
    tutorialOpen, handleHelp, handleTutorialOpenChange, ...act,
  };
}
