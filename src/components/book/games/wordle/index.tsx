"use client";

import { SetupPanel } from "./setup-panel";
import { WordleDoneView } from "./done-view";
import { PlayingView } from "./playing-view";
import { useWordleGame } from "./use-wordle-game";

export function WordleGame() {
  const g = useWordleGame();

  if (g.dailyDoneView && g.dailyToday) {
    return (
      <WordleDoneView
        isDaily
        guesses={g.dailyToday.guesses}
        activeAnswer={g.activeAnswer}
        activeLen={g.activeLen}
        answerEntry={g.answerEntry}
        won={g.dailyToday.status === "won"}
        isRecord={g.isRecord}
        finalSecs={g.finalSecs}
        dateKey={g.dailyToday.date || g.activeDayKey}
        meta={g.meta}
        bookStats={g.bookStats}
        liveMsg={g.liveMsg}
        startInfinite={g.startInfinite}
        onExit={g.backToSetup}
        tutorialOpen={g.tutorialOpen}
        handleTutorialOpenChange={g.handleTutorialOpenChange}
      />
    );
  }

  if (g.dailyPlayingView || g.infinitePlaying) {
    return (
      <PlayingView
        dailyPlayingView={g.dailyPlayingView}
        activeLen={g.activeLen}
        activeCommitted={g.activeCommitted}
        activeAnswer={g.activeAnswer}
        answerEntry={g.answerEntry}
        input={g.input}
        keyStatus={g.keyStatus}
        hardMode={g.hardMode}
        shakeKey={g.shakeKey}
        revealRow={g.revealRow}
        flipCols={g.flipCols}
        meta={g.meta}
        liveMsg={g.liveMsg}
        paused={g.paused}
        togglePause={g.togglePause}
        muted={g.muted}
        setMuted={g.setMuted}
        handleHelp={g.handleHelp}
        handleExitClick={g.handleExitClick}
        submitGuess={g.submitGuess}
        eraseLetter={g.eraseLetter}
        typeLetter={g.typeLetter}
        resume={g.resume}
        exitAsk={g.exitAsk}
        setExitAsk={g.setExitAsk}
        confirmExit={g.confirmExit}
        tutorialOpen={g.tutorialOpen}
        handleTutorialOpenChange={g.handleTutorialOpenChange}
      />
    );
  }

  if (g.phase === "done") {
    return (
      <WordleDoneView
        isDaily={false}
        guesses={g.guesses}
        activeAnswer={g.activeAnswer}
        activeLen={g.activeLen}
        answerEntry={g.answerEntry}
        won={g.guesses[g.guesses.length - 1] === g.answer}
        isRecord={g.isRecord}
        finalSecs={g.finalSecs}
        dateKey={g.activeDayKey}
        meta={g.meta}
        bookStats={g.bookStats}
        liveMsg={g.liveMsg}
        startInfinite={g.startInfinite}
        onExit={() => g.setPhase("setup")}
        tutorialOpen={g.tutorialOpen}
        handleTutorialOpenChange={g.handleTutorialOpenChange}
      />
    );
  }

  return (
    <SetupPanel
      mode={g.mode}
      setMode={g.setMode}
      wordLen={g.wordLen}
      setWordLen={g.setWordLen}
      dailyToday={g.dailyToday}
      poolsByLen={g.poolsByLen}
      infinitePool={g.infinitePool}
      selectedLesson={g.selectedLesson}
      setSelectedLesson={g.setSelectedLesson}
      eligibleLessons={g.eligibleLessons}
      weakCount={g.weakCount}
      hardMode={g.hardMode}
      setHardMode={g.setHardMode}
      bestForLen={g.bestForLen}
      meta={g.meta}
      startDaily={g.startDaily}
      startInfinite={g.startInfinite}
      tutorialOpen={g.tutorialOpen}
      handleTutorialOpenChange={g.handleTutorialOpenChange}
    />
  );
}
