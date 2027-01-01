"use client";

import { Check, Keyboard, Loader2, LogOut, Mic, SkipForward, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { scoreLabel } from "@/lib/similarity";
import { SpeakButton } from "@/components/book/speak-button";
import { ClickableEnText } from "@/components/book/word-lookup";
import { faNum } from "@/components/book/games/shared";
import type { Conversation } from "@/data/types";
import { PronunciationFeedbackPanel } from "../pronunciation-feedback-panel";
import { TONE_STYLES } from "../use-speech-recognizer";
import {
  initialsOf, isRoleUserLine, speakerNamesByParity,
  type AnswerMode, type LineResult, type RecState, type Role,
} from "./roleplay-engine";

export interface RoleplayPlayViewProps {
  conversation: Conversation; role: Role; turn: number; results: (LineResult | null)[];
  speakingIdx: number | null; recState: RecState; elapsed: number; maxSeconds: number;
  audioBlobUrl: string | null; isFallback: boolean; asrError: string | null;
  answerMode: AnswerMode; setAnswerMode: (m: AnswerMode) => void;
  typedInput: string; setTypedInput: (v: string) => void;
  onExit: () => void; onReplayLine: (i: number) => void;
  onHandleMic: () => void; onStopAndScore: () => void; onRetryLine: () => void;
  onSubmitTyped: () => void; onSkipLine: () => void; onAdvanceTurn: () => void;
}

export function RoleplayPlayView({
  conversation: c, role, turn, results, speakingIdx, recState, elapsed, maxSeconds,
  audioBlobUrl, isFallback, asrError, answerMode, setAnswerMode, typedInput, setTypedInput,
  onExit, onReplayLine, onHandleMic, onStopAndScore, onRetryLine, onSubmitTyped, onSkipLine, onAdvanceTurn,
}: RoleplayPlayViewProps) {
  const ls = c.lines;
  const cur = ls[turn];
  if (!cur) return null;
  const isListen = role === "listen";
  const isUserTurn = isRoleUserLine(role, turn);
  const currentResult = results[turn] ?? null;
  const currentMeta = currentResult ? scoreLabel(currentResult.score) : null;
  const isLast = turn === ls.length - 1;
  const pct = Math.round(((turn + 1) / ls.length) * 100);
  const roleLabel = isListen ? "فقط گوش بده" : `نقش تو: ${speakerNamesByParity(ls, role === "A" ? 0 : 1)}`;

  return (
    <div className="mx-auto max-w-xl space-y-4 rise-in xl:max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums text-muted-foreground">
          <span className="font-bold text-foreground">خط {faNum(turn + 1)} از {faNum(ls.length)}</span>
          <span aria-hidden="true">·</span>
          <span className={cn("font-bold", isListen ? "text-teal-700 dark:text-teal-400" : "text-amber-700 dark:text-amber-400")}>
            {roleLabel}
          </span>
        </div>
        <Button variant="ghost" size="sm" className="min-h-11 gap-1.5 text-xs text-muted-foreground" onClick={onExit}>
          <LogOut size={14} aria-hidden /> اتمام و خروج
        </Button>
      </div>

      <Progress value={pct} aria-label={`پیشرفت مکالمه — خط ${faNum(turn + 1)} از ${faNum(ls.length)}`} className="h-1.5" />

      {c.intro && (
        <div className="rounded-xl border bg-muted/40 p-3">
          <p dir="ltr" className="font-en text-left text-xs leading-5 text-muted-foreground">{c.intro.en}</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground/80">{c.intro.fa}</p>
        </div>
      )}

      <div className="space-y-3" aria-label="مکالمه">
        {ls.slice(0, turn + 1).map((line, i) => {
          const even = i % 2 === 0;
          const res = results[i] ?? null;
          const resMeta = res ? scoreLabel(res.score) : null;
          return (
            <div key={`${c.id}-${i}`} className={cn("flex gap-2.5", even ? "" : "flex-row-reverse")}>
              <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-black", even ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "bg-amber-500/15 text-amber-700 dark:text-amber-400")}>
                {initialsOf(line.speaker)}
              </span>
              <div className={cn("min-w-0 max-w-[85%] rounded-2xl border p-3", even ? "rounded-tr-sm border-emerald-500/25 bg-emerald-500/8" : "rounded-tl-sm border-amber-500/25 bg-amber-500/8")}>
                <div className="flex items-center gap-2">
                  <p dir="ltr" className="font-en text-[11px] font-black text-muted-foreground">{line.speaker}</p>
                  <button type="button" onClick={() => onReplayLine(i)} aria-label="دوباره پخش" title="دوباره پخش" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-all hover:scale-105 hover:bg-primary/20">
                    <Volume2 size={13} aria-hidden />
                  </button>
                  {speakingIdx === i && <span className="text-[11px] font-medium text-muted-foreground">در حال پخش…</span>}
                </div>
                <ClickableEnText text={line.en} className="font-en mt-1 block text-[13.5px] font-semibold leading-6" />
                <p className="mt-1 text-xs leading-6 text-muted-foreground">{line.fa}</p>
                {res && resMeta && i < turn && (
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 border-t pt-2 text-[11px] tabular-nums">
                    <span className={cn("font-black", TONE_STYLES[resMeta.tone].text)}>{faNum(res.score)} از {faNum(100)}</span>
                    <span aria-hidden="true" className="text-muted-foreground">·</span>
                    <span className="font-bold text-foreground">{resMeta.label}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isUserTurn && !currentResult && (
        <Card className="border-primary/30">
          <CardContent className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-black text-primary"><Mic size={14} aria-hidden /> حالا نوبت توئه</p>
              <SpeakButton text={cur.en} label="شنیدن جملهٔ نقش خودت" />
            </div>
            <p dir="ltr" className="font-en text-left text-[15px] font-black leading-7">{cur.en}</p>
            <p className="text-xs leading-6 text-muted-foreground">{cur.fa}</p>

            {asrError && (
              <div className="space-y-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
                <p className="text-xs font-bold leading-5 text-amber-700 dark:text-amber-400">{asrError}</p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" className="min-h-11 gap-1.5" onClick={onHandleMic}><Mic size={14} aria-hidden /> تلاش دوباره</Button>
                  <Button size="sm" variant="outline" className="min-h-11 gap-1.5" onClick={() => setAnswerMode("type")}><Keyboard size={14} aria-hidden /> تایپ می‌کنم</Button>
                </div>
              </div>
            )}

            {answerMode === "speak" && !asrError && (
              <>
                {recState === "idle" && (
                  <Button className="min-h-14 w-full gap-2 bg-emerald-600 text-base text-white hover:bg-emerald-700" onClick={onHandleMic}>
                    <Mic size={20} aria-hidden /> شروع ضبط جمله
                  </Button>
                )}
                {recState === "recording" && (
                  <Button variant="secondary" className="min-h-14 w-full animate-pulse gap-2 text-sm tabular-nums sm:text-base" onClick={onStopAndScore}>
                    <Square size={18} aria-hidden /> در حال شنیدن… {faNum(Math.min(elapsed, maxSeconds))} از {faNum(maxSeconds)} ثانیه · توقف
                  </Button>
                )}
                {recState === "processing" && (
                  <Button variant="secondary" className="min-h-14 w-full gap-2 text-base" disabled>
                    <Loader2 size={18} className="animate-spin" aria-hidden /> دارم صدایت را بررسی می‌کنم…
                  </Button>
                )}
              </>
            )}

            {answerMode === "type" && (
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); onSubmitTyped(); }}>
                <Input dir="ltr" value={typedInput} onChange={(e) => setTypedInput(e.target.value)} placeholder="جمله را انگلیسی تایپ کن…" aria-label="پاسخ انگلیسی" className="min-h-11 flex-1 bg-card text-left font-en" />
                <Button type="submit" className="min-h-11 gap-1.5" disabled={!typedInput.trim()}><Check size={15} aria-hidden /> ثبت</Button>
              </form>
            )}

            <button type="button" onClick={() => setAnswerMode(answerMode === "speak" ? "type" : "speak")} className="text-[11px] text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline">
              {answerMode === "speak" ? "به‌جای گفتن، تایپ کن" : "به‌جای تایپ، با میکروفن بگو"}
            </button>
          </CardContent>
        </Card>
      )}

      {isUserTurn && currentResult && currentMeta && (
        <PronunciationFeedbackPanel
          score={currentResult.score}
          tone={currentMeta.tone}
          label={currentMeta.label}
          said={currentResult.heard}
          targetText={cur.en}
          audioBlobUrl={audioBlobUrl}
          isFallback={currentResult.isFallback ?? isFallback}
          fallbackMessage={currentResult.fallbackMessage}
          onRetry={onRetryLine}
          retryLabel="دوباره بگو"
          onNext={onAdvanceTurn}
          nextLabel={isLast ? "پایان مکالمه" : "خط بعدی"}
        />
      )}

      {!currentResult && (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" className="min-h-11 gap-1.5" onClick={onSkipLine}>
            <SkipForward size={15} aria-hidden /> رد شدن
          </Button>
        </div>
      )}
    </div>
  );
}
