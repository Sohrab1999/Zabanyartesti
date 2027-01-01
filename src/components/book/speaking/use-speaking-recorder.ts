"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  isRecordingSupported,
  revokeAudioBlobUrl,
  startRecording,
  type AsrResult,
  type Recorder,
} from "@/lib/asr-client";
import {
  AUTO_STOP_BUFFER_MS,
  computeDynamicRecordMs,
  MIN_RECORD_MS,
} from "@/lib/speaking-audio-utils";
import { stopSpeaking } from "@/lib/speak";
import type { MicPhase } from "./use-speech-recognizer";

export interface UseSpeakingRecorderOptions {
  bookId: string | null;
  onResult?: (res: AsrResult) => void;
  onUnsupported?: () => void;
}

export interface SpeakingRecorderHandle {
  phase: MicPhase;
  elapsed: number;
  maxSeconds: number;
  audioBlobUrl: string | null;
  isFallback: boolean;
  micError: string | null;
  asrError: string | null;
  start: (targetText: string) => Promise<void>;
  stop: () => Promise<AsrResult | null>;
  toggle: (targetText: string) => Promise<void>;
  cancel: () => void;
  clearAudio: () => void;
  clearErrors: () => void;
}

/**
 * هوک یکپارچهٔ مدیریت چرخهٔ حیات ضبط صدا برای هر ۳ تب استودیو گفتار:
 * سقف پویا بر اساس طول متن، پاک‌سازی ایمن ObjectURL بدون نشت حافظه، و لغو روی unmount/تغییر کتاب.
 */
export function useSpeakingRecorder({
  bookId,
  onResult,
  onUnsupported,
}: UseSpeakingRecorderOptions): SpeakingRecorderHandle {
  const [phase, setPhase] = useState<MicPhase>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [maxSeconds, setMaxSeconds] = useState(Math.round(MIN_RECORD_MS / 1000));
  const [audioBlobUrl, setAudioBlobUrl] = useState<string | null>(null);
  const [isFallback, setIsFallback] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [asrError, setAsrError] = useState<string | null>(null);

  const recorderRef = useRef<Recorder | null>(null);
  const tickRef = useRef<number | null>(null);
  const autoStopRef = useRef<number | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const phaseRef = useRef<MicPhase>("idle");
  const aliveRef = useRef(true);
  const bookIdRef = useRef(bookId);
  const seqRef = useRef(0);
  const onResultRef = useRef(onResult);
  const onUnsupportedRef = useRef(onUnsupported);

  useEffect(() => {
    onResultRef.current = onResult;
    onUnsupportedRef.current = onUnsupported;
  });

  const clearTimers = useCallback(() => {
    if (tickRef.current !== null) { window.clearInterval(tickRef.current); tickRef.current = null; }
    if (autoStopRef.current !== null) { window.clearTimeout(autoStopRef.current); autoStopRef.current = null; }
  }, []);

  const replaceAudioUrl = useCallback((nextUrl: string | null) => {
    if (audioUrlRef.current && audioUrlRef.current !== nextUrl) revokeAudioBlobUrl(audioUrlRef.current);
    audioUrlRef.current = nextUrl;
    if (aliveRef.current) setAudioBlobUrl(nextUrl);
  }, []);

  const cancel = useCallback(() => {
    seqRef.current += 1;
    clearTimers();
    recorderRef.current?.cancel();
    recorderRef.current = null;
    phaseRef.current = "idle";
    if (aliveRef.current) { setPhase("idle"); setElapsed(0); }
  }, [clearTimers]);

  const clearAudio = useCallback(() => {
    replaceAudioUrl(null);
    if (aliveRef.current) setIsFallback(false);
  }, [replaceAudioUrl]);

  const clearErrors = useCallback(() => {
    if (aliveRef.current) { setMicError(null); setAsrError(null); }
  }, []);

  useEffect(() => {
    aliveRef.current = true;
    bookIdRef.current = bookId;
    return () => {
      aliveRef.current = false;
      seqRef.current += 1;
      clearTimers();
      recorderRef.current?.cancel();
      recorderRef.current = null;
      revokeAudioBlobUrl(audioUrlRef.current);
      audioUrlRef.current = null;
    };
  }, [bookId, clearTimers]);

  const stop = useCallback(async (): Promise<AsrResult | null> => {
    const rec = recorderRef.current;
    if (!rec) return null;
    recorderRef.current = null;
    clearTimers();
    const activeBook = bookIdRef.current;
    const reqSeq = seqRef.current;
    phaseRef.current = "processing";
    setPhase("processing");

    let res: AsrResult;
    try { res = await rec.stop(); } catch { res = { ok: false, error: "ضبط صدا ناتمام ماند — دوباره تلاش کن." }; }

    if (!aliveRef.current || bookIdRef.current !== activeBook || seqRef.current !== reqSeq) {
      revokeAudioBlobUrl(res.audioBlobUrl);
      return null;
    }

    phaseRef.current = "idle";
    setPhase("idle");
    setElapsed(0);
    replaceAudioUrl(res.audioBlobUrl ?? null);
    setIsFallback(Boolean(res.isFallback));
    setAsrError(!res.ok || !res.text?.trim() ? (res.error?.trim() || "تشخیص گفتار ناموفق بود — دوباره تلاش کن.") : null);
    onResultRef.current?.(res);
    return res;
  }, [clearTimers, replaceAudioUrl]);

  const start = useCallback(async (targetText: string): Promise<void> => {
    if (phaseRef.current === "processing") return;
    if (!isRecordingSupported()) { onUnsupportedRef.current?.(); return; }
    const activeBook = bookIdRef.current;
    const dynamicMs = computeDynamicRecordMs(targetText);
    const reqSeq = seqRef.current + 1;
    cancel();
    seqRef.current = reqSeq;
    stopSpeaking();
    replaceAudioUrl(null);
    setMicError(null);
    setAsrError(null);
    setIsFallback(false);
    setElapsed(0);
    setMaxSeconds(Math.round(dynamicMs / 1000));
    phaseRef.current = "recording";
    setPhase("recording");

    try {
      const rec = await startRecording(dynamicMs, { expectedText: targetText });
      if (!aliveRef.current || bookIdRef.current !== activeBook || seqRef.current !== reqSeq) {
        rec.cancel();
        return;
      }
      recorderRef.current = rec;
      tickRef.current = window.setInterval(() => setElapsed((s) => s + 1), 1000);
      autoStopRef.current = window.setTimeout(() => { void stop(); }, dynamicMs + AUTO_STOP_BUFFER_MS);
    } catch {
      phaseRef.current = "idle";
      setPhase("idle");
      setMicError("دسترسی میکروفن داده نشد — از تنظیمات مرورگر اجازهٔ میکروفن بده و دوباره تلاش کن.");
    }
  }, [cancel, replaceAudioUrl, stop]);

  const toggle = useCallback(async (targetText: string): Promise<void> => {
    if (phaseRef.current === "processing") return;
    if (phaseRef.current === "recording") await stop();
    else await start(targetText);
  }, [start, stop]);

  return {
    phase, elapsed, maxSeconds, audioBlobUrl, isFallback, micError, asrError,
    start, stop, toggle, cancel, clearAudio, clearErrors,
  };
}
