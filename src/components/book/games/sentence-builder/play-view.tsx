"use client";

import { useMemo } from "react";
import { Blocks, CheckCircle2, Eraser, Lightbulb, ListOrdered, Pause, Play, SkipForward, Timer, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, faNum, fmtTime } from "@/lib/utils";
import { VocabIllustration } from "../../atlas/vocab-illustration";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { GameExitGuard } from "../kit/exit-guard";
import { GameShell } from "../kit/game-shell";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { GAME_KEY, KIND_LABEL } from "./engine";
import { SENTENCE_TUTORIAL_STEPS } from "./setup-view";
import type { useSentenceGame } from "./use-sentence-game";

export function SentencePlayView({ g }: { g: ReturnType<typeof useSentenceGame> }) {
  const current = g.deck[g.idx];
  const words = current ? current.words : [];
  const pct = Math.round(((g.solved + g.skipped) / Math.max(g.deck.length, 1)) * 100);
  const usedIds = useMemo(() => new Set(g.slots.filter((x): x is number => x !== null)), [g.slots]);
  const wordOfById = (tileId: number | null) =>
    tileId === null ? "" : (g.tiles.find((t) => t.id === tileId)?.word ?? "");

  return (
    <>
      <GameShell
        title="سازندهٔ جمله"
        icon={<Blocks size={18} />}
        stats={
          <>
            <Badge variant="secondary" className="gap-1 text-[11px]"><ListOrdered size={11} className="text-teal-500" />جمله {faNum(g.idx + 1)} از {faNum(g.deck.length)}</Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]"><Timer size={11} />{fmtTime(g.secs)}</Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]"><CheckCircle2 size={11} className="text-primary" />{faNum(g.solved)} درست</Badge>
            {g.skipped > 0 && (
              <Badge variant="outline" className="gap-1 border-destructive/40 text-[11px] text-destructive">
                <XCircle size={11} />{faNum(g.skipped)} ردشده
              </Badge>
            )}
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
            {current && (
              <div className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary" className="text-[10px]">{KIND_LABEL[current.kind]}</Badge>
                    {current.lesson > 0 && <Badge variant="outline" className="text-[10px]">درس {faNum(current.lesson)}</Badge>}
                    <Badge variant="outline" className="text-[10px]">{faNum(words.length)} واژه</Badge>
                    {g.prefixLockCount > 0 && (
                      <Badge className="gap-1 border-emerald-500/40 bg-emerald-500/15 text-[10px] text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={10} />{faNum(g.prefixLockCount)} پیشوند قفل‌شده
                      </Badge>
                    )}
                  </div>
                  {current.src && <VocabIllustration word={current.src} meaningFa={current.fa} size="xs" enableZoom />}
                </div>

                <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-center">
                  <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400">ترجمهٔ جمله — از روی معنی بچین</p>
                  {current.fa ? (
                    <p className="mt-1 text-[14px] font-black leading-7">{current.fa}</p>
                  ) : (
                    <p className="mt-1 text-[12px] font-bold leading-6 text-muted-foreground">
                      برای این مثال ترجمه‌ای ثبت نشده
                      {current.src && (
                        <> — مثالِ واژهٔ <span dir="ltr" className="font-en text-[13px] font-black text-foreground">{current.src}</span></>
                      )}
                    </p>
                  )}
                </div>

                <div
                  dir="ltr"
                  role="group"
                  aria-label="جملهٔ در حال ساخت — با فلش‌های چپ و راست واژهٔ انتخابی را با همسایه‌اش جابه‌جا کن و با Enter به استخر برگردان"
                  aria-keyshortcuts="ArrowLeft ArrowRight Enter Space"
                  tabIndex={g.paused ? -1 : 0}
                  onKeyDown={g.handleRowKeyDown}
                  className={cn("flex min-h-14 flex-wrap items-center justify-center gap-1.5", g.pop && "match-pop")}
                >
                  {g.slots.map((slotId, i) => {
                    const isPrefixLocked = i < g.prefixLockCount;
                    return slotId === null ? (
                      <div key={`slot-${i}`} className="h-11 min-w-16 rounded-xl border-2 border-dashed border-muted-foreground/30" />
                    ) : (
                      <SquashStretchBox key={`slot-${i}-${slotId}`} tier="small" pulseKey={slotId} triggerOnPress>
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => { g.setActiveSlot(i); g.returnAt(i); }}
                          disabled={g.busy}
                          aria-label={`برگشت واژه ${wordOfById(slotId)} به استخر — جایگاه ${faNum(i + 1)}`}
                          aria-keyshortcuts="Enter Space"
                          data-active={i === g.activeSlot ? "true" : undefined}
                          className={cn(
                            "inline-flex h-11 items-center gap-1 rounded-xl border-2 px-3 font-en text-[13px] font-black transition-all disabled:pointer-events-none disabled:opacity-60 sm:text-[15px]",
                            isPrefixLocked
                              ? "border-emerald-500/70 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
                              : "border-primary/40 bg-primary/10 text-primary hover:border-primary/70 hover:bg-primary/20",
                            i === g.activeSlot && "ring-2 ring-amber-400 ring-offset-1",
                          )}
                        >
                          {isPrefixLocked && <CheckCircle2 size={13} className="shrink-0" />}
                          {wordOfById(slotId)}
                        </button>
                      </SquashStretchBox>
                    );
                  })}
                </div>

                <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2">
                  {g.tiles.map((t) => (
                    <SquashStretchBox key={t.id} tier="small" pulseKey={!usedIds.has(t.id)} triggerOnPress>
                      <button
                        type="button"
                        onClick={() => g.placeTile(t.id)}
                        disabled={usedIds.has(t.id) || g.busy}
                        aria-label={`جای‌گذاری واژه ${t.word}`}
                        aria-keyshortcuts="Enter"
                        className="h-11 min-h-11 rounded-xl border bg-card px-3 font-en text-[13px] font-black shadow-sm transition-all hover:border-primary/50 hover:bg-primary/5 disabled:pointer-events-none disabled:opacity-25 sm:text-[15px]"
                      >
                        {t.word}
                      </button>
                    </SquashStretchBox>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={g.clearAll} disabled={g.busy} className="min-h-11 flex-1 gap-1.5 text-[12px]">
                    <Eraser size={15} /> پاک کردن
                  </Button>
                  <Button variant="outline" onClick={g.applyHint} disabled={g.busy} className="min-h-11 flex-1 gap-1.5 border-amber-500/40 text-[12px] text-amber-600 hover:bg-amber-500/10 hover:text-amber-600 dark:text-amber-400">
                    <Lightbulb size={15} /> راهنما
                  </Button>
                  <Button variant="ghost" onClick={g.skipSentence} disabled={g.busy} className="min-h-11 flex-1 gap-1.5 text-[12px] text-destructive hover:bg-destructive/10 hover:text-destructive">
                    <SkipForward size={15} /> رد کردن
                  </Button>
                </div>

                <p className="text-center text-[10px] text-muted-foreground">
                  کیبورد: فلش‌های ←→ واژهٔ انتخابی را جابه‌جا می‌کنند · Enter واژه را به استخر برمی‌گرداند · Backspace آخرین واژه را برمی‌گرداند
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
        {g.hint.element}
      </GameShell>
      <TutorialOverlay game={GAME_KEY} steps={SENTENCE_TUTORIAL_STEPS} open={g.tutorialOpen} onOpenChange={g.handleTutorialOpenChange} />
    </>
  );
}
