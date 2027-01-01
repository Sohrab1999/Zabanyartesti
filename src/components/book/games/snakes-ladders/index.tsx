"use client";

/**
 * بازی «مار و پله واژگانی» (Snakes & Ladders) — ارکستراتور فوق‌سبک با Props تایپ‌شدهٔ حداقلی (فاز ۲.۱).
 * هیچ God-Prop (`g`) به کامپوننت‌های فرزند پاس داده نمی‌شود و تیک تایمر در برگ (`TurnTimerBadge`) ایزوله است.
 */

import { DoneView } from "./done-view";
import { PlayingView } from "./playing-view";
import { SetupPanel } from "./setup-panel";
import { createInitialInventory } from "./tactical-engine";
import { useSnakesGame } from "./use-snakes-game";

export function SnakesLaddersGame() {
  const game = useSnakesGame();

  if (game.phase === "setup") {
    return (
      <SetupPanel
        best={game.best}
        dailyBest={game.dailyBest}
        savedSession={game.savedSession}
        boardId={game.boardId}
        activeBoardTitle={game.activeBoard.title}
        mode={game.mode}
        cat={game.cat}
        count={game.count}
        names={game.names}
        botPersona={game.botPersona}
        lesson={game.lesson}
        lessons={game.lessons}
        poolCount={game.pool.length}
        weakCount={game.weakCount}
        tutorialOpen={game.tutorialOpen}
        countFor={game.countFor}
        onSelectBoard={game.setBoardId}
        onSelectMode={game.setMode}
        onSelectCat={game.setCat}
        onSelectCount={game.setCount}
        onNamesChange={game.setNames}
        onSelectBotPersona={game.setBotPersona}
        onSelectLesson={game.setLesson}
        onStart={game.start}
        onResumeSavedSession={game.resumeSavedSession}
        onDiscardSavedSession={game.discardSavedSession}
        onTutorialOpenChange={game.handleTutorialOpenChange}
      />
    );
  }

  if (game.phase === "done") {
    return (
      <DoneView
        boardId={game.activeBoard.id}
        boardSeed={game.activeBoard.seed}
        boardTitle={game.activeBoard.title}
        winner={game.winner}
        players={game.players}
        stats={game.stats}
        inventories={game.inventories}
        mistakes={game.mistakes}
        journey={game.journey}
        isRecord={game.isRecord}
        xpGained={game.xpGained}
        dailyRecord={game.dailyRecord}
        isNewDailyRecord={game.isNewDailyRecord}
        qNum={game.qNum}
        rolls={game.rolls}
        finalSecs={game.finalSecs}
        onReplay={game.start}
        onExitToSetup={() => game.setPhase("setup")}
      />
    );
  }

  const cp = game.players[game.cur] ?? game.players[0];
  if (!game.q || !cp) return null;

  return (
    <PlayingView
      clock={game.clock}
      mode={game.mode}
      turnHandoff={game.turnHandoff}
      inventories={game.inventories}
      liveMsg={game.liveMsg}
      paused={game.paused}
      muted={game.muted}
      exitAsk={game.exitAsk}
      tutorialOpen={game.tutorialOpen}
      hintElement={game.hint.element}
      boardProps={{
        activeBoard: game.activeBoard,
        boardGeom: game.boardGeom,
        players: game.players,
        positions: game.positions,
        cur: game.cur,
        pulse: game.pulse,
        slideMs: game.slideMs,
        landingPreviews: game.landingPreviews,
      }}
      questionProps={{
        question: game.q,
        qNum: game.qNum,
        currentPlayer: cp,
        inventory: game.inventories[game.cur] ?? createInitialInventory(),
        reveal: game.reveal,
        wrongFeedback: game.wrongFeedback,
        diceFace: game.diceFace,
        dicePop: game.dicePop,
        diceMode: game.diceMode,
        awaitingDiceChoice: game.awaitingDiceChoice,
        diceChoiceCountdownMs: game.diceChoiceCountdownMs,
        diceChoiceKey: game.diceChoiceKey,
        diceOptions: game.diceOptions,
        botDecisionReason: game.botDecisionReason,
        paused: game.paused,
        onSelectDiceMode: game.setDiceMode,
        onChooseDiceAndRoll: game.chooseDiceAndRoll,
        onCancelPreselectedDice: game.cancelPreselectedDice,
        onContinueAfterWrong: game.continueAfterWrong,
        onAnswerHuman: game.answerHuman,
      }}
      onPauseToggle={game.togglePause}
      onResume={game.resume}
      onMuteChange={game.setMuted}
      onHelp={game.handleHelp}
      onExitClick={game.handleExitClick}
      onExitAskChange={game.setExitAsk}
      onSaveAndExit={game.saveAndExit}
      onConfirmExit={game.confirmExit}
      onTutorialOpenChange={game.handleTutorialOpenChange}
    />
  );
}
