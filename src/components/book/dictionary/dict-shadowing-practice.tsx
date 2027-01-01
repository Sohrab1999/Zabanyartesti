"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, Mic, RotateCw, Square, Volume2, X } from "lucide-react";
import {
  isBrowserSpeechSupported, isRecordingSupported, listenWithBrowserSpeech,
  revokeAudioBlobUrl, startRecording, type Recorder,
} from "@/lib/asr-client";
import {
  evaluateShadowingSpeech, formatMicErrorFa, getSilentLetterTip, type ShadowEvaluation,
} from "@/lib/dictionary/shadowing-matcher";
import { cn, faNum } from "@/lib/utils";
import { SpeakButton } from "../speak-button";

interface DictShadowingPracticeProps {
  headword: string;
  phonetic?: string;
  examples: readonly string[];
  onClose: () => void;
}

/** پنل تمرین تلفظ واژه و سایه‌گویی جملهٔ مثال با مقایسهٔ کلمه‌به‌کلمه و نکات حروف ناخوانا */
export function DictShadowingPractice({ headword, phonetic, examples, onClose }: DictShadowingPracticeProps) {
  const [mode, setMode] = useState<"word" | "sentence">("word");
  const [exampleIdx, setExampleIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "listening" | "processing">("idle");
  const [spokenText, setSpokenText] = useState("");
  const [evaluation, setEvaluation] = useState<ShadowEvaluation | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | undefined>(undefined);
  const abortRef = useRef<AbortController | null>(null);
  const recorderRef = useRef<Recorder | null>(null);

  const usableExamples = examples.filter((e) => e.trim().length >= 8).slice(0, 3);
  const activeMode = mode === "sentence" && usableExamples.length > 0 ? "sentence" : "word";
  const targetText = activeMode === "sentence" ? usableExamples[exampleIdx % usableExamples.length]! : headword;
  const silentTip = getSilentLetterTip(targetText);

  useEffect(() => () => { abortRef.current?.abort(); recorderRef.current?.cancel(); revokeAudioBlobUrl(recordedUrl); }, [recordedUrl]);

  const resetAttempt = () => { setSpokenText(""); setEvaluation(null); setErrorMsg(null); revokeAudioBlobUrl(recordedUrl); setRecordedUrl(undefined); };

  const handleStop = async () => {
    if (recorderRef.current) {
      setStatus("processing");
      const rec = recorderRef.current;
      recorderRef.current = null;
      const res = await rec.stop();
      setStatus("idle");
      if (res.audioBlobUrl) setRecordedUrl(res.audioBlobUrl);
      if (res.ok && res.text) {
        setSpokenText(res.text);
        setEvaluation(evaluateShadowingSpeech(targetText, res.text));
      } else setErrorMsg(res.error ?? "صدایی تشخیص داده نشد — دوباره تلاش کنید.");
      return;
    }
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus("idle");
  };

  const handleTogglePractice = async () => {
    if (status !== "idle") { await handleStop(); return; }
    resetAttempt();
    const canWebSpeech = isBrowserSpeechSupported();
    const canRecord = isRecordingSupported();
    if (!canWebSpeech && !canRecord) {
      setErrorMsg("مرورگر فعلی از میکروفون یا تشخیص گفتار پشتیبانی نمی‌کند؛ می‌توانید از دکمهٔ تلفظ آهسته استفاده کنید.");
      return;
    }
    if (canWebSpeech) {
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setStatus("listening");
      try {
        const transcript = await listenWithBrowserSpeech(7500, ctrl.signal, "en-US");
        if (abortRef.current === ctrl) abortRef.current = null;
        setStatus("idle");
        if (!transcript) { setErrorMsg("صدایی شنیده نشد؛ نزدیک میکروفون واضح صحبت کنید و دوباره بزنید."); return; }
        setSpokenText(transcript);
        setEvaluation(evaluateShadowingSpeech(targetText, transcript));
      } catch (err) { setStatus("idle"); setErrorMsg(formatMicErrorFa(err)); }
      return;
    }
    try {
      setStatus("listening");
      recorderRef.current = await startRecording(7000, { expectedText: targetText });
    } catch (err) { setStatus("idle"); setErrorMsg(formatMicErrorFa(err)); }
  };

  return (
    <section aria-label="تمرین تلفظ و سایه‌گویی" className="space-y-2.5 rounded-xl border border-primary/30 bg-primary/5 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button" onClick={() => { setMode("word"); resetAttempt(); }}
            className={cn("min-h-7 rounded-md border px-2 text-[11px] font-bold transition-colors", activeMode === "word" ? "border-primary bg-primary text-primary-foreground" : "border-border/75 bg-card text-muted-foreground hover:text-primary")}
          >
            تلفظ واژه
          </button>
          {usableExamples.length > 0 && (
            <button
              type="button" onClick={() => { setMode("sentence"); resetAttempt(); }}
              className={cn("min-h-7 rounded-md border px-2 text-[11px] font-bold transition-colors", activeMode === "sentence" ? "border-primary bg-primary text-primary-foreground" : "border-border/75 bg-card text-muted-foreground hover:text-primary")}
            >
              سایه‌گویی جمله
            </button>
          )}
          {activeMode === "sentence" && usableExamples.length > 1 && (
            <button
              type="button" onClick={() => { setExampleIdx((i) => (i + 1) % usableExamples.length); resetAttempt(); }}
              className="inline-flex min-h-7 items-center gap-1 rounded-md border border-border/70 bg-card px-2 text-[11px] font-semibold text-muted-foreground hover:text-primary"
            >
              <RotateCw size={11} aria-hidden /><span>جملهٔ بعدی</span>
            </button>
          )}
        </div>
        <button type="button" onClick={onClose} aria-label="بستن تمرین تلفظ" className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-card text-muted-foreground hover:text-foreground">
          <X size={13} aria-hidden />
        </button>
      </div>

      <div className="rounded-lg border border-border/70 bg-card p-2.5">
        <div dir="ltr" className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="font-en text-left text-sm font-black leading-6 text-foreground">{targetText}</p>
            {activeMode === "word" && phonetic && <p className="font-en text-left text-[11.5px] font-medium text-muted-foreground">{phonetic}</p>}
          </div>
          <SpeakButton text={targetText} showSlow />
        </div>
        {silentTip && (
          <p className="mt-1.5 border-t border-border/50 pt-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
            نکتهٔ تلفظ: {silentTip}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button" disabled={status === "processing"} onClick={() => void handleTogglePractice()}
          className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-bold transition-colors", status === "listening" ? "border-rose-500/50 bg-rose-600 text-white hover:bg-rose-700" : "border-primary bg-primary text-primary-foreground hover:opacity-90")}
        >
          {status === "processing" ? <Loader2 size={13} className="animate-spin" aria-hidden /> : status === "listening" ? <Square size={12} aria-hidden /> : <Mic size={13} aria-hidden />}
          <span>{status === "processing" ? "در حال بررسی…" : status === "listening" ? "در حال گوش دادن… (توقف)" : "بگو و بسنج"}</span>
        </button>
        {recordedUrl && (
          <button type="button" onClick={() => void new Audio(recordedUrl).play()} className="inline-flex min-h-9 items-center gap-1 rounded-md border border-border/75 bg-card px-2.5 text-[11px] font-bold text-foreground hover:border-primary/40 hover:text-primary">
            <Volume2 size={12} aria-hidden /><span>پخش صدای خودم</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <p role="alert" className="flex items-center gap-1.5 rounded-md border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 text-[11.5px] font-medium text-amber-800 dark:text-amber-200">
          <AlertCircle size={13} className="shrink-0" aria-hidden /><span>{errorMsg}</span>
        </p>
      )}

      {evaluation && (
        <div className="space-y-2 rounded-lg border border-border/75 bg-card p-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-black text-primary">تطابق تلفظ: {faNum(evaluation.score)}٪</span>
            <span className="text-[11px] font-medium text-muted-foreground">{evaluation.feedbackFa}</span>
          </div>
          <div dir="ltr" className="font-en flex flex-wrap gap-1.5">
            {evaluation.tokens.map((tok, idx) => (
              <span
                key={`${tok.target}-${idx}`}
                className={cn(
                  "rounded-md border px-2 py-0.5 text-xs font-bold",
                  tok.status === "exact" && "border-emerald-500/40 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200",
                  tok.status === "close" && "border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-200",
                  tok.status === "missed" && "border-rose-500/45 border-dashed bg-rose-500/10 text-rose-700 dark:text-rose-300",
                )}
              >
                {tok.target}
              </span>
            ))}
          </div>
          {spokenText && <p className="text-[11px] text-muted-foreground">شنیده‌شده: <span dir="ltr" className="font-en font-semibold text-foreground">{spokenText}</span></p>}
        </div>
      )}
    </section>
  );
}
