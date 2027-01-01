"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { touchStreak } from "@/lib/streak-store";
import { recordStudySession } from "@/lib/goal-store";
import { stopSpeaking } from "@/lib/speak";
import { bumpPlays, loadBest, saveAttempt, saveBest } from "../shared";
import { playSound, toggleSoundMuted, isSoundMuted } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { useGamePause } from "../kit/use-pause";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import { type GameSessionTracker } from "../kit/telemetry";
import type { DifficultyKey } from "../kit/difficulty";
import { useHintCoach } from "../kit/hint-coach";
import { ALL_LESSONS, GAME_KEY, type BestRec, type DetailRow, type Phase } from "./engine";

export function useScrambleControls(
  bookId: string,
  lesson: number,
  scope: string,
  level: DifficultyKey,
  deckLength: number,
  hinted: number,
  phase: Phase,
  setPhase: (p: Phase) => void,
  setLiveMsg: (msg: string) => void,
  setIsRecord: (rec: boolean) => void,
  hasAttempt: boolean,
) {
  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    if (phase === "playing") setLiveMsg(p ? "بازی متوقف شد ⏸" : "ادامهٔ بازی ▶");
  });
  const [exitAsk, setExitAsk] = useState(false);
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
  const hint = useHintCoach(GAME_KEY);
  const hintRef = useRef(hint);
  useEffect(() => {
    hintRef.current = hint;
  });

  const locked = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const secsRef = useRef(0);
  const [secs, setSecs] = useState(0);
  const [scopedBookId, setScopedBookId] = useState(bookId);
  if (scopedBookId !== bookId) {
    setScopedBookId(bookId);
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

  useEffect(() => {
    return () => {
      sessionRef.current?.abandon("unmount");
      stopSpeaking();
      if (timer.current !== undefined) window.clearTimeout(timer.current);
    };
  }, []);

  const finishRun = useCallback(
    (finalSolved: number, finalSkipped: number, finalDetail: DetailRow[]) => {
      touchStreak();
      recordStudySession();
      bumpPlays(bookId, GAME_KEY);
      sessionRef.current?.end("finish");
      const perfectRun = finalSkipped === 0 && finalSolved === deckLength;
      playSound(perfectRun ? "win" : "finish");
      buzz("success");
      saveAttempt(bookId, GAME_KEY, {
        lesson: lesson === ALL_LESSONS ? 0 : lesson,
        total: deckLength,
        correct: finalSolved,
        duration: secsRef.current,
        detail: finalDetail.map((d) => ({ ...d, level })),
      });
      if (finalSkipped === 0 && hinted === 0) {
        const prev = loadBest<BestRec>(bookId, GAME_KEY, scope);
        if (!prev || secsRef.current < prev.time) {
          saveBest<BestRec>(bookId, GAME_KEY, scope, { time: secsRef.current });
          setIsRecord(true);
          playSound("record");
          buzz("record");
          globalFeedbackBus.emit({ kind: "on_victory", tier: "large", flashTone: "amber" });
          setLiveMsg("دور تمام شد — رکورد جدید! 🏆");
        } else {
          setLiveMsg("دور تمام شد! 🎉");
        }
      } else {
        setLiveMsg("دور تمام شد! 🎉");
      }
      setPhase("done");
    },
    [bookId, lesson, deckLength, hinted, scope, level, setIsRecord, setLiveMsg, setPhase],
  );

  const handleExitClick = useCallback(() => {
    stopSpeaking();
    if (hasAttempt) {
      setExitAsk(true);
    } else {
      sessionRef.current?.abandon("exit");
      setPhase("setup");
    }
  }, [hasAttempt, setPhase]);

  const handleConfirmExit = useCallback(() => {
    sessionRef.current?.abandon("exit");
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    locked.current = false;
    stopSpeaking();
    setExitAsk(false);
    resume();
    setPhase("setup");
  }, [resume, setPhase]);

  return {
    paused, resume, togglePause, exitAsk, setExitAsk,
    muted, onMuteToggle: () => setMuted(toggleSoundMuted()),
    tutorialOpen, handleHelp, handleTutorialOpenChange,
    sessionRef, hint, hintRef, locked, timer, secsRef, secs, setSecs,
    finishRun, handleExitClick, handleConfirmExit,
  };
}
