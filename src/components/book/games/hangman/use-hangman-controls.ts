"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { touchStreak } from "@/lib/streak-store";
import { recordStudySession } from "@/lib/goal-store";
import { stopSpeaking } from "@/lib/speak";
import { bumpPlays, faNum, loadBest, saveAttempt, saveBest } from "../shared";
import { playSound, toggleSoundMuted, isSoundMuted } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { useGamePause } from "../kit/use-pause";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import { type GameSessionTracker } from "../kit/telemetry";
import { levelScore, scopeWithLevel, type DifficultyKey } from "../kit/difficulty";
import { useHintCoach } from "../kit/hint-coach";
import { ALL_LESSONS, GAME_KEY, POP_MS, type BestRecord, type DetailRow, type Phase } from "./engine";

export function useHangmanControls(
  activeBookId: string,
  lesson: number,
  count: number,
  level: DifficultyKey,
  deckLength: number,
  phase: Phase,
  setPhase: (p: Phase) => void,
  setLiveMsg: (msg: string) => void,
  setIsRecord: (rec: boolean) => void,
  hasProgress: boolean,
) {
  const hint = useHintCoach(GAME_KEY);
  const hintRef = useRef(hint);
  useEffect(() => {
    hintRef.current = hint;
  });

  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    if (phase === "playing") setLiveMsg(p ? "بازی متوقف شد ⏸" : "ادامهٔ بازی ▶");
  });
  const [exitAsk, setExitAsk] = useState(false);
  const [muted, setMuted] = useState(isSoundMuted());
  useEffect(() => {
    const sync = () => setMuted(isSoundMuted());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const { open: tutorialOpen, openHelp: openTutorial, close: closeTutorial } = useAutoTutorial(
    GAME_KEY,
    phase === "setup",
  );
  const pausedForHelpRef = useRef(false);
  const handleHelp = useCallback(() => {
    if (phase === "playing") {
      pausedForHelpRef.current = true;
      pauseGame();
    }
    openTutorial();
  }, [openTutorial, pauseGame, phase]);
  const handleTutorialOpenChange = useCallback(
    (o: boolean) => {
      if (!o) {
        closeTutorial();
        if (pausedForHelpRef.current) {
          pausedForHelpRef.current = false;
          resume();
        }
      }
    },
    [closeTutorial, resume],
  );

  const sessionRef = useRef<GameSessionTracker | null>(null);
  const locked = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const popTimer = useRef<number | undefined>(undefined);
  const secsRef = useRef(0);
  const [secs, setSecs] = useState(0);
  const [popIdx, setPopIdx] = useState<number | null>(null);

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    const t = window.setInterval(() => {
      secsRef.current += 1;
      setSecs((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase, paused]);

  const clearRoundTimers = useCallback(() => {
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    if (popTimer.current !== undefined) window.clearTimeout(popTimer.current);
    locked.current = false;
  }, []);

  useEffect(() => {
    clearRoundTimers();
    secsRef.current = 0;
    pausedForHelpRef.current = false;
    stopSpeaking();
    sessionRef.current?.abandon("exit");
  }, [activeBookId, clearRoundTimers]);

  useEffect(() => {
    return () => {
      sessionRef.current?.abandon("unmount");
      stopSpeaking();
      if (timer.current !== undefined) window.clearTimeout(timer.current);
      if (popTimer.current !== undefined) window.clearTimeout(popTimer.current);
    };
  }, []);

  const popBalloon = useCallback((i: number) => {
    playSound("wrong");
    buzz("error");
    setPopIdx(i);
    if (popTimer.current !== undefined) window.clearTimeout(popTimer.current);
    popTimer.current = window.setTimeout(() => setPopIdx(null), POP_MS + 20);
  }, []);

  const finish = useCallback(
    (finalDetail: DetailRow[]) => {
      const correct = finalDetail.filter((d) => d.ok).length;
      touchStreak();
      recordStudySession();
      bumpPlays(activeBookId, GAME_KEY);
      sessionRef.current?.end("finish");
      playSound("finish");
      buzz("success");
      saveAttempt(activeBookId, GAME_KEY, {
        lesson: lesson === ALL_LESSONS ? 0 : lesson,
        total: deckLength,
        correct,
        duration: secsRef.current,
        detail: { words: finalDetail, level },
      });
      const scaled = levelScore(correct, level);
      const recScope = scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${count}`, level);
      const prev = loadBest<BestRecord>(activeBookId, GAME_KEY, recScope);
      if (!prev || scaled > prev.score) {
        saveBest<BestRecord>(activeBookId, GAME_KEY, recScope, { score: scaled });
        setIsRecord(true);
        playSound("record");
        buzz("record");
        toast.success(`رکورد جدید! ${faNum(correct)} برد از ${faNum(deckLength)} 🏆`);
      } else toast.success(`دور تمام شد — ${faNum(correct)} برد از ${faNum(deckLength)}`);
      setPhase("done");
    },
    [activeBookId, lesson, count, deckLength, level, setIsRecord, setPhase],
  );

  const handleExitClick = useCallback(() => {
    stopSpeaking();
    if (hasProgress) setExitAsk(true);
    else {
      clearRoundTimers();
      sessionRef.current?.abandon("exit");
      resume();
      setPhase("setup");
    }
  }, [clearRoundTimers, hasProgress, resume, setPhase]);

  const handleConfirmExit = useCallback(() => {
    sessionRef.current?.abandon("exit");
    clearRoundTimers();
    stopSpeaking();
    setExitAsk(false);
    resume();
    setPhase("setup");
  }, [clearRoundTimers, resume, setPhase]);

  return {
    hint, hintRef, paused, resume, togglePause, exitAsk, setExitAsk,
    muted, onMuteToggle: () => setMuted(toggleSoundMuted()),
    tutorialOpen, handleHelp, handleTutorialOpenChange,
    sessionRef, locked, timer, secsRef, secs, setSecs,
    popIdx, setPopIdx, clearRoundTimers, popBalloon, finish,
    handleExitClick, handleConfirmExit,
  };
}
