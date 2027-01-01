"use client";

/**
 * playing-view — نمای حین بازی «مار و پله واژگانی» با پاکسازی `DS_CLEAN_ZERO`،
 * نوار وضعیت تک‌ردیفه، کارت واحد وضعیت بازیکن‌ها و اسکرول هوشمند موبایل (فاز ۳.۱ و ۳.۳).
 */

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Dices, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GameExitGuard } from "../kit/exit-guard";
import { GameShell } from "../kit/game-shell";
import { toggleSoundMuted } from "../kit/sound-engine";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { faNum } from "../shared";
import { BoardCanvas, type BoardCanvasProps } from "./board-canvas";
import { HotseatHandoffBanner } from "./hotseat-handoff-banner";
import { PlayerStatusStrip } from "./player-status-strip";
import { QuestionDicePanel, type QuestionDicePanelProps } from "./question-dice-panel";
import type { TurnClockStore } from "./turn-clock-store";
import { TurnTimerBadge } from "./turn-timer-badge";
import { TUTORIAL_STEPS } from "./tutorial-steps";
import { GAME_KEY, type Mode, type PlayerInventory, type TurnHandoffInfo } from "./types";

export interface PlayingViewProps {
  clock: TurnClockStore;
  mode: Mode;
  turnHandoff: TurnHandoffInfo;
  inventories: readonly PlayerInventory[];
  liveMsg: string;
  paused: boolean;
  muted: boolean;
  exitAsk: boolean;
  tutorialOpen: boolean;
  hintElement: ReactNode;
  boardProps: BoardCanvasProps;
  questionProps: QuestionDicePanelProps;
  onPauseToggle: () => void;
  onResume: () => void;
  onMuteChange: (muted: boolean) => void;
  onHelp: () => void;
  onExitClick: () => void;
  onExitAskChange: (open: boolean) => void;
  onSaveAndExit: () => void;
  onConfirmExit: () => void;
  onTutorialOpenChange: (open: boolean) => void;
}

export function PlayingView(props: PlayingViewProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const boardSectionRef = useRef<HTMLDivElement>(null);
  const questionSectionRef = useRef<HTMLDivElement>(null);
  const sawRollRef = useRef(false);
  const { boardProps, questionProps } = props;
  const cp = boardProps.players[boardProps.cur] ?? boardProps.players[0];

  const scrollToEl = useCallback((el: HTMLElement | null) => {
    if (!el || typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
  }, []);

  const handleJumpToBoard = useCallback(() => {
    scrollToEl(boardSectionRef.current);
  }, [scrollToEl]);

  const handleToggleFullscreen = useCallback(() => {
    setIsFullscreen((v) => !v);
  }, []);

  // اسکرول نرم خودکار موبایل به تخته هنگام پرتاب تاس و بازگشت پس از پایان حرکت
  useEffect(() => {
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    if (questionProps.diceFace !== null) {
      sawRollRef.current = true;
      scrollToEl(boardSectionRef.current);
    } else if (sawRollRef.current) {
      sawRollRef.current = false;
      scrollToEl(questionSectionRef.current);
    }
  }, [questionProps.diceFace, questionProps.qNum, scrollToEl]);

  if (!cp) return null;

  return (
    <div className={cn(isFullscreen && "fixed inset-0 z-50 overflow-y-auto bg-background/98 px-3 py-2 backdrop-blur-md sm:px-6")}>
      <GameShell
        wide
        title={`مار و پله — ${boardProps.activeBoard.title}`}
        icon={<Dices size={18} />}
        stats={
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground tabular-nums">
            <TurnTimerBadge clock={props.clock} />
            <span aria-hidden>·</span>
            <span className="text-foreground">سؤال {faNum(questionProps.qNum)}</span>
            {questionProps.diceFace !== null && (
              <>
                <span aria-hidden>·</span>
                <span className="font-black text-amber-700 dark:text-amber-300">
                  تاس {faNum(questionProps.diceFace)}
                </span>
              </>
            )}
          </div>
        }
        liveMsg={props.liveMsg}
        progress={
          <PlayerStatusStrip
            players={boardProps.players}
            positions={boardProps.positions}
            inventories={props.inventories}
            cur={boardProps.cur}
            activeBoard={boardProps.activeBoard}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            onJumpToBoard={handleJumpToBoard}
          />
        }
        paused={props.paused}
        onPauseToggle={props.onPauseToggle}
        muted={props.muted}
        onMuteToggle={() => props.onMuteChange(toggleSoundMuted())}
        onHelp={props.onHelp}
        onExit={props.onExitClick}
      >
        <div className="relative">
          <div
            aria-hidden={props.paused}
            className={cn(
              "grid grid-cols-1 gap-3 lg:grid-cols-[minmax(320px,1fr)_minmax(360px,450px)] lg:items-start",
              props.paused && "pointer-events-none blur-sm select-none",
            )}
          >
            <div ref={questionSectionRef} className="space-y-3">
              {props.mode === "hotseat" && !cp.isBot && (
                <HotseatHandoffBanner
                  player={cp}
                  playerIndex={boardProps.cur}
                  handoff={props.turnHandoff}
                />
              )}
              <QuestionDicePanel {...questionProps} />
            </div>
            <div ref={boardSectionRef}>
              <BoardCanvas {...boardProps} />
            </div>
          </div>

          {props.paused && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/85 backdrop-blur-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Pause size={26} aria-hidden />
              </span>
              <p className="text-sm font-black">مار و پله متوقف شد</p>
              <p className="max-w-72 text-center text-xs leading-5 text-muted-foreground">
                ساعت دور ایستاده و هیچ حرکتی جلو نمی‌رود — با ادامه دقیقاً از همین‌جا
              </p>
              <Button onClick={props.onResume} className="min-h-11 gap-2 px-5 text-xs font-bold">
                <Play size={16} aria-hidden />
                ادامهٔ بازی
              </Button>
            </div>
          )}
        </div>

        <GameExitGuard
          open={props.exitAsk}
          onOpenChange={props.onExitAskChange}
          onSecondary={props.onSaveAndExit}
          secondaryLabel="ذخیره و خروج"
          onConfirm={props.onConfirmExit}
          confirmLabel="خروج و پاک‌کردن دور"
          description="دور مار و پله هنوز تمام نشده — می‌توانی پیشرفتت را ذخیره کنی تا بعداً دقیقاً از همین‌جا ادامه دهی."
        />
        {props.hintElement}
      </GameShell>
      <TutorialOverlay game={GAME_KEY} steps={TUTORIAL_STEPS} open={props.tutorialOpen} onOpenChange={props.onTutorialOpenChange} />
    </div>
  );
}
