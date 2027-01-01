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
import { scopeWithLevel, type DifficultyKey } from "../kit/difficulty";
import { useHintCoach } from "../kit/hint-coach";
import { ALL_LESSONS, burnsSentenceRecord, GAME_KEY, type BestRec, type Phase } from "./engine";

export function useSentenceControls(
  activeBookId: string,
  lesson: number,
  count: number,
  level: DifficultyKey,
  hintCostScale: number,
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
  const lockRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);
  const secsRef = useRef(0);
  const [secs, setSecs] = useState(0);
  const [scopedBookId, setScopedBookId] = useState(activeBookId);
  if (scopedBookId !== activeBookId) {
    setScopedBookId(activeBookId);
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

  const clearTimers = useCallback(() => {
    if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    lockRef.current = false;
  }, []);

  useEffect(() => {
    sessionRef.current?.abandon("exit");
    stopSpeaking();
    clearTimers();
    secsRef.current = 0;
  }, [activeBookId, clearTimers]);

  useEffect(() => {
    return () => {
      sessionRef.current?.abandon("unmount");
      stopSpeaking();
      clearTimers();
    };
  }, [clearTimers]);

  const finish = useCallback(
    (finalSolved: number, finalSkipped: number, finalHinted: number) => {
      touchStreak();
      recordStudySession();
      bumpPlays(activeBookId, GAME_KEY);
      sessionRef.current?.end("finish");
      playSound("finish");
      buzz("success");
      const dur = secsRef.current;
      saveAttempt(activeBookId, GAME_KEY, {
        lesson: lesson === ALL_LESSONS ? 0 : lesson,
        total: deckLength,
        correct: finalSolved,
        duration: dur,
        detail: { solved: finalSolved, skipped: finalSkipped, hinted: finalHinted, level },
      });
      if (!burnsSentenceRecord(finalSkipped, finalHinted, hintCostScale) && finalSolved === deckLength && dur > 0) {
        const recScope = scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${count}`, level);
        const prev = loadBest<BestRec>(activeBookId, GAME_KEY, recScope);
        if (!prev || dur < prev.time) {
          saveBest<BestRec>(activeBookId, GAME_KEY, recScope, { time: dur });
          setIsRecord(true);
          playSound("record");
          buzz("record");
          toast.success(`رکورد جدید! ${fmtTime(dur)} 🏆`);
        } else toast.success(`آفرین! همه در ${fmtTime(dur)} چیده شد`);
      } else toast.success(`دور تمام شد — ${faNum(finalSolved)} از ${faNum(deckLength)} درست`);
      setPhase("done");
    },
    [activeBookId, count, deckLength, hintCostScale, lesson, level, setIsRecord, setPhase],
  );

  const handleExitClick = useCallback(() => {
    stopSpeaking();
    if (hasProgress) setExitAsk(true);
    else {
      clearTimers();
      sessionRef.current?.abandon("exit");
      resume();
      setPhase("setup");
    }
  }, [clearTimers, hasProgress, resume, setPhase]);

  const handleConfirmExit = useCallback(() => {
    sessionRef.current?.abandon("exit");
    stopSpeaking();
    setExitAsk(false);
    resume();
    setPhase("setup");
  }, [resume, setPhase]);

  return {
    hint, hintRef, paused, resume, togglePause, exitAsk, setExitAsk,
    muted, onMuteToggle: () => setMuted(toggleSoundMuted()),
    tutorialOpen, handleHelp, handleTutorialOpenChange,
    sessionRef, lockRef, timerRef, secsRef, secs, setSecs,
    clearTimers, finish, handleExitClick, handleConfirmExit,
  };
}
