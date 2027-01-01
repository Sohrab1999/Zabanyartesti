"use client";

/**
 * playing-view — نمای حین پرواز «فلپی گزینش» (بازآرایی فاز ۴ نقشهٔ راه جامع ارتقا).
 * استفاده از کامپوننت‌های اتمیک `<FlappyHudStats />` و `<FlappyUpcomingQuestionBar />`،
 * پشتیبانی از حالت تمام‌صفحه (`isFullscreen`) بدون اسکرول و نمایش راهنمای گلاید در اوج.
 */

import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { Bird, Flag, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { QuizQuestionSeed } from "@/data/types";
import { stopSpeaking } from "@/lib/speak";
import { cn } from "@/lib/utils";
import { GameExitGuard } from "../kit/exit-guard";
import { GameShell } from "../kit/game-shell";
import { toggleSoundMuted } from "../kit/sound-engine";
import type { GameSessionTracker } from "../kit/telemetry";
import { TutorialOverlay, type TutorialStep } from "../kit/tutorial-overlay";
import { FlappyHudStats, FlappyUpcomingQuestionBar } from "./hud-bar";
import { GAME_KEY, type Phase } from "./types";

interface PlayingViewProps {
  score: number; combo: number; hearts: number; endless: boolean; endlessRef: { current: boolean };
  liveMsg: string; hudQ: QuizQuestionSeed | null; edgeSaves?: number; gliding?: boolean;
  paused: boolean; muted: boolean; setMuted: Dispatch<SetStateAction<boolean>>;
  exitAsk: boolean; setExitAskSafe: (v: boolean) => void; canvasRef: { current: HTMLCanvasElement | null };
  tutorialSteps: TutorialStep[]; tutorialOpen: boolean; handleTutorialOpenChange: (o: boolean) => void;
  handleHelp: () => void; handleExitClick: () => void; togglePause: () => void; resume: () => void;
  finishEndless: (reason: "finish" | "exit") => void;
  sessionRef: { current: GameSessionTracker | null }; overRef: { current: boolean };
  setPhase: Dispatch<SetStateAction<Phase>>;
}

export function PlayingView({
  score, combo, hearts, endless, endlessRef, liveMsg, hudQ,
  edgeSaves = 0, gliding = false, paused, muted, setMuted,
  exitAsk, setExitAskSafe, canvasRef, tutorialSteps, tutorialOpen,
  handleTutorialOpenChange, handleHelp, handleExitClick,
  togglePause, resume, finishEndless, sessionRef, overRef, setPhase,
}: PlayingViewProps) {
  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = useCallback(async () => {
    const el = stageWrapRef.current;
    if (!el) { setIsFullscreen((v) => !v); return; }
    try {
      if (!document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen(); setIsFullscreen(true);
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen(); setIsFullscreen(false);
      } else {
        setIsFullscreen((v) => !v);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => { if (document.fullscreenElement) setIsFullscreen(true); };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  return (
    <div
      ref={stageWrapRef}
      className={cn(
        isFullscreen &&
          "fixed inset-0 z-50 flex flex-col justify-center overflow-hidden bg-background/95 p-3 backdrop-blur-md sm:p-5",
      )}
    >
      <GameShell
        title="فلپی گزینش"
        icon={<Bird size={18} />}
        wide={isFullscreen}
        stats={
          <FlappyHudStats
            score={score} combo={combo} hearts={hearts} endless={endless}
            edgeSaves={edgeSaves} gliding={gliding} isFullscreen={isFullscreen}
            onToggleFullscreen={() => void toggleFullscreen()}
          />
        }
        liveMsg={liveMsg}
        progress={hudQ ? <FlappyUpcomingQuestionBar hudQ={hudQ} /> : undefined}
        paused={paused}
        onPauseToggle={togglePause}
        muted={muted}
        onMuteToggle={() => setMuted(toggleSoundMuted())}
        onHelp={handleHelp}
        onExit={handleExitClick}
      >
        <div className="relative">
          <div
            className={cn("overflow-hidden rounded-2xl border bg-card shadow-sm", paused && "pointer-events-none blur-sm")}
            aria-hidden={paused}
          >
            <canvas
              ref={canvasRef}
              role="img"
              aria-label="بازی فلپی گزینش — برای بال زدن کلیک کن یا Space بزن و برای گلاید نگه دار"
              className={cn(
                "block w-full touch-none select-none bg-gradient-to-b from-teal-50 via-emerald-50/60 to-emerald-100 dark:from-teal-950 dark:via-emerald-950/70 dark:to-emerald-950",
                isFullscreen ? "h-[min(480px,calc(100dvh-175px))]" : "h-[480px]",
              )}
            />
          </div>

          {paused && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/80 backdrop-blur-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Pause size={26} />
              </span>
              <p className="text-sm font-black">بازی متوقف شد</p>
              <Button onClick={resume} className="h-11 gap-2">
                <Play size={16} />
                ادامهٔ بازی
              </Button>
              {endless && (
                <Button
                  variant="outline"
                  className="h-11 gap-2 border-teal-500/50 text-teal-700 hover:bg-teal-500/10 dark:text-teal-400"
                  onClick={() => finishEndless("finish")}
                >
                  <Flag size={16} />
                  پایان پرواز
                </Button>
              )}
            </div>
          )}
        </div>

        <p className="text-center text-[11px] text-muted-foreground">
          {endless
            ? "کلیک/Space = بال‌زدن · نگه‌داشتن = گلاید آرام در اوج — پایان پرواز: توقف ⏸ ← «پایان پرواز» یا خروج"
            : "کلیک/Space = بال‌زدن · نگه‌داشتن = گلاید آرام در اوج — از دهانهٔ گزینهٔ درست رد شو"}
        </p>

        <GameExitGuard
          open={exitAsk}
          title={endless ? "پرواز بی‌پایان همین‌جا تمام شود؟ 🏁" : undefined}
          description={endless ? "امتیاز و آمار همین لحظه ثبت می‌شود و صفحهٔ نتیجهٔ دور را می‌بینی." : undefined}
          confirmLabel={endless ? "آره، پایان پرواز" : undefined}
          onOpenChange={(o) => { setExitAskSafe(o); if (!o) resume(); }}
          onConfirm={() => {
            if (endlessRef.current) { finishEndless("exit"); return; }
            sessionRef.current?.abandon("exit");
            stopSpeaking(); overRef.current = true;
            setExitAskSafe(false); resume(); setPhase("setup");
          }}
        />
      </GameShell>

      <TutorialOverlay
        game={GAME_KEY}
        steps={tutorialSteps}
        open={tutorialOpen}
        onOpenChange={handleTutorialOpenChange}
      />
    </div>
  );
}
