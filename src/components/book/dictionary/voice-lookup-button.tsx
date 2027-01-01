"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { isBrowserSpeechSupported, listenWithBrowserSpeech } from "@/lib/browser-speech-asr";
import {
  formatVoiceLookupErrorFa,
  VOICE_LANG_META,
  type VoiceLookupLang,
} from "@/lib/dictionary/voice-lookup";
import { cn } from "@/lib/utils";

export interface VoiceNoticeState {
  tone: "listening" | "info" | "warning";
  text: string;
}

interface VoiceLookupButtonProps {
  disabled?: boolean;
  onNotice: (notice: VoiceNoticeState | null) => void;
  onTranscript: (transcript: string, lang: VoiceLookupLang) => Promise<void> | void;
}

/** دکمهٔ جست‌وجوی صوتی (انگلیسی / فارسی) متصل به Web Speech API با مدیریت تمیز نبود پشتیبانی */
export function VoiceLookupButton({ disabled, onNotice, onTranscript }: VoiceLookupButtonProps) {
  const [lang, setLang] = useState<VoiceLookupLang>("en-US");
  const [status, setStatus] = useState<"idle" | "listening" | "resolving">("idle");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => { abortRef.current?.abort(); }, []);

  const toggleLang = () => {
    if (status !== "idle") return;
    const next: VoiceLookupLang = lang === "en-US" ? "fa-IR" : "en-US";
    setLang(next);
    onNotice(null);
  };

  const handleToggleVoice = async () => {
    if (status === "listening") {
      abortRef.current?.abort();
      abortRef.current = null;
      setStatus("idle");
      onNotice(null);
      return;
    }
    if (status === "resolving" || disabled) return;

    if (!isBrowserSpeechSupported()) {
      onNotice({ tone: "warning", text: formatVoiceLookupErrorFa("unsupported") });
      return;
    }

    const ctrl = new AbortController();
    abortRef.current = ctrl;
    let speechErrorCode: string | null = null;
    setStatus("listening");
    onNotice({ tone: "listening", text: VOICE_LANG_META[lang].listeningHintFa });

    try {
      const spoken = await listenWithBrowserSpeech(6500, ctrl.signal, lang, (code) => {
        speechErrorCode = code;
      });
      const wasAborted = ctrl.signal.aborted;
      if (abortRef.current === ctrl) abortRef.current = null;

      if (wasAborted) {
        setStatus("idle");
        onNotice(null);
        return;
      }

      if (!spoken) {
        setStatus("idle");
        onNotice({
          tone: "warning",
          text: formatVoiceLookupErrorFa(speechErrorCode ?? "no-speech"),
        });
        return;
      }

      setStatus("resolving");
      await onTranscript(spoken, lang);
      setStatus("idle");
    } catch (err) {
      if (abortRef.current === ctrl) abortRef.current = null;
      setStatus("idle");
      onNotice({ tone: "warning", text: formatVoiceLookupErrorFa(err) });
    }
  };

  const meta = VOICE_LANG_META[lang];
  const isListening = status === "listening";
  const isResolving = status === "resolving";

  return (
    <div
      className={cn(
        "inline-flex h-10 shrink-0 items-center overflow-hidden rounded-xl border bg-card shadow-xs transition-colors sm:h-11",
        isListening ? "border-rose-500/60 bg-rose-500/8" : "border-primary/30",
      )}
    >
      <button
        type="button"
        onClick={() => void handleToggleVoice()}
        disabled={disabled || isResolving}
        aria-pressed={isListening}
        aria-label={isListening ? "توقف جست‌وجوی صوتی" : `جست‌وجوی صوتی (${meta.labelFa})`}
        title={isListening ? "توقف گوش دادن" : `جست‌وجوی صوتی — ${meta.labelFa}`}
        className={cn(
          "inline-flex h-full items-center justify-center gap-1 px-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50 sm:px-2.5",
          isListening
            ? "bg-rose-600 text-white hover:bg-rose-700"
            : "text-foreground hover:bg-primary/10 hover:text-primary",
        )}
      >
        {isResolving ? (
          <Loader2 size={15} className="animate-spin" aria-hidden />
        ) : isListening ? (
          <Square size={13} aria-hidden />
        ) : (
          <Mic size={15} aria-hidden />
        )}
        <span className="hidden sm:inline">{isListening ? "توقف" : "صوتی"}</span>
      </button>
      <button
        type="button"
        onClick={toggleLang}
        disabled={status !== "idle" || disabled}
        aria-label={`زبان جست‌وجوی صوتی: ${meta.labelFa} (برای تغییر بزنید)`}
        title="تغییر زبان گفتار بین انگلیسی و فارسی"
        dir="ltr"
        className="font-en inline-flex h-full items-center border-r border-border/70 px-1.5 text-[11px] font-extrabold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50 sm:px-2"
      >
        {meta.shortLabel}
      </button>
    </div>
  );
}
