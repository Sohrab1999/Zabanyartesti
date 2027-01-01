"use client";

import { Calendar, CheckCircle2, Grid3X3, Keyboard, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { faNum } from "../shared";
import { GameShell } from "../kit/game-shell";
import { GameExitGuard } from "../kit/exit-guard";
import { TutorialOverlay, type TutorialStep } from "../kit/tutorial-overlay";
import { GAME_KEY } from "./types";
import { SetupPanel } from "./setup-panel";
import { PlayingView } from "./playing-view";
import { DoneView } from "./done-view";
import { CrosswordTimerBadge } from "./crossword-timer-badge";
import { useCrosswordGame } from "./use-crossword-game";

const CROSSWORD_TUTORIAL_STEPS: TutorialStep[] = [
  {
    icon: <Grid3X3 size={24} />,
    title: "سرنخ فارسی + تصویر آموزشی، جواب انگلیسی",
    text: "هر ردیف افقی یا ستون عمودی شماره‌دار یک واژهٔ درس است. معنی فارسی و تصویر راهنما را بالای جدول می‌بینی.",
  },
  {
    icon: <Keyboard size={24} />,
    title: "تایپ کن و جهت را عوض کن",
    text: "با کیبورد یا دکمه‌های حروف زیر جدول بنویس. ضربهٔ دوباره روی همان خانه (یا Space) جهت افقی/عمودی را عوض می‌کند.",
  },
  {
    icon: <Lightbulb size={24} />,
    title: "حرف‌های مشترک کمکت می‌کنند",
    text: "وقتی یک واژه کامل شود سبز و قفل می‌شود و موج نورانی (Cascade Glow) حرف‌های مشترک واژهٔ متقاطع را روشن می‌کند!",
  },
];

export function CrosswordGame() {
  const g = useCrosswordGame();

  if (g.phase === "setup") {
    return (
      <>
        <SetupPanel
          data={g.data} lesson={g.lesson} setLesson={g.setLesson} wordCount={g.wordCount}
          setWordCount={g.setWordCount} level={g.level} handleLevelChange={g.handleLevelChange}
          best={g.best} dailyRecord={g.todayDailyRecord} weakCount={g.weakCount} poolCount={g.pool.length}
          savedDraft={g.savedDraft} resumeFromDraft={g.resumeFromDraft} setDiscardAsk={g.setDiscardAsk}
          start={() => g.start()} startDaily={g.startDaily}
        />
        <Dialog open={g.discardAsk} onOpenChange={g.setDiscardAsk}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>جدول ناتمام پاک شود؟</DialogTitle>
              <DialogDescription>
                با شروع جدول تازه، حروفی که در جدول قبلی وارد کرده بودی پاک می‌شوند. مطمئنی؟
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:gap-2">
              <Button variant="outline" onClick={() => g.setDiscardAsk(false)} className="h-11">انصراف</Button>
              <Button variant="destructive" onClick={g.handleConfirmDiscard} className="h-11">پاک کن و جدول تازه بساز</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <TutorialOverlay game={GAME_KEY} steps={CROSSWORD_TUTORIAL_STEPS} open={g.tutorialOpen} onOpenChange={g.handleTutorialOpenChange} />
      </>
    );
  }

  if (g.phase === "done" && g.puzzle) {
    const dailySeed = g.dailySeed;
    return (
      <DoneView
        puzzle={g.puzzle} wrongChecked={g.wrongChecked} hints={g.hints} secs={g.finalSecs}
        isRecord={g.isRecord} xpGained={g.xpGained} dailySeed={dailySeed}
        dailyRecord={g.dailyRecord ?? g.todayDailyRecord} isNewDailyBest={g.isNewDailyBest}
        missedWords={g.missedWords} hintedWords={g.hintedWords}
        onNewPuzzle={() => g.start()}
        onReplayDaily={dailySeed ? () => g.start(dailySeed) : undefined}
        setPhase={g.setPhase}
      />
    );
  }

  if (!g.puzzle) return null;
  const pct = Math.round((g.solved.size / Math.max(g.puzzle.placements.length, 1)) * 100);

  return (
    <>
      <GameShell
        wide
        title="جدول کلمات متقاطع"
        icon={<Grid3X3 size={18} />}
        stats={
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground tabular-nums">
            {g.dailySeed && (
              <>
                <span className="inline-flex items-center gap-1 font-bold text-teal-700 dark:text-teal-300">
                  <Calendar size={13} aria-hidden /> روزانه
                </span>
                <span aria-hidden>·</span>
              </>
            )}
            <CrosswordTimerBadge store={g.timerStore} />
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1 font-bold text-foreground">
              <CheckCircle2 size={13} className="text-primary" aria-hidden />
              {faNum(g.solved.size)} / {faNum(g.puzzle.placements.length)}
            </span>
          </div>
        }
        liveMsg={g.liveMsg}
        progress={
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-l from-teal-500 to-emerald-400 transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
        }
        paused={g.paused} onPauseToggle={g.togglePause} muted={g.muted} onMuteToggle={g.onMuteToggle}
        onHelp={g.handleHelp} onExit={g.handleExitClick}
      >
        <PlayingView
          puzzle={g.puzzle} paused={g.paused} resume={g.resume} currentWord={g.currentWord}
          solved={g.solved} showIllustration={g.difficultyRules.showIllustration}
          hints={g.hints} maxHints={g.difficultyRules.maxHints} cursor={g.cursor}
          activeWordCells={g.activeWordCells} lockedCells={g.lockedCells}
          wrongCells={g.wrongCells} cascadeCells={g.cascadeCells} inputs={g.inputs}
          canUndo={g.canUndo} canClearWord={g.canClearWord}
          selectCell={g.selectCell} typeChar={g.typeChar} backspace={g.backspace}
          checkCurrentWord={g.checkCurrentWord} revealHint={g.revealHint}
          undoLast={g.undoLast} clearCurrentWord={g.clearCurrentWord}
          selectClue={g.selectClue} stepClue={g.stepClue}
        />
        <GameExitGuard open={g.exitAsk} onOpenChange={g.setExitAsk} onConfirm={g.handleConfirmExit} />
        {g.hint.element}
      </GameShell>
      <TutorialOverlay game={GAME_KEY} steps={CROSSWORD_TUTORIAL_STEPS} open={g.tutorialOpen} onOpenChange={g.handleTutorialOpenChange} />
    </>
  );
}
