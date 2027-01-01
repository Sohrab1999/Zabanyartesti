"use client";

/**
 * بازی «تست برقی» (Speed Quiz) — نسخهٔ مجهز به `Overdrive / Fever Mode` و سرنخ تصویری واژه
 * (فاز ۳ نقشه راه ارتقای ۱۵ بازی؛ شکسته شده از ۸۳۱ خط به زیر ۱۱۰ خط).
 */

import { DoneView } from "./done-view";
import { PlayingView } from "./playing-view";
import { SetupPanel } from "./setup-panel";
import { useSpeedQuizGame } from "./use-speed-quiz-game";

export function SpeedQuizGame() {
  const g = useSpeedQuizGame();

  if (g.phase === "setup") {
    return (
      <SetupPanel
        lesson={g.lesson}
        setLesson={g.setLesson}
        cat={g.cat}
        setCat={g.setCat}
        duration={g.duration}
        setDuration={g.setDuration}
        lessons={g.lessons}
        countFor={g.countFor}
        level={g.level}
        changeLevel={g.changeLevel}
        totalSecs={g.totalSecs}
        weakCount={g.weakCount}
        best={g.best}
        aiOn={g.aiOn}
        setAiOn={g.setAiOn}
        beginRound={g.beginRound}
        pendingMode={g.pendingMode}
        tutorialOpen={g.tutorialOpen}
        handleTutorialOpenChange={g.handleTutorialOpenChange}
      />
    );
  }

  if (g.phase === "done") {
    return (
      <DoneView
        score={g.score}
        mode={g.mode}
        level={g.level}
        answered={g.answered}
        correct={g.correct}
        wrongList={g.wrongList}
        isRecord={g.isRecord}
        maxCombo={g.maxCombo}
        levelTag={g.levelTag}
        beginRound={g.beginRound}
        setPhase={g.setPhase}
      />
    );
  }

  if (!g.q) return null;

  return (
    <PlayingView
      q={g.q}
      mode={g.mode}
      timeLeft={g.timeLeft}
      totalSecs={g.totalSecs}
      elapsed={g.elapsed}
      bonusFlash={g.bonusFlash}
      score={g.score}
      combo={g.combo}
      multiplier={g.multiplier}
      overdrive={g.overdrive}
      qNum={g.qNum}
      liveMsg={g.liveMsg}
      paused={g.paused}
      resume={g.resume}
      togglePause={g.togglePause}
      muted={g.muted}
      setMuted={g.setMuted}
      exitAsk={g.exitAsk}
      setExitAsk={g.setExitAsk}
      finishEndless={g.finishEndless}
      sessionRef={g.sessionRef}
      overRef={g.overRef}
      setPhase={g.setPhase}
      answer={g.answer}
      skip={g.skip}
      flash={g.flash}
      handleHelp={g.handleHelp}
      handleExitClick={g.handleExitClick}
      tutorialOpen={g.tutorialOpen}
      handleTutorialOpenChange={g.handleTutorialOpenChange}
    />
  );
}
