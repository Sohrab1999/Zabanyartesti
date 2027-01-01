"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, LayoutGrid, Pause, Play, Snowflake, Target, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, faNum, fmtTime } from "@/lib/utils";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { GameExitGuard } from "../kit/exit-guard";
import { GameShell } from "../kit/game-shell";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { describeCardFace, GAME_KEY } from "./engine";
import { MemoryPowerHandBar } from "./power-hand-bar";
import { MEMORY_TUTORIAL_STEPS } from "./setup-view";
import { VisualCardFace } from "./visual-card-face";
import type { useMemoryGame } from "./use-memory-game";

export function MemoryPlayView({ g }: { g: ReturnType<typeof useMemoryGame> }) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const pct = Math.round((g.matchedIds.size / Math.max(g.cards.length, 1)) * 100);
  const isFrozen = g.power.freezeSecsLeft > 0;

  useEffect(() => {
    if (g.focusIdx === null) return;
    gridRef.current?.querySelector<HTMLButtonElement>('button[data-focused="true"]')?.scrollIntoView({ block: "nearest" });
  }, [g.focusIdx]);

  return (
    <>
      <GameShell
        title="تطبیق حافظه"
        icon={<LayoutGrid size={18} />}
        stats={
          <>
            <Badge
              variant="secondary"
              className={cn("gap-1 text-[11px]", isFrozen && "border border-sky-400/60 bg-sky-500/20 text-sky-600 dark:text-sky-300")}
            >
              {isFrozen ? <Snowflake size={11} className="animate-spin" /> : <Timer size={11} />}
              {fmtTime(g.secs)}
            </Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]">
              <Target size={11} className="text-amber-500" />
              {faNum(g.moves)} حرکت
            </Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]">
              <CheckCircle2 size={11} className="text-primary" />
              {faNum(g.matchedIds.size / 2)} / {faNum(g.pairCount)}
            </Badge>
          </>
        }
        liveMsg={g.liveMsg}
        progress={
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-l from-primary to-emerald-400 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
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
          <MemoryPowerHandBar power={g.power} paused={g.paused} />

          <div
            ref={gridRef}
            role="group"
            aria-label="گرید کارت‌ها — با فلش‌ها جابه‌جا شو، با Enter کارت را برگردان و با کلید ۱ و ۲ کارت قدرت بزن"
            tabIndex={g.paused ? -1 : 0}
            onKeyDown={g.handleGridKeyDown}
            className={cn("grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3", g.paused && "pointer-events-none blur-sm")}
            aria-hidden={g.paused}
          >
            {g.cards.map((c, i) => {
              const isMatched = g.matchedIds.has(c.id);
              const isPeeked = g.power.peekedIds.includes(c.id);
              const isHinted = g.power.hintPairIds.includes(c.id);
              const isOpen = isMatched || g.openIds.includes(c.id) || isPeeked;
              const isWrong = g.wrongIds.includes(c.id);
              const face = describeCardFace(c);
              const label = isMatched
                ? `کارت شمارهٔ ${faNum(i + 1)} — ${face} — جفت شد`
                : isOpen
                  ? `کارت شمارهٔ ${faNum(i + 1)} — ${face}`
                  : `کارت شمارهٔ ${faNum(i + 1)}`;

              return (
                <SquashStretchBox
                  key={c.id}
                  tier="small"
                  pulseKey={isMatched ? "matched" : isOpen ? "open" : "closed"}
                  triggerOnPress
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    data-card-id={c.id}
                    onClick={() => {
                      g.setFocusIdx(i);
                      g.handleCardClick(c);
                    }}
                    disabled={isMatched}
                    aria-pressed={isOpen}
                    aria-label={label}
                    data-focused={i === g.focusIdx ? "true" : undefined}
                    className={cn(
                      "flip-scene h-24 w-full sm:h-28 cursor-pointer select-none rounded-lg",
                      isMatched && "match-pop",
                      isWrong && "match-shake",
                      isPeeked && !isMatched && "ring-2 ring-cyan-400 ring-offset-1",
                      isHinted && !isMatched && "animate-pulse ring-2 ring-amber-400 ring-offset-2",
                      i === g.focusIdx && "ring-2 ring-amber-400 ring-offset-1",
                    )}
                  >
                    <div className={cn("flip-inner", isOpen && "flipped")}>
                      <div
                        className={cn(
                          "flip-face flex h-full w-full items-center justify-center rounded-xl border-2 border-primary/25 bg-gradient-to-br from-primary/15 to-amber-500/10 shadow-md",
                          isHinted && "border-amber-400 bg-amber-500/20",
                        )}
                      >
                        <span className={cn("text-2xl font-black text-primary/40", isHinted && "text-amber-500")}>
                          {isHinted ? "🔗" : "؟"}
                        </span>
                      </div>
                      <div
                        className={cn(
                          "flip-face flip-back flex h-full w-full items-center justify-center rounded-xl border bg-card p-1.5 shadow-md",
                          isMatched && "border-primary/50 opacity-60",
                          isPeeked && !isMatched && "border-cyan-400/80 bg-cyan-500/10",
                          isWrong && "border-destructive/60 bg-destructive/10",
                        )}
                      >
                        <VisualCardFace card={c} />
                      </div>
                    </div>
                  </button>
                </SquashStretchBox>
              );
            })}
          </div>

          {g.paused && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/80 backdrop-blur-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Pause size={26} />
              </span>
              <p className="text-sm font-black">بازی متوقف شد</p>
              <Button onClick={g.resume} className="h-11 gap-2">
                <Play size={16} />
                ادامهٔ بازی
              </Button>
            </div>
          )}
        </div>

        <GameExitGuard open={g.exitAsk} onOpenChange={g.setExitAsk} onConfirm={g.handleConfirmExit} />
        {g.hint.element}
      </GameShell>
      <TutorialOverlay
        game={GAME_KEY}
        steps={MEMORY_TUTORIAL_STEPS}
        open={g.tutorialOpen}
        onOpenChange={g.handleTutorialOpenChange}
      />
    </>
  );
}
