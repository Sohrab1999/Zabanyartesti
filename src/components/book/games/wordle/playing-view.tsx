"use client";

import { useCallback } from "react";
import { Keyboard, Sun, Infinity as InfinityIcon, Target, Trophy, Pause, Play, Flame } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { VocabEntry } from "@/data/types";
import { cn, faNum } from "@/lib/utils";
import { toggleSoundMuted } from "../kit/sound-engine";
import { GameExitGuard } from "../kit/exit-guard";
import { GameShell } from "../kit/game-shell";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { TUTORIAL_STEPS } from "./tutorial-steps";
import { GAME_KEY, MAX_ROWS } from "./constants";
import type { MetaSnapshot, Verdict, WordLevel } from "./types";
import { WordleClueBanner } from "./clue-banner";
import { WordleBoard } from "./wordle-board";
import { WordleKeyboard } from "./wordle-keyboard";

interface PlayingViewProps {
  dailyPlayingView: boolean; activeLen: WordLevel; activeCommitted: string[]; activeAnswer: string;
  answerEntry: VocabEntry | null; input: string; keyStatus: Map<string, Verdict>; hardMode: boolean;
  shakeKey: number; revealRow: number; flipCols: number; meta: MetaSnapshot; liveMsg: string;
  paused: boolean; togglePause: () => void; muted: boolean; setMuted: (v: boolean) => void;
  handleHelp: () => void; handleExitClick: () => void; submitGuess: () => void;
  eraseLetter: () => void; typeLetter: (letter: string) => void; resume: () => void;
  exitAsk: boolean; setExitAsk: (o: boolean) => void; confirmExit: () => void;
  tutorialOpen: boolean; handleTutorialOpenChange: (open: boolean) => void;
}

export function PlayingView({
  dailyPlayingView, activeLen, activeCommitted, activeAnswer, answerEntry,
  input, keyStatus, hardMode, shakeKey, revealRow, flipCols, meta, liveMsg, paused,
  togglePause, muted, setMuted, handleHelp, handleExitClick, submitGuess,
  eraseLetter, typeLetter, resume, exitAsk, setExitAsk, confirmExit,
  tutorialOpen, handleTutorialOpenChange,
}: PlayingViewProps) {
  const isDaily = dailyPlayingView;
  const showVisualClue = activeCommitted.length >= 3 && answerEntry !== null;
  const handleMuteToggle = useCallback(() => setMuted(toggleSoundMuted()), [setMuted]);

  return (
    <>
      <GameShell
        title="وردل ویژن"
        icon={<Keyboard size={18} />}
        stats={
          <>
            <Badge variant="secondary" className="gap-1 text-xs">
              {isDaily ? <Sun size={12} className="text-amber-500" /> : <InfinityIcon size={12} className="text-teal-500" />}
              {isDaily ? "واژهٔ امروز" : `بی‌نهایت · ${faNum(activeLen)}حرفی`}
            </Badge>
            <Badge variant="secondary" className="gap-1 text-xs">
              <Target size={12} className="text-primary" />حدس {faNum(Math.min(activeCommitted.length + 1, MAX_ROWS))} از {faNum(MAX_ROWS)}
            </Badge>
            {meta.activeStreak > 0 && (
              <Badge variant="secondary" className="gap-1 text-xs">
                <Trophy size={12} className="text-amber-500" />زنجیره {faNum(meta.activeStreak)}
              </Badge>
            )}
            {hardMode && (
              <Badge variant="outline" className="gap-1 border-amber-500/40 text-xs text-amber-600 dark:text-amber-400">
                <Flame size={12} aria-hidden />سخت
              </Badge>
            )}
          </>
        }
        liveMsg={liveMsg}
        progress={
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-l from-primary to-emerald-400 transition-all duration-500" style={{ width: `${Math.round((activeCommitted.length / MAX_ROWS) * 100)}%` }} />
          </div>
        }
        paused={paused}
        onPauseToggle={togglePause}
        muted={muted}
        onMuteToggle={handleMuteToggle}
        onHelp={handleHelp}
        onExit={handleExitClick}
      >
        <div className="relative mx-auto w-full max-w-md">
          <div className={cn("space-y-2 sm:space-y-2.5", paused && "pointer-events-none select-none blur-sm")} aria-hidden={paused}>
            <WordleClueBanner isDaily={isDaily} committedCount={activeCommitted.length} answerEntry={answerEntry} />

            <WordleBoard
              activeLen={activeLen}
              activeCommitted={activeCommitted}
              activeAnswer={activeAnswer}
              input={input}
              shakeKey={shakeKey}
              revealRow={revealRow}
              flipCols={flipCols}
              compact={showVisualClue}
            />

            <WordleKeyboard
              activeLen={activeLen}
              keyStatus={keyStatus}
              submitGuess={submitGuess}
              eraseLetter={eraseLetter}
              typeLetter={typeLetter}
            />
          </div>

          {paused && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/80 backdrop-blur-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary"><Pause size={26} /></span>
              <p className="text-sm font-black">بازی متوقف شد</p>
              <Button onClick={resume} className="h-11 gap-2"><Play size={16} /> ادامهٔ بازی</Button>
            </div>
          )}
        </div>
      </GameShell>

      <GameExitGuard
        open={exitAsk}
        onOpenChange={setExitAsk}
        onConfirm={confirmExit}
        description={isDaily ? "استریک امروز ثبت نمی‌شود مگر برد یا باخت را ببینی — پیشرفت روزانهٔ تو ذخیره می‌ماند و بعداً می‌توانی ادامه دهی." : undefined}
      />
      <TutorialOverlay game={GAME_KEY} steps={TUTORIAL_STEPS} open={tutorialOpen} onOpenChange={handleTutorialOpenChange} />
    </>
  );
}
