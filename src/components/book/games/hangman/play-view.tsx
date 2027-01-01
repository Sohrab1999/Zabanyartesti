"use client";

import {
  CheckCircle2, Heart, MousePointerClick, Pause, Play, PlusCircle, SpellCheck, Target, Timer, XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, faNum, fmtTime } from "@/lib/utils";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { GameExitGuard } from "../kit/exit-guard";
import { GameShell } from "../kit/game-shell";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { BalloonBar } from "./balloon-bar";
import { BALLOON_POP_CSS, GAME_KEY, KB_ROWS } from "./engine";
import { HANGMAN_TUTORIAL_STEPS } from "./setup-view";
import { VisualHintCard } from "./visual-hint-card";
import type { useHangmanGame } from "./use-hangman-game";

export function HangmanPlayView({ g }: { g: ReturnType<typeof useHangmanGame> }) {
  const current = g.deck[g.idx];
  const wins = g.detail.filter((d) => d.ok).length;
  const losses = g.detail.length - wins;
  const pct = Math.round((g.detail.length / Math.max(g.deck.length, 1)) * 100);
  const wrongLetters = current ? g.used.filter((l) => !current.word.includes(l)) : [];
  const livesLeft = g.maxWrong - wrongLetters.length;
  const frozen = g.result !== null;

  return (
    <>
      <style>{BALLOON_POP_CSS}</style>
      <GameShell
        title="دارباز"
        icon={<SpellCheck size={18} />}
        stats={
          <>
            <Badge variant="secondary" className="gap-1 text-[11px]"><Target size={11} className="text-amber-500" />واژه {faNum(g.idx + 1)} از {faNum(g.deck.length)}</Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]"><Timer size={11} />{fmtTime(g.secs)}</Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]"><Heart size={11} className="text-amber-500" />{faNum(livesLeft)} جان</Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]"><MousePointerClick size={11} className="text-teal-500" />{faNum(g.used.length)} حدس</Badge>
            {wins > 0 && <Badge variant="secondary" className="gap-1 text-[11px]"><CheckCircle2 size={11} className="text-primary" />{faNum(wins)} برد</Badge>}
            {losses > 0 && <Badge variant="outline" className="gap-1 border-destructive/40 text-[11px] text-destructive"><XCircle size={11} />{faNum(losses)} باخت</Badge>}
          </>
        }
        liveMsg={g.liveMsg}
        progress={
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-l from-primary to-emerald-400 transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
        }
        paused={g.paused}
        onPauseToggle={g.togglePause}
        muted={g.muted}
        onMuteToggle={g.onMuteToggle}
        onHelp={g.handleHelp}
        onExit={g.handleExitClick}
      >
        <div className="relative">
          <div className={cn("space-y-4", g.paused && "pointer-events-none blur-sm")} aria-hidden={g.paused}>
            <BalloonBar maxWrong={g.maxWrong} livesLeft={livesLeft} popIdx={g.popIdx} />

            {current && (
              <div className="space-y-4 rounded-2xl border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary" className="text-[10px]">{current.lessonLabel}</Badge>
                    {current.pos && (
                      <Badge variant="outline" dir="ltr" className="border-amber-500/40 font-en text-[10px] text-amber-600 dark:text-amber-400">
                        {current.pos}
                      </Badge>
                    )}
                  </div>
                  <Badge variant="secondary" className="gap-1 text-[10px]">
                    <SpellCheck size={11} className="text-teal-500" />
                    {faNum(current.word.length)} حرف
                  </Badge>
                </div>

                <VisualHintCard
                  word={current.word}
                  meaning={current.meaning}
                  used={g.used}
                  result={g.result}
                />

                <div dir="ltr" role="group" aria-label="خانه‌های حروف واژه" className="flex min-h-14 flex-wrap items-center justify-center gap-1.5">
                  {current.word.split("").map((ch, i) => {
                    const shown = g.used.includes(ch) || g.result === false;
                    return (
                      <SquashStretchBox key={`${i}-${ch}`} tier="small" pulseKey={shown}>
                        <span
                          aria-hidden={!shown}
                          className={cn(
                            "flex h-11 w-9 items-center justify-center rounded-lg border-2 font-en text-xl font-black transition-colors",
                            shown
                              ? g.result === false
                                ? "match-pop border-destructive/45 bg-destructive/10 text-destructive"
                                : "match-pop border-solid border-primary/50 bg-primary/10 text-primary"
                              : "border-dashed border-muted-foreground/30",
                          )}
                        >
                          {shown ? ch : ""}
                        </span>
                      </SquashStretchBox>
                    );
                  })}
                </div>

                {g.result === true && (
                  <div className="flex justify-center">
                    <Badge className="match-pop gap-1.5 border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 size={12} />درست بود! <span dir="ltr" className="font-en">{current.word}</span>
                    </Badge>
                  </div>
                )}
                {g.result === false && (
                  <div className="flex justify-center">
                    <Badge variant="outline" className="match-pop gap-1.5 border-destructive/50 text-destructive">
                      <PlusCircle size={12} />به مرور اضافه شد
                    </Badge>
                  </div>
                )}
              </div>
            )}

            <div role="group" aria-label="کیبورد حدس حروف" className="mx-auto w-full max-w-sm space-y-2 rounded-2xl border bg-card p-3">
              <div dir="ltr" className="space-y-1.5">
                {KB_ROWS.map((row) => (
                  <div key={row} className="flex justify-center gap-1">
                    {row.split("").map((letter) => {
                      const isUsed = g.used.includes(letter);
                      return (
                        <SquashStretchBox key={letter} tier="small" triggerOnPress className="flex-1">
                          <button
                            type="button"
                            onClick={() => { playSound("click"); buzz("light"); g.guessLetter(letter); }}
                            disabled={isUsed || frozen}
                            aria-label={isUsed ? `حرف ${letter} — استفاده شده` : `حدس حرف ${letter}`}
                            className={cn(
                              "min-h-11 w-full rounded-lg border font-en text-base font-black shadow-sm transition-all",
                              isUsed
                                ? "border-transparent bg-muted/40 opacity-30"
                                : "border-border bg-muted/50 hover:border-primary/50 hover:bg-primary/10 hover:text-primary active:scale-95",
                            )}
                          >
                            {letter}
                          </button>
                        </SquashStretchBox>
                      );
                    })}
                  </div>
                ))}
              </div>
              <p className="text-center text-[10px] text-muted-foreground">با کیبورد فیزیکی هم می‌توانی حدس بزنی (A تا Z)</p>
            </div>
          </div>

          {g.paused && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/80 backdrop-blur-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary"><Pause size={26} /></span>
              <p className="text-sm font-black">بازی متوقف شد</p>
              <Button onClick={g.resume} className="h-11 gap-2"><Play size={16} />ادامهٔ بازی</Button>
            </div>
          )}
        </div>

        <GameExitGuard open={g.exitAsk} onOpenChange={g.setExitAsk} onConfirm={g.handleConfirmExit} />
        {g.hint.element}
      </GameShell>
      <TutorialOverlay game={GAME_KEY} steps={HANGMAN_TUTORIAL_STEPS} open={g.tutorialOpen} onOpenChange={g.handleTutorialOpenChange} />
    </>
  );
}
