"use client";

/**
 * index.tsx — ارکستراتور اصلی بازی «فلپی گزینش» (`Flappy Quiz`) — بازمعماری فاز ۳.
 * تفکیک لایه‌ها:
 * - داده و استخر واژگان: `use-flappy-data.ts`
 * - چرخهٔ حیات جلسه، رکورد و تله‌متری: `use-flappy-session.ts`
 * - حلقهٔ فیزیک گام ثابت، اصلاح لبه و دوربین پارالاکس: `use-flappy-loop.ts`
 * - نماها: `setup-panel.tsx`، `playing-view.tsx` و `done-view.tsx`
 */

import { useMemo, useState } from "react";
import { useBook, useBookData } from "@/lib/book-context";
import { useVoiceSpeed } from "@/lib/voice-store";
import { ALL_LESSONS } from "./types";
import { resolveFlappyLesson } from "./helpers";
import { SetupPanel } from "./setup-panel";
import { PlayingView } from "./playing-view";
import { DoneView } from "./done-view";
import { useFlappyData } from "./use-flappy-data";
import { useFlappySession } from "./use-flappy-session";
import { useFlappyLoop } from "./use-flappy-loop";

export function FlappyQuizGame() {
  const data = useBookData();
  const { bookId } = useBook();
  const activeBookId: string = bookId ?? "";
  const { speed } = useVoiceSpeed();

  const [rawLesson, setLesson] = useState<number>(ALL_LESSONS);
  const [easy, setEasy] = useState(false);
  const bookLessons = useMemo(
    () => [...new Set(data.quiz.seed.filter((q) => q.category === "vocabulary").map((q) => q.lesson))],
    [data.quiz.seed],
  );
  const lesson = resolveFlappyLesson(rawLesson, bookLessons);

  const { vocabSeed, lessons, countFor, pool, meaningOf, best, bestEndless, weakCount } = useFlappyData({
    data,
    easy,
    lesson,
    activeBookId,
  });

  const session = useFlappySession({
    activeBookId,
    lesson,
    easy,
    pool,
    speed,
  });

  useFlappyLoop(session);

  if (session.phase === "setup") {
    return (
      <SetupPanel
        lesson={lesson}
        setLesson={setLesson}
        easy={easy}
        setEasy={setEasy}
        lessons={lessons}
        countFor={countFor}
        vocabSeed={vocabSeed}
        best={best}
        bestEndless={bestEndless}
        weakCount={weakCount}
        start={session.start}
        startEndless={session.startEndless}
        tutorialSteps={session.tutorialSteps}
        tutorialOpen={session.tutorialOpen}
        handleTutorialOpenChange={session.handleTutorialOpenChange}
      />
    );
  }

  if (session.phase === "done") {
    return (
      <DoneView
        endless={session.endless}
        score={session.score}
        isRecord={session.isRecord}
        wrongWords={session.wrongWords}
        meaningOf={meaningOf}
        maxCombo={session.maxCombo}
        flightTime={session.flightTime}
        correctCount={session.correctCount}
        start={session.start}
        startEndless={session.startEndless}
        setEndless={session.setEndless}
        endlessRef={session.endlessRef}
        setPhase={session.setPhase}
      />
    );
  }

  return (
    <PlayingView
      score={session.score}
      combo={session.combo}
      hearts={session.hearts}
      endless={session.endless}
      endlessRef={session.endlessRef}
      liveMsg={session.liveMsg}
      hudQ={session.hudQ}
      edgeSaves={session.edgeSaves}
      gliding={session.gliding}
      paused={session.paused}
      muted={session.muted}
      setMuted={session.setMuted}
      exitAsk={session.exitAsk}
      setExitAskSafe={session.setExitAskSafe}
      canvasRef={session.canvasRef}
      tutorialSteps={session.tutorialSteps}
      tutorialOpen={session.tutorialOpen}
      handleTutorialOpenChange={session.handleTutorialOpenChange}
      handleHelp={session.handleHelp}
      handleExitClick={session.handleExitClick}
      togglePause={session.togglePause}
      resume={session.resume}
      finishEndless={session.finishEndless}
      sessionRef={session.sessionRef}
      overRef={session.overRef}
      setPhase={session.setPhase}
    />
  );
}
