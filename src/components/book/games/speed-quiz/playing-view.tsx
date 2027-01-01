"use client";

/**
 * playing-view — نمای حین بازی «تست برقی» مجهز به `SpeedHudBar` (`Overdrive Mode` + تصویر واژه)
 * (قدم ۳-۳؛ کاهش از ۳۱۸ خط به زیر ۱۷۵ خط).
 */

import { Infinity as InfinityIcon, Pause, Play, SkipForward, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { QuizQuestionSeed } from "@/data/types";
import { stopSpeaking } from "@/lib/speak";
import { GameExitGuard } from "../kit/exit-guard";
import { GameShell } from "../kit/game-shell";
import { toggleSoundMuted } from "../kit/sound-engine";
import type { GameSessionTracker } from "../kit/telemetry";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { faNum } from "../shared";
import { TUTORIAL_STEPS } from "./setup-panel";
import { SpeedHudBar, SpeedHudStats } from "./speed-hud-bar";
import { GAME_KEY, type Phase, type RoundMode } from "./types";

const COMBO_FIRE_CSS = `
@keyframes speedquiz-combo-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.12); }
}
.combo-fire { animation: speedquiz-combo-pulse 0.9s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .combo-fire { animation: none; }
}
`;

export interface PlayingViewProps {
  q: QuizQuestionSeed;
  mode: RoundMode;
  timeLeft: number;
  totalSecs: number;
  elapsed: number;
  bonusFlash?: number;
  score: number;
  combo: number;
  multiplier: number;
  overdrive?: boolean;
  qNum: number;
  liveMsg: string;
  paused: boolean;
  resume: () => void;
  togglePause: () => void;
  muted: boolean;
  setMuted: (v: boolean) => void;
  exitAsk: boolean;
  setExitAsk: (o: boolean) => void;
  finishEndless: () => void;
  sessionRef: { current: GameSessionTracker | null };
  overRef: { current: boolean };
  setPhase: (p: Phase) => void;
  answer: (idx: number) => void;
  skip: () => void;
  flash: "bad" | null;
  handleHelp: () => void;
  handleExitClick: () => void;
  tutorialOpen: boolean;
  handleTutorialOpenChange: (open: boolean) => void;
}

export function PlayingView(props: PlayingViewProps) {
  const { q, mode, timeLeft, totalSecs, elapsed, score, combo, multiplier, qNum, liveMsg, paused, muted, exitAsk, flash } = props;
  const isEndless = mode === "endless";
  const pct = Math.max(0, Math.min(100, Math.round((timeLeft / totalSecs) * 100)));
  const urgent = !isEndless && timeLeft <= 5;

  return (
    <>
      <style>{COMBO_FIRE_CSS}</style>
      <GameShell
        title={isEndless ? "تست برقی — تمرین بی‌پایان" : "تست برقی"}
        icon={isEndless ? <InfinityIcon size={18} /> : <Zap size={18} />}
        stats={
          <SpeedHudStats
            isEndless={isEndless}
            timeLeft={timeLeft}
            elapsed={elapsed}
            urgent={urgent}
            bonusFlash={props.bonusFlash}
            score={score}
            combo={combo}
            multiplier={multiplier}
            overdrive={props.overdrive}
            qNum={qNum}
          />
        }
        liveMsg={liveMsg}
        progress={
          isEndless ? undefined : (
            <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="زمان باقی‌مانده" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className={cn("h-full rounded-full transition-all duration-1000 ease-linear", urgent ? "bg-destructive" : "bg-primary")} style={{ width: `${pct}%` }} />
            </div>
          )
        }
        paused={paused}
        onPauseToggle={props.togglePause}
        muted={muted}
        onMuteToggle={() => props.setMuted(toggleSoundMuted())}
        onHelp={props.handleHelp}
        onExit={props.handleExitClick}
      >
        <div className="relative">
          <div className={cn("space-y-4", paused && "pointer-events-none blur-sm")} aria-hidden={paused}>
            <div
              className={cn(
                "space-y-4 rounded-2xl border bg-card p-5 transition-all sm:p-6",
                props.overdrive && "border-amber-500/60 shadow-lg shadow-amber-500/10",
                flash === "bad" && "match-shake border-destructive/60",
              )}
            >
              <SpeedHudBar q={q} combo={combo} overdrive={props.overdrive} />
              <p dir="ltr" className="font-en text-[15px] font-bold leading-8 sm:text-base">{q.text}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, i) => (
                  <button
                    key={`${qNum}-${i}`}
                    type="button"
                    onClick={() => props.answer(i)}
                    className="flex min-h-12 items-center gap-2 rounded-xl border bg-card px-4 py-2 text-right transition-all hover:border-primary/50 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted text-[11px] font-black">{faNum(i + 1)}</span>
                    <span dir="ltr" className="flex-1 font-en text-[14px] font-bold leading-6">{opt}</span>
                  </button>
                ))}
              </div>
              <div className="flex justify-center pt-1">
                <Button variant="ghost" size="sm" onClick={props.skip} className="gap-1.5 text-[11px] text-muted-foreground">
                  <SkipForward size={13} />رد کردن
                </Button>
              </div>
            </div>
          </div>

          {paused && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/80 backdrop-blur-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400"><Pause size={26} /></span>
              <p className="text-sm font-black">برق قطع شد! ⏸</p>
              <Button onClick={props.resume} className="h-11 gap-2"><Play size={16} />ادامهٔ بازی</Button>
            </div>
          )}
        </div>

        <GameExitGuard
          open={exitAsk}
          onOpenChange={props.setExitAsk}
          title={isEndless ? "تمرین بی‌پایان را تمام کنم؟ ⏹" : undefined}
          description={isEndless ? "آمار همین لحظهٔ دور ثبت می‌شود و صفحهٔ نتیجه باز می‌شود." : undefined}
          confirmLabel={isEndless ? "آره، تمام کن" : undefined}
          onConfirm={() => {
            if (isEndless) { props.setExitAsk(false); props.resume(); props.finishEndless(); return; }
            props.sessionRef.current?.abandon("exit"); props.overRef.current = true; stopSpeaking(); props.setExitAsk(false); props.resume(); props.setPhase("setup");
          }}
        />
      </GameShell>
      <TutorialOverlay game={GAME_KEY} steps={TUTORIAL_STEPS} open={props.tutorialOpen} onOpenChange={props.handleTutorialOpenChange} />
    </>
  );
}
