"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { touchStreak } from "@/lib/streak-store";
import { recordStudySession } from "@/lib/goal-store";
import { stopSpeaking } from "@/lib/speak";
import { bumpPlays, faNum, fmtTime, loadBest, saveAttempt, saveBest } from "../shared";
import { playSound, toggleSoundMuted, isSoundMuted } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { useGamePause } from "../kit/use-pause";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import { type GameSessionTracker } from "../kit/telemetry";
import type { DifficultyKey } from "../kit/difficulty";
import { useHintCoach } from "../kit/hint-coach";
import { ALL_LESSONS, GAME_KEY, type BestRecord, type Phase, type Puzzle } from "./engine";

export function useWordSearchControls(
  bid: string,
  lesson: number,
  scope: string,
  level: DifficultyKey,
  puzzle: Puzzle | null,
  phase: Phase,
  setPhase: (p: Phase) => void,
  setLiveMsg: (msg: string) => void,
  setFinalSecs: (s: number | null) => void,
  setIsRecord: (rec: boolean) => void,
  hasProgress: boolean,
) {
  const startedAtRef = useRef(0);
  const endedAtRef = useRef(0);
  const popTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const secsRef = useRef(0);
  const [secs, setSecs] = useState(0);

  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    if (phase === "playing") setLiveMsg(p ? "بازی متوقف شد ⏸" : "ادامهٔ بازی ▶");
  });
  const [exitAsk, setExitAsk] = useState(false);
  const hint = useHintCoach(GAME_KEY);
  const hintRef = useRef(hint);
  useEffect(() => {
    hintRef.current = hint;
  });
  const [muted, setMuted] = useState(isSoundMuted());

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
  const [scopedBookId, setScopedBookId] = useState(bid);
  if (scopedBookId !== bid) {
    setScopedBookId(bid);
    setSecs(0);
    setExitAsk(false);
  }

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    const t = window.setInterval(() => {
      secsRef.current += 1;
      setSecs((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase, paused]);

  const clearRoundTimers = useCallback(() => {
    if (popTimer.current) clearTimeout(popTimer.current);
    if (shakeTimer.current) clearTimeout(shakeTimer.current);
    if (finishTimer.current) clearTimeout(finishTimer.current);
  }, []);

  useEffect(() => {
    sessionRef.current?.abandon("exit");
    stopSpeaking();
    clearRoundTimers();
    secsRef.current = 0;
  }, [bid, clearRoundTimers]);

  useEffect(() => {
    return () => {
      sessionRef.current?.abandon("unmount");
      stopSpeaking();
      clearRoundTimers();
    };
  }, [clearRoundTimers]);

  const finish = useCallback(
    (foundCount: number) => {
      const total = puzzle?.placements.length ?? foundCount;
      const finalTime = Math.max(
        1,
        Math.round(((endedAtRef.current || Date.now()) - (startedAtRef.current || Date.now())) / 1000),
      );
      setFinalSecs(finalTime);
      touchStreak();
      recordStudySession();
      bumpPlays(bid, GAME_KEY);
      sessionRef.current?.end("finish");
      playSound("finish");
      buzz("success");
      saveAttempt(bid, GAME_KEY, {
        lesson: lesson === ALL_LESSONS ? 0 : lesson,
        total,
        correct: foundCount,
        duration: finalTime,
        detail: (puzzle?.placements ?? []).map((p) => ({ word: p.raw, ok: true, level })),
      });
      const prev = loadBest<BestRecord>(bid, GAME_KEY, scope);
      if (!prev || typeof prev.time !== "number" || finalTime < prev.time) {
        saveBest(bid, GAME_KEY, scope, { time: finalTime });
        setIsRecord(true);
        playSound("record");
        buzz("record");
        toast.success(`رکورد جدید! ${faNum(total)} واژه در ${fmtTime(finalTime)} 🏆`);
      } else {
        toast.success(`همه شکار شدند — ${faNum(total)} واژه در ${fmtTime(finalTime)}! 🎯`);
      }
      setPhase("done");
    },
    [puzzle, bid, lesson, scope, level, setFinalSecs, setIsRecord, setPhase],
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
    startedAtRef, endedAtRef, popTimer, shakeTimer, finishTimer, secsRef, secs, setSecs,
    paused, resume, togglePause, exitAsk, setExitAsk, hint, hintRef, muted,
    onMuteToggle: () => setMuted(toggleSoundMuted()),
    tutorialOpen, handleHelp, handleTutorialOpenChange, sessionRef,
    clearRoundTimers, finish, handleExitClick, handleConfirmExit,
  };
}
