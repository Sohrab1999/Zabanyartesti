"use client";

import { useRef, type MouseEvent } from "react";
import {
  CheckCircle2, Headphones, Pause, Play, Sparkles, Target, Timer, Volume2, XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, faNum, fmtTime } from "@/lib/utils";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { GameExitGuard } from "../kit/exit-guard";
import { GameShell } from "../kit/game-shell";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { FREE_PLAYS, GAME_KEY, TUTORIAL_STEPS, type HuntQuestion } from "./engine";
import { VisualClueBadge } from "./visual-clue-badge";
import type { useListeningHunt } from "./use-listening-hunt";

export function ListeningPlayView({ g }: { g: ReturnType<typeof useListeningHunt> }) {
  const hudScoreRef = useRef<HTMLSpanElement | null>(null);
  const q: HuntQuestion | undefined = g.deck[g.idx];
  const pct = Math.round(((g.idx + (g.result !== null ? 1 : 0)) / Math.max(g.deck.length, 1)) * 100);
  const liveScore = Math.max(0, g.correct - g.penalty);

  const replayLabel = g.plays < FREE_PLAYS ? `پخش دوباره (${faNum(FREE_PLAYS - g.plays)} رایگان باقی)` : `پخش دوباره (−${faNum(g.replayCost)} امتیاز)`;
  const replayAria = g.plays < FREE_PLAYS ? `پخش دوبارهٔ صدا — ${faNum(FREE_PLAYS - g.plays)} پخش رایگان باقی` : `پخش دوبارهٔ صدا — هر پخش ${faNum(g.replayCost)} امتیاز کم می‌کند`;

  const onOptionClick = (optIdx: number, e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const hudRect = hudScoreRef.current?.getBoundingClientRect();
    g.handleOption(optIdx, false, {
      originX: rect.left + rect.width / 2,
      originY: rect.top + rect.height / 2,
      targetX: hudRect ? hudRect.left + hudRect.width / 2 : undefined,
      targetY: hudRect ? hudRect.top + hudRect.height / 2 : undefined,
    });
  };

  return (
    <>
      <GameShell
        title="شکار صدا"
        icon={<Headphones size={18} />}
        stats={
          <>
            <Badge variant="secondary" className="gap-1 text-[11px]"><Headphones size={11} />{faNum(g.idx + 1)} / {faNum(g.deck.length)}</Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]"><Timer size={11} />{fmtTime(g.secs)}</Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]"><Target size={11} className="text-emerald-500" />{faNum(g.correct)} درست</Badge>
            <span ref={hudScoreRef} className="inline-flex">
              <Badge variant="secondary" className="gap-1 text-[11px]"><Sparkles size={11} className="text-teal-500" />{faNum(liveScore)} امتیاز</Badge>
            </span>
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
        onMuteToggle={g.handleMuteToggle}
        onHelp={g.handleHelp}
        onExit={g.handleExitClick}
      >
        <div className="relative">
          <div className={cn("space-y-4", g.paused && "pointer-events-none blur-sm")} aria-hidden={g.paused}>
            {q && (
              <Card>
                <CardContent className="space-y-5 p-6">
                  <div className="flex flex-col items-center gap-3 text-center">
                    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 shadow-inner dark:text-emerald-400">
                      {g.result === null ? <Headphones size={38} /> : <Volume2 size={38} />}
                    </span>
                    <div>
                      <p className="text-[15px] font-black">به دقت گوش کن…</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">واژه پنهان است — فقط با گوش شکار می‌شود!</p>
                    </div>
                    <Button variant="outline" className="min-h-11 gap-2" onClick={g.handleReplay} disabled={g.result !== null || g.paused} aria-label={replayAria}>
                      <Volume2 size={16} />{replayLabel}
                    </Button>
                  </div>

                  <VisualClueBadge
                    word={q.word}
                    meaning={q.meaning}
                    level={g.level}
                    result={g.result}
                  />

                  <div className="grid grid-cols-1 gap-2">
                    {q.options.map((opt, i) => {
                      const isAnswer = i === q.answer, isSelected = i === g.selected, showState = g.result !== null;
                      return (
                        <SquashStretchBox
                          key={opt}
                          triggerOnPress={!showState}
                          tier={showState && isAnswer && isSelected ? "medium" : "small"}
                          pulseKey={showState && isSelected ? `${g.idx}-${isAnswer}` : undefined}
                        >
                          <button
                            type="button"
                            onClick={(e) => onOptionClick(i, e)}
                            disabled={showState}
                            aria-keyshortcuts={String(i + 1)}
                            aria-label={`گزینهٔ ${faNum(i + 1)}: ${opt}`}
                            className={cn(
                              "flex min-h-12 w-full items-center gap-3 rounded-xl border-2 bg-card px-4 py-2.5 text-right text-[14px] font-bold shadow-sm transition-all",
                              !showState && "hover:border-primary/60 hover:bg-muted/50",
                              showState && isAnswer && "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                              showState && !isAnswer && isSelected && "match-shake border-destructive bg-destructive/10 text-destructive",
                              showState && !isAnswer && !isSelected && "opacity-40",
                            )}
                          >
                            <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[12px] font-black", showState && isAnswer ? "border-emerald-500 text-emerald-600 dark:text-emerald-400" : "border-primary/30 text-primary")}>
                              {faNum(i + 1)}
                            </span>
                            <span className="flex-1">{opt}</span>
                            {showState && isAnswer && <CheckCircle2 size={17} className="shrink-0 text-emerald-500" />}
                            {showState && !isAnswer && isSelected && <XCircle size={17} className="shrink-0 text-destructive" />}
                          </button>
                        </SquashStretchBox>
                      );
                    })}
                  </div>

                  <p className="text-center text-[10px] text-muted-foreground">
                    کلیدهای {faNum(1)} تا {faNum(g.totalOptions)} برای انتخاب سریع — از پخش سوم به بعد هر پخش دوباره {faNum(g.replayCost)} امتیاز کم می‌کند
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {g.paused && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/80 backdrop-blur-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary"><Pause size={26} /></span>
              <p className="text-sm font-black">بازی متوقف شد</p>
              <Button onClick={g.resume} className="h-11 gap-2"><Play size={16} />ادامهٔ بازی</Button>
            </div>
          )}
        </div>

        <GameExitGuard open={g.exitAsk} onOpenChange={g.setExitAsk} onConfirm={g.confirmExit} />
        {g.hintElement}
      </GameShell>
      <TutorialOverlay game={GAME_KEY} steps={TUTORIAL_STEPS} open={g.tutorialOpen} onOpenChange={g.handleTutorialOpenChange} />
    </>
  );
}
