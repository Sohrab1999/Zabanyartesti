"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import {
  isRecordingSupported,
  revokeAudioBlobUrl,
  startRecording,
  type Recorder,
  type RecorderState,
} from "@/lib/asr-client";
import { isBrowserSpeechSupported, tryBrowserSpeechFallback } from "@/lib/browser-speech-asr";
import type { ReaderThemeTokens } from "./story-media";
import { compareSpokenToTarget, type ShadowingComparison } from "./sentence-match";

interface SentenceShadowingPanelProps {
  sentence: string;
  tokens: ReaderThemeTokens;
}

export function SentenceShadowingPanel({ sentence, tokens }: SentenceShadowingPanelProps) {
  const [recState, setRecState] = useState<RecorderState>("idle");
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const [comparison, setComparison] = useState<ShadowingComparison | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlayingSelf, setIsPlayingSelf] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<Recorder | null>(null);
  const browserAbortRef = useRef<AbortController | null>(null);
  const playbackRef = useRef<HTMLAudioElement | null>(null);

  const canRecord = isRecordingSupported();
  const canBrowserSpeech = isBrowserSpeechSupported();

  const stopPlayback = () => {
    if (playbackRef.current) {
      playbackRef.current.pause();
      playbackRef.current = null;
    }
    setIsPlayingSelf(false);
  };

  useEffect(() => {
    return () => {
      recorderRef.current?.cancel();
      browserAbortRef.current?.abort();
      if (playbackRef.current) {
        playbackRef.current.pause();
        playbackRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      revokeAudioBlobUrl(audioUrl);
    };
  }, [audioUrl]);

  const applyResult = (text: string, blobUrl?: string, fallbackMsg?: string) => {
    stopPlayback();
    setAudioUrl(blobUrl ?? null);
    setSpokenText(text);
    setComparison(compareSpokenToTarget(sentence, text));
    setNotice(fallbackMsg ?? null);
    setError(null);
  };

  const handlePlaySelf = () => {
    if (!audioUrl) return;
    if (isPlayingSelf) { stopPlayback(); return; }
    stopPlayback();
    const a = new Audio(audioUrl);
    playbackRef.current = a;
    a.onended = () => setIsPlayingSelf(false);
    a.onerror = () => { setIsPlayingSelf(false); setError("پخش فایل صوتی انجام نشد."); };
    setIsPlayingSelf(true);
    void a.play().catch(() => { setIsPlayingSelf(false); setError("پخش فایل صوتی انجام نشد."); });
  };

  const handleToggleRecord = async () => {
    if (recState === "recording") {
      if (recorderRef.current) {
        setRecState("processing");
        const res = await recorderRef.current.stop();
        recorderRef.current = null;
        if (res.ok && res.text && !res.isFallback) applyResult(res.text, res.audioBlobUrl);
        else if (canBrowserSpeech) {
          const local = await tryBrowserSpeechFallback(5000);
          if (local.ok && local.text) applyResult(local.text, res.audioBlobUrl, local.fallbackMessage);
          else if (res.ok && res.text) applyResult(res.text, res.audioBlobUrl, res.fallbackMessage);
          else setError(local.error ?? res.error ?? "صدایی تشخیص داده نشد.");
        } else if (res.ok && res.text) applyResult(res.text, res.audioBlobUrl, res.fallbackMessage);
        else setError(res.error ?? "تشخیص گفتار ناموفق بود.");
        setRecState("idle");
      } else {
        browserAbortRef.current?.abort();
        setRecState("idle");
      }
      return;
    }

    stopPlayback();
    setError(null);
    setNotice(null);
    if (canRecord) {
      setRecState("requesting");
      try {
        recorderRef.current = await startRecording(9000, { expectedText: sentence });
        setRecState("recording");
        return;
      } catch {
        setRecState("idle");
        if (!canBrowserSpeech) { setError("دسترسی به میکروفون داده نشد."); return; }
      }
    }

    if (canBrowserSpeech) {
      const ctrl = new AbortController();
      browserAbortRef.current = ctrl;
      setRecState("recording");
      const local = await tryBrowserSpeechFallback(7000, ctrl.signal);
      browserAbortRef.current = null;
      if (local.ok && local.text) applyResult(local.text, undefined, local.fallbackMessage);
      else if (!ctrl.signal.aborted) setError(local.error ?? "صدایی شنیده نشد.");
      setRecState("idle");
      return;
    }

    setError("مرورگر شما از ضبط صدا یا تشخیص گفتار پشتیبانی نمی‌کند.");
  };

  return (
    <div dir="rtl" className={cn("space-y-3 rounded-xl border p-3.5 text-right", tokens.divider, tokens.surface)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button" onClick={() => void handleToggleRecord()}
            disabled={recState === "processing" || recState === "requesting"}
            className={cn(
              "inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9",
              recState === "recording" ? "bg-rose-600 text-white hover:bg-rose-700" : "bg-primary text-primary-foreground hover:bg-primary/90",
            )}
          >
            {recState === "recording" ? <Square size={13} className="fill-current" aria-hidden /> : recState === "processing" || recState === "requesting" ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <Mic size={14} aria-hidden />}
            {recState === "recording" ? "پایان و بررسی" : recState === "processing" ? "در حال بررسی…" : "ضبط سایه‌خوانی"}
          </button>

          {audioUrl && (
            <button
              type="button" onClick={handlePlaySelf} aria-pressed={isPlayingSelf}
              className={cn("inline-flex min-h-10 items-center gap-1 rounded-lg border px-2.5 text-xs font-bold hover:bg-current/5 sm:min-h-9", tokens.divider, isPlayingSelf ? tokens.accentText : tokens.mutedText)}
            >
              {isPlayingSelf ? <Square size={11} className="fill-current" aria-hidden /> : <Volume2 size={13} aria-hidden />}
              {isPlayingSelf ? "توقف پخش" : "شنیدن صدای خودم"}
            </button>
          )}
        </div>

        {comparison && (
          <span className={cn("text-xs font-black tabular-nums", comparison.scorePct >= 75 ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300")}>
            تطابق: {faNum(comparison.scorePct)}٪ ({faNum(comparison.matchedCount)} از {faNum(comparison.totalCount)} واژه)
          </span>
        )}
      </div>

      {error && <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">{error}</p>}
      {notice && <p className={cn("text-xs", tokens.mutedText)}>{notice}</p>}

      {comparison && (
        <div className={cn("space-y-2 border-t pt-2.5", tokens.divider)}>
          <div dir="ltr" className="flex flex-wrap gap-1.5 font-serif text-[14.5px] leading-7">
            {comparison.words.map((w, idx) => (
              <span
                key={idx}
                className={cn(
                  "rounded-md px-1.5 py-0.5 font-semibold",
                  w.matched ? "bg-emerald-600/15 text-emerald-800 dark:text-emerald-200" : "bg-amber-500/15 text-amber-800 dark:text-amber-200",
                )}
              >
                {w.word}
              </span>
            ))}
          </div>
          {spokenText && (
            <p className={cn("text-xs", tokens.mutedText)}>
              متن شنیده‌شده: <span dir="ltr" className="font-en font-semibold">{spokenText}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
