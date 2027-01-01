"use client";

import {
  CheckCircle2, Coins, Eraser, Lightbulb, Pause, Play, Shuffle, SkipForward, Target, Timer, Volume2, XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, faNum, fmtTime } from "@/lib/utils";
import { speak } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";
import { VocabIllustration } from "../../atlas/vocab-illustration";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { GameExitGuard } from "../kit/exit-guard";
import { GameShell } from "../kit/game-shell";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { baseWord, GAME_KEY } from "./engine";
import { SCRAMBLE_TUTORIAL_STEPS } from "./setup-view";
import type { useScrambleGame } from "./use-scramble-game";

export function ScramblePlayView({ g }: { g: ReturnType<typeof useScrambleGame> }) {
  const { speed } = useVoiceSpeed();
  const current = g.deck[g.idx];
  const usedIds = new Set(g.slots.filter((s): s is number => s !== null));
  const letterOf = (id: number): string => g.tiles.find((t) => t.id === id)?.letter ?? "";
  const pct = Math.round(((g.solved + g.skipped) / Math.max(g.deck.length, 1)) * 100);

  return (
    <>
      <GameShell
        title="حروف جابه‌جا"
        icon={<Shuffle size={18} />}
        stats={
          <>
            <Badge variant="secondary" className="gap-1 text-[11px]"><Target size={11} className="text-amber-500" />واژه {faNum(g.idx + 1)} از {faNum(g.deck.length)}</Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]"><Timer size={11} />{fmtTime(g.secs)}</Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]"><Coins size={11} className="text-amber-500" />{faNum(g.roundScore)} امتیاز</Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]"><CheckCircle2 size={11} className="text-primary" />{faNum(g.solved)} حل‌شده</Badge>
            {g.skipped > 0 && <Badge variant="outline" className="gap-1 border-destructive/40 text-[11px] text-destructive"><XCircle size={11} />{faNum(g.skipped)} ردشده</Badge>}
            {g.hinted > 0 && <Badge variant="outline" className="gap-1 border-amber-500/40 text-[11px] text-amber-600 dark:text-amber-400"><Lightbulb size={11} />{faNum(g.hinted)} راهنما</Badge>}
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
          {current && (
            <div
              className={cn("space-y-5 rounded-2xl border bg-card p-4 sm:p-6", g.paused && "pointer-events-none select-none blur-sm")}
              aria-hidden={g.paused}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="secondary" className="text-[10px]">{current.lessonLabel}</Badge>
                  {current.pos && <Badge variant="outline" dir="ltr" className="font-en text-[10px]">{current.pos}</Badge>}
                </div>
                <button
                  type="button"
                  dir="ltr"
                  aria-label="پخش تلفظ"
                  onClick={() => speak(baseWord(current.word), { speed })}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-muted/50 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                >
                  <Volume2 size={18} />
                </button>
              </div>

              <div className="flex items-center justify-center gap-3 rounded-xl bg-muted/50 p-3">
                <VocabIllustration word={current.word} meaningFa={current.meaning} size="sm" enableZoom />
                <div className="text-center sm:text-right">
                  <p className="text-[10px] font-bold text-muted-foreground">معنی</p>
                  <p className="mt-0.5 text-[15px] font-black leading-7">{current.meaning}</p>
                </div>
              </div>

              {g.reveal && (
                <div className="flex justify-center">
                  <Badge className="gap-1.5 border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 size={12} />
                    <span dir="ltr" className="font-en">{g.reveal}</span>
                  </Badge>
                </div>
              )}

              <div dir="ltr" className={cn("flex min-h-14 flex-wrap items-center justify-center gap-1.5", g.pop && "match-pop")}>
                {g.slots.map((slotId, i) =>
                  slotId === null ? (
                    <div key={`slot-${i}`} className="h-12 w-12 rounded-xl border-2 border-dashed border-muted-foreground/30" />
                  ) : (
                    <SquashStretchBox key={`slot-${i}-${slotId}`} tier="small" pulseKey={slotId} triggerOnPress>
                      <button
                        type="button"
                        onClick={() => g.returnAt(i)}
                        disabled={g.busy}
                        aria-label={`برگرداندن حرف ${letterOf(slotId)}`}
                        className="h-12 w-12 rounded-xl border-2 border-primary/40 bg-primary/10 font-en text-xl font-black text-primary transition-all hover:border-primary/70 hover:bg-primary/20 disabled:pointer-events-none disabled:opacity-60"
                      >
                        {letterOf(slotId)}
                      </button>
                    </SquashStretchBox>
                  ),
                )}
              </div>

              <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2">
                {g.tiles.map((t) => (
                  <SquashStretchBox key={t.id} tier="small" pulseKey={!usedIds.has(t.id)} triggerOnPress>
                    <button
                      type="button"
                      onClick={() => g.placeTile(t.id)}
                      disabled={usedIds.has(t.id) || g.busy}
                      aria-label={`حرف ${t.letter}`}
                      className={cn(
                        "h-12 w-12 rounded-xl border bg-card font-en text-lg font-black shadow-sm transition-all",
                        "hover:border-primary/50 hover:bg-primary/5 disabled:pointer-events-none disabled:opacity-25",
                      )}
                    >
                      {t.letter}
                    </button>
                  </SquashStretchBox>
                ))}
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <Button variant="outline" onClick={g.returnLast} disabled={g.busy} className="min-h-11 gap-1.5 text-[12px]">
                  <Eraser size={15} /> واگرد / پاک کردن
                </Button>
                <Button
                  variant="outline"
                  onClick={g.applyHint}
                  disabled={g.busy}
                  className="min-h-11 gap-1.5 border-amber-500/40 text-[12px] text-amber-600 hover:bg-amber-500/10 hover:text-amber-600 dark:text-amber-400"
                >
                  <Lightbulb size={15} />{`راهنما (−${faNum(g.hintCost)} امتیاز)`}
                </Button>
                <Button
                  variant="ghost"
                  onClick={g.skipWord}
                  disabled={g.busy}
                  className="min-h-11 gap-1.5 text-[12px] text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <SkipForward size={15} /> رد کردن
                </Button>
              </div>

              <p className="text-center text-[10px] text-muted-foreground">
                کیبورد: حروف انگلیسی جای‌گذاری می‌کنند · Backspace آخرین حرکت را برمی‌گرداند
              </p>
            </div>
          )}

          {g.paused && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/80 backdrop-blur-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary"><Pause size={26} /></span>
              <p className="text-sm font-black">بازی متوقف شد</p>
              <Button onClick={g.resume} className="h-11 gap-2"><Play size={16} /> ادامهٔ بازی</Button>
            </div>
          )}
        </div>

        <GameExitGuard open={g.exitAsk} onOpenChange={g.setExitAsk} onConfirm={g.handleConfirmExit} />
        {g.hint.element}
      </GameShell>
      <TutorialOverlay game={GAME_KEY} steps={SCRAMBLE_TUTORIAL_STEPS} open={g.tutorialOpen} onOpenChange={g.handleTutorialOpenChange} />
    </>
  );
}
