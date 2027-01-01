"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, LogOut, Timer, Volume2, VolumeX, WifiOff, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn, faNum } from "@/lib/utils";
import { FloatingScoreLayer } from "../juice/floating-score-layer";
import { ScreenFlashOverlay } from "../juice/screen-flash-overlay";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { useTraumaShake } from "../juice/use-trauma-shake";
import { isSoundMuted, subscribeSound, toggleSoundMuted } from "../kit/sound-engine";
import { getDuelBotMeta } from "./duel-bot-ai";
import { describeOpt, QUESTION_MS } from "./engine";
import { DuelTugOfWarBar } from "./tug-of-war-bar";
import type { useDuelTransport } from "./use-duel-transport";

export function ArenaPlayingView({ s }: { s: ReturnType<typeof useDuelTransport> }) {
  const { shakeTransform, popups } = useTraumaShake();
  const [muted, setMuted] = useState(() => isSoundMuted());

  useEffect(() => subscribeSound(() => setMuted(isSoundMuted())), []);

  const { question, myChoice, reveal, connected, handleAnswer } = s;

  useEffect(() => {
    if (!question || myChoice !== null || reveal !== null || !connected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const num = Number(e.key);
      if (num >= 1 && num <= question.options.length) {
        e.preventDefault();
        handleAnswer(num - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [question, myChoice, reveal, connected, handleAnswer]);

  const myScore = s.scores?.[s.meId] ?? null;
  const oppScore = s.opponent && s.scores ? (s.scores[s.opponent.id] ?? null) : null;
  const myDelta = reveal && myScore && myScore.lastDelta > 0 ? myScore.lastDelta : null;
  const oppDelta = reveal && oppScore && oppScore.lastDelta > 0 ? oppScore.lastDelta : null;
  const remainingSec = Math.ceil(s.remaining / 1000);
  const timePct = question ? Math.max(0, Math.min(100, (s.remaining / QUESTION_MS) * 100)) : 0;
  const tugScale = Math.max(30, (question?.total ?? 7) * 14);
  const centerLabel = s.arenaMode === "ghost-challenge" && s.loadedChallenge
    ? `هدف چالش: ${faNum(s.loadedChallenge.creatorScore)}`
    : s.arenaMode === "offline-bot"
      ? getDuelBotMeta(s.botPersona).nameFa
      : "";

  return (
    <div className="min-w-0 space-y-2.5 will-change-transform" style={shakeTransform ? { transform: shakeTransform } : undefined}>
      <FloatingScoreLayer popups={popups} />
      <ScreenFlashOverlay />

      <div className="flex min-w-0 items-center justify-between gap-2">
        <h2 className="truncate text-[13px] font-black">
          {question ? `سؤال ${faNum(question.index + 1)} از ${faNum(question.total)}` : "در حال آماده‌سازی…"}
        </h2>
        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={cn(
              "inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs font-black tabular-nums",
              remainingSec <= 5 && remainingSec > 0 ? "animate-pulse border-rose-500/45 text-rose-700 dark:text-rose-400" : "border-emerald-500/45 text-emerald-700 dark:text-emerald-300",
            )}
            aria-label={`${faNum(remainingSec)} ثانیه باقی مانده`}
          >
            <Timer size={13} aria-hidden />
            {faNum(remainingSec)}
          </span>
          <Button type="button" variant="ghost" size="icon" onClick={() => setMuted(toggleSoundMuted())} aria-label={muted ? "روشن کردن صدای بازی" : "بی‌صدا کردن بازی"} className="h-9 w-9 rounded-lg text-muted-foreground hover:text-foreground">
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </Button>
          <Button type="button" variant="ghost" size="icon" onClick={() => (s.onRequestClose ? s.onRequestClose() : s.handleExit())} aria-label="خروج از مسابقه" className="h-9 w-9 rounded-lg text-muted-foreground hover:text-rose-600">
            <LogOut size={16} />
          </Button>
        </div>
      </div>

      <Progress value={question && !reveal ? timePct : 0} className="h-1.5" aria-hidden />

      <DuelTugOfWarBar
        compact name1={s.name.trim() || "تو"} name2={s.opponent ? s.opponent.name : "حریف"}
        wins1={myScore?.score ?? 0} wins2={oppScore?.score ?? 0} delta1={myDelta} delta2={oppDelta}
        streak1={s.streakMe} streak2={s.streakOpp} totalRounds={tugScale}
        isBot={s.arenaMode === "offline-bot"} botStatusFa="" centerLabel={centerLabel}
      />

      {!connected && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-[11.5px] font-medium text-rose-700 dark:text-rose-300" role="alert">
          <WifiOff size={14} className="shrink-0" />
          ارتباط قطع شد — تلاش برای اتصال دوباره…
        </div>
      )}

      {question ? (
        <>
          <div className="rounded-2xl border bg-card px-3.5 py-3" role="group" aria-label="متن سؤال">
            <p dir="ltr" lang="en" className="text-center text-[14.5px] font-bold leading-6">{question.text}</p>
          </div>

          <div className="flex flex-col gap-2" role="group" aria-label="گزینه‌های سؤال">
            {question.options.map((opt, idx) => {
              const isCorrect = reveal !== null && idx === reveal.answer;
              const isMyWrong = reveal !== null && myChoice === idx && idx !== reveal.answer;
              const isPicked = myChoice === idx && reveal === null;
              return (
                <SquashStretchBox
                  key={idx}
                  triggerOnPress={myChoice === null && reveal === null && connected}
                  tier={isCorrect && myChoice === idx ? "large" : "small"}
                  pulseKey={reveal !== null && myChoice === idx ? `${question.index}-${isCorrect}` : undefined}
                >
                  <button
                    type="button"
                    dir="ltr"
                    lang="en"
                    onClick={() => handleAnswer(idx)}
                    disabled={myChoice !== null || reveal !== null || !connected}
                    aria-label={describeOpt(opt, idx)}
                    className={cn(
                      "flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all",
                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-default",
                      isCorrect
                        ? "border-emerald-500 bg-emerald-500/15 font-bold text-emerald-800 dark:text-emerald-200"
                        : isMyWrong
                          ? "border-rose-500 bg-rose-500/10 text-rose-700 line-through dark:text-rose-300"
                          : isPicked
                            ? "border-amber-500 bg-amber-500/15 font-bold text-amber-800 dark:text-amber-200"
                            : "bg-card text-card-foreground hover:border-emerald-500/40 hover:bg-emerald-500/5",
                    )}
                  >
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border/70 bg-muted/50 text-[11px] font-black tabular-nums text-muted-foreground">
                      {idx + 1}
                    </span>
                    <span className="min-w-0 flex-1 text-[13.5px] leading-5">{opt}</span>
                    {isCorrect && <CheckCircle2 size={18} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />}
                    {isMyWrong && <XCircle size={18} className="shrink-0 text-rose-600 dark:text-rose-400" aria-hidden />}
                  </button>
                </SquashStretchBox>
              );
            })}
          </div>

          {reveal !== null && (
            <p className="text-center text-[11px] text-muted-foreground" role="status">سؤال بعدی دارد می‌آید…</p>
          )}
        </>
      ) : (
        <div className="flex h-32 items-center justify-center gap-2 rounded-2xl border bg-card text-[12px] text-muted-foreground">
          <Loader2 size={15} className="animate-spin" /> همگام‌سازی با اتاق…
        </div>
      )}
    </div>
  );
}
