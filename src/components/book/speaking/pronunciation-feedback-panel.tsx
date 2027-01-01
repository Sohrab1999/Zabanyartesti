"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Headphones, Info, RotateCcw, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { speak, stopSpeaking } from "@/lib/speak";
import { faNum } from "@/components/book/games/shared";
import { ScoreRing, TONE_STYLES, type Tone } from "./use-speech-recognizer";
import { diffPronunciationTokens, type PronunciationTokenDiff } from "./speaking-prefs";

export interface PronunciationFeedbackPanelProps {
  score: number;
  tone: Tone;
  label: string;
  said: string;
  targetText: string;
  tokenDiffs?: PronunciationTokenDiff[];
  audioBlobUrl?: string | null;
  isFallback?: boolean;
  fallbackMessage?: string | null;
  compact?: boolean;
  onRetry?: () => void;
  retryLabel?: string;
  onNext?: () => void;
  nextLabel?: string;
  className?: string;
}

const DIFF_CLS: Record<PronunciationTokenDiff["status"], string> = {
  exact: "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  close: "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300",
  missing: "border-rose-500/40 bg-rose-500/15 text-rose-700 line-through dark:text-rose-300",
};

/** پنل اتمیک و یکپارچهٔ بازخورد تلفظ (قابل استفاده در SayIt، Roleplay و Shadowing). */
export function PronunciationFeedbackPanel({
  score, tone, label, said, targetText, tokenDiffs, audioBlobUrl, isFallback, fallbackMessage,
  compact = false, onRetry, retryLabel = "دوباره بگو", onNext, nextLabel = "بعدی", className,
}: PronunciationFeedbackPanelProps) {
  const [playingSelf, setPlayingSelf] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const diffs = useMemo(
    () => tokenDiffs ?? (targetText ? diffPronunciationTokens(targetText, said) : []),
    [tokenDiffs, targetText, said],
  );

  useEffect(() => () => {
    audioRef.current?.pause();
    audioRef.current = null;
  }, [audioBlobUrl]);

  function toggleSelfPlayback() {
    if (!audioBlobUrl) return;
    if (playingSelf && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setPlayingSelf(false);
      return;
    }
    stopSpeaking();
    audioRef.current?.pause();
    const audio = new Audio(audioBlobUrl);
    audioRef.current = audio;
    setPlayingSelf(true);
    audio.onended = () => setPlayingSelf(false);
    audio.onerror = () => setPlayingSelf(false);
    void audio.play().catch(() => setPlayingSelf(false));
  }

  function playModel() {
    if (audioRef.current) { audioRef.current.pause(); setPlayingSelf(false); }
    void speak(targetText);
  }

  return (
    <div role="status" className={cn("space-y-3 rounded-2xl border bg-background/70", compact ? "p-3" : "p-4", className)}>
      {compact ? (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className={cn("font-black tabular-nums", TONE_STYLES[tone].text)}>
            {faNum(score)} از {faNum(100)}
          </span>
          <span aria-hidden="true" className="text-muted-foreground">·</span>
          <span className="font-bold text-foreground">{label}</span>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1.5">
          <ScoreRing score={score} tone={tone} />
          <p className={cn("text-sm font-black", TONE_STYLES[tone].text)}>{label}</p>
        </div>
      )}

      <p className={cn("text-xs text-muted-foreground", !compact && "text-center")}>
        شنیدم:{" "}
        <span dir="ltr" className="font-en inline-block font-bold text-foreground">“{said}”</span>
      </p>

      {diffs.length > 0 && (
        <div dir="ltr" className={cn("flex flex-wrap gap-1.5", !compact && "justify-center pt-0.5")} aria-label="تحلیل کلمه‌به‌کلمه تلفظ">
          {diffs.map((item, idx) => (
            <span key={`${item.token}-${idx}`} className={cn("font-en rounded-lg border px-2 py-0.5 text-xs font-bold", DIFF_CLS[item.status])}>
              {item.token}
            </span>
          ))}
        </div>
      )}

      {(audioBlobUrl || targetText) && (
        <div className={cn("flex flex-wrap items-center gap-2", !compact && "justify-center")}>
          {audioBlobUrl && (
            <Button
              type="button" variant={playingSelf ? "secondary" : "outline"} size="sm"
              className="min-h-10 gap-1.5 rounded-xl px-3.5 text-xs font-bold"
              onClick={toggleSelfPlayback} aria-pressed={playingSelf}
            >
              {playingSelf ? <Square size={13} aria-hidden /> : <Headphones size={14} aria-hidden />}
              {playingSelf ? "توقف صدای خودم" : "شنیدن صدای خودم"}
            </Button>
          )}
          <Button type="button" variant="ghost" size="sm" className="min-h-10 gap-1.5 rounded-xl px-3 text-xs font-bold text-muted-foreground hover:text-foreground" onClick={playModel}>
            <Volume2 size={14} aria-hidden /> شنیدن الگو
          </Button>
        </div>
      )}

      {isFallback && (
        <p className="flex items-center justify-center gap-1.5 text-[11px] leading-5 text-amber-700 dark:text-amber-300">
          <Info size={13} className="shrink-0" aria-hidden />
          <span>{fallbackMessage || "تشخیص گفتار از طریق موتور پشتیبان محلی انجام شد."}</span>
        </p>
      )}

      {(onRetry || onNext) && (
        <div className={cn("flex flex-wrap gap-2 pt-1", !compact && "justify-center")}>
          {onRetry && (
            <Button type="button" variant="outline" className="min-h-10 gap-1.5 rounded-xl px-4 text-xs font-bold" onClick={onRetry}>
              <RotateCcw size={14} aria-hidden /> {retryLabel}
            </Button>
          )}
          {onNext && (
            <Button type="button" className="min-h-10 gap-1.5 rounded-xl px-4 text-xs font-bold" onClick={onNext}>
              {nextLabel} <ArrowLeft size={14} aria-hidden />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
