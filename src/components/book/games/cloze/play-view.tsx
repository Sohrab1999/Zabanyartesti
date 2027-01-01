"use client";

import { CheckCircle2, Pause, PencilLine, Play, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, faNum, fmtTime } from "@/lib/utils";
import { AI_FALLBACK_LABEL } from "../../ai/ai-pipeline";
import { VocabIllustration } from "../../atlas/vocab-illustration";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { GameExitGuard } from "../kit/exit-guard";
import { GameShell } from "../kit/game-shell";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { BLANK, GAME_KEY } from "./engine";
import { CLOZE_TUTORIAL_STEPS } from "./setup-view";
import type { useClozeGame } from "./use-cloze-game";

export function ClozePlayView({ g }: { g: ReturnType<typeof useClozeGame> }) {
  const item = g.deck[g.idx];
  const splitAt = item ? item.sentence.indexOf(BLANK) : -1;
  const before = item && splitAt >= 0 ? item.sentence.slice(0, splitAt) : "";
  const after = item && splitAt >= 0 ? item.sentence.slice(splitAt + BLANK.length) : "";
  const revealed = g.picked !== null;
  const answered = g.idx + (revealed ? 1 : 0);
  const pct = Math.round((answered / Math.max(g.deck.length, 1)) * 100);

  return (
    <>
      <GameShell
        title="جای خالی"
        icon={<PencilLine size={18} />}
        stats={
          <>
            <Badge variant="secondary" className="gap-1 text-[11px]"><PencilLine size={11} />{faNum(g.idx + 1)} / {faNum(g.deck.length)}</Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]"><Timer size={11} />{fmtTime(g.secs)}</Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]"><CheckCircle2 size={11} className="text-emerald-500" />{faNum(g.correctCount)} درست</Badge>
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
            {item && (
              <div className="space-y-4 rounded-2xl border bg-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className="border-teal-500/40 text-[10px] text-teal-600 dark:text-teal-400">{item.lessonLabel}</Badge>
                    {item.source === "ai" && (
                      <Badge variant="outline" className="border-amber-500/40 text-[10px] text-amber-600 dark:text-amber-400">✨ هوشمند</Badge>
                    )}
                    {item.aiFallback && (
                      <Badge variant="outline" className="text-[10px]">{AI_FALLBACK_LABEL}</Badge>
                    )}
                  </div>
                  <VocabIllustration word={item.rawWord} meaningFa={item.fa} size="xs" enableZoom />
                </div>

                <p dir="ltr" className="font-en text-[15px] leading-8 sm:text-base">
                  {splitAt >= 0 ? (
                    <>
                      {before}
                      <SquashStretchBox tier="small" pulseKey={revealed} className="mx-1 inline-block">
                        <span className="inline-block min-w-16 rounded-md border-b-2 border-amber-500/70 bg-amber-500/10 px-2 text-center font-black text-amber-600 dark:text-amber-400">
                          {revealed ? item.answer : "؟"}
                        </span>
                      </SquashStretchBox>
                      {after}
                    </>
                  ) : (
                    item.sentence
                  )}
                </p>

                <p className="border-r-2 border-primary/30 pr-3 text-[12px] leading-6 text-muted-foreground">
                  {item.source === "ai" ? item.fa : `ترجمه: ${item.fa}`}
                </p>

                <div className="grid gap-2 sm:grid-cols-3">
                  {item.options.map((opt, i) => {
                    const isAnswer = opt === item.answer;
                    const isPicked = g.picked === opt;
                    return (
                      <SquashStretchBox key={opt} tier="small" pulseKey={isPicked} triggerOnPress>
                        <button
                          type="button"
                          dir="ltr"
                          disabled={revealed}
                          onClick={() => g.answer(opt)}
                          aria-keyshortcuts={String(i + 1)}
                          className={cn(
                            "relative min-h-12 w-full rounded-xl border bg-card px-3 py-2.5 text-center font-en text-[15px] font-black transition-all",
                            revealed && isAnswer
                              ? isPicked
                                ? "match-pop border-primary bg-primary/10 text-primary"
                                : "border-primary/50 ring-1 ring-primary"
                              : revealed
                                ? isPicked
                                  ? "match-shake border-destructive/60 bg-destructive/10 text-destructive"
                                  : "border-border opacity-60"
                                : "border-border hover:border-primary/50",
                          )}
                        >
                          <kbd
                            aria-hidden
                            className="absolute left-1.5 top-1/2 -translate-y-1/2 rounded-md border bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground"
                          >
                            {faNum(i + 1)}
                          </kbd>
                          {opt}
                        </button>
                      </SquashStretchBox>
                    );
                  })}
                </div>

                <p className="text-center text-[10px] text-muted-foreground">
                  با کلیدهای {faNum(1)} تا {faNum(g.optCount)} هم می‌توانی گزینه را انتخاب کنی
                </p>
              </div>
            )}
          </div>

          {g.paused && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/80 backdrop-blur-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary"><Pause size={26} /></span>
              <p className="text-sm font-black">بازی متوقف شد</p>
              <Button onClick={g.resume} className="h-11 gap-2"><Play size={16} /> ادامهٔ بازی</Button>
            </div>
          )}
        </div>

        <GameExitGuard open={g.exitAsk} onOpenChange={g.setExitAsk} onConfirm={g.handleConfirmExit} />
      </GameShell>
      <TutorialOverlay game={GAME_KEY} steps={CLOZE_TUTORIAL_STEPS} open={g.tutorialOpen} onOpenChange={g.handleTutorialOpenChange} />
    </>
  );
}
