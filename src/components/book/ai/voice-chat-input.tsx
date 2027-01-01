"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  isBrowserSpeechSupported,
  isRecordingSupported,
  revokeAudioBlobUrl,
  startRecording,
  tryBrowserSpeechFallback,
  type Recorder,
} from "@/lib/asr-client";

export interface VoiceChatInputProps {
  disabled?: boolean;
  onTranscript: (text: string) => void;
}

type VoiceStatus = "idle" | "recording" | "processing";

export function VoiceChatInput({ disabled = false, onTranscript }: VoiceChatInputProps) {
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const recorderRef = useRef<Recorder | null>(null);
  const fallbackAbortRef = useRef<AbortController | null>(null);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      recorderRef.current?.cancel();
      recorderRef.current = null;
      fallbackAbortRef.current?.abort();
      fallbackAbortRef.current = null;
    };
  }, []);

  async function runBrowserFallback() {
    if (!isBrowserSpeechSupported()) {
      toast.info("مرورگر شما از ورودی صوتی پشتیبانی نمی‌کند — می‌توانید پیامت را تایپ کنی.");
      return;
    }
    const ctrl = new AbortController();
    fallbackAbortRef.current = ctrl;
    setStatus("recording");
    const res = await tryBrowserSpeechFallback(7500, ctrl.signal);
    if (!aliveRef.current) return;
    fallbackAbortRef.current = null;
    setStatus("idle");
    if (res.ok && res.text?.trim()) {
      onTranscript(res.text.trim());
      toast.success("متن گفتار در کادر پیام قرار گرفت.");
    } else if (!ctrl.signal.aborted) {
      toast.error(res.error ?? "صدایی شنیده نشد — دوباره تلاش کن.");
    }
  }

  async function handleToggle() {
    if (disabled || status === "processing") return;

    if (status === "recording") {
      if (fallbackAbortRef.current) {
        fallbackAbortRef.current.abort();
        fallbackAbortRef.current = null;
        setStatus("idle");
        return;
      }
      const active = recorderRef.current;
      recorderRef.current = null;
      if (!active) {
        setStatus("idle");
        return;
      }
      setStatus("processing");
      const res = await active.stop();
      revokeAudioBlobUrl(res.audioBlobUrl);
      if (!aliveRef.current) return;
      setStatus("idle");
      if (res.ok && res.text?.trim()) {
        onTranscript(res.text.trim());
        toast.success("متن گفتار در کادر پیام قرار گرفت — می‌توانی ویرایش یا ارسال کنی.");
      } else {
        toast.error(res.error ?? "تبدیل صدا به متن انجام نشد — دوباره تلاش کن.");
      }
      return;
    }

    if (!isRecordingSupported()) {
      await runBrowserFallback();
      return;
    }

    try {
      const rec = await startRecording(8000);
      if (!aliveRef.current) {
        rec.cancel();
        return;
      }
      recorderRef.current = rec;
      setStatus("recording");
    } catch {
      if (!aliveRef.current) return;
      toast.error("دسترسی به میکروفون رد شد یا در دسترس نیست.");
    }
  }

  const label =
    status === "recording"
      ? "توقف ضبط صدا و تبدیل به متن"
      : status === "processing"
        ? "در حال تبدیل صدا به متن"
        : "ورودی صوتی انگلیسی";

  return (
    <Button
      type="button"
      size="icon"
      variant={status === "recording" ? "destructive" : "outline"}
      disabled={disabled || status === "processing"}
      onClick={() => void handleToggle()}
      aria-label={label}
      aria-pressed={status === "recording"}
      title={label}
      className={cn(
        "h-[46px] w-[46px] shrink-0 rounded-xl",
        status === "recording" && "ring-2 ring-destructive/40",
      )}
    >
      {status === "processing" ? (
        <Loader2 size={17} className="animate-spin" aria-hidden />
      ) : status === "recording" ? (
        <Square size={15} aria-hidden />
      ) : (
        <Mic size={17} aria-hidden />
      )}
      <span className="sr-only" role="status" aria-live="polite">
        {status === "recording"
          ? "در حال ضبط صدا…"
          : status === "processing"
            ? "در حال تبدیل صدا به متن…"
            : ""}
      </span>
    </Button>
  );
}
