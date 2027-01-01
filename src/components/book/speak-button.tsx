"use client";

import { useState } from "react";
import { Loader2, Volume2 } from "lucide-react";
import { speak, stopSpeaking } from "@/lib/speak";
import { cn } from "@/lib/utils";
import type { VoiceAccent } from "@/lib/voice-helpers";
import { useVoiceSpeed } from "@/lib/voice-store";
import { cleanSpeechText } from "@/lib/word-clean";
import { formatSpeakButtonMeta } from "./audio/dialect-phonetic-helpers";
import { formatSpeedLabelFa } from "./lookup/inline-study-helpers";

interface SpeakButtonProps {
  text: string;
  voice?: string;
  accent?: VoiceAccent;
  speed?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
  /** برچسب دکمهٔ پخش آهسته (پیش‌فرض: «۰.۷×») */
  slowLabel?: string;
  /** نمایش دکمهٔ «آهسته» برای تمرین تلفظ (سرعت ۰٫۷) */
  showSlow?: boolean;
}

type PlayMode = "normal" | "slow";

export function SpeakButton({
  text, voice, accent, speed, className, size = "sm", label, slowLabel, showSlow = false,
}: SpeakButtonProps) {
  const [status, setStatus] = useState<{ mode: PlayMode; phase: "loading" | "playing" } | null>(null);
  const { speed: preferredSpeed } = useVoiceSpeed();
  const effectiveSpeed = speed ?? preferredSpeed;
  const speechTarget = cleanSpeechText(text);
  const mainActive = status?.mode === "normal";
  const slowActive = status?.mode === "slow";
  const meta = formatSpeakButtonMeta(speechTarget, formatSpeedLabelFa(effectiveSpeed), {
    label, accent, slowLabel, playing: mainActive, slowPlaying: slowActive,
  });

  const iconSize = size === "lg" ? 20 : size === "md" ? 17 : 16;
  const btnSize = size === "sm" ? "h-10 w-10 sm:h-9 sm:w-9" : "h-10 w-10";
  const slowSize = size === "sm" ? "h-10 min-w-10 px-2 sm:h-9 sm:min-w-9" : "h-10 min-w-10 px-2.5";

  async function togglePlay(e: React.MouseEvent, mode: PlayMode) {
    e.stopPropagation();
    e.preventDefault();
    if (status?.mode === mode) {
      stopSpeaking();
      setStatus(null);
      return;
    }
    stopSpeaking();
    setStatus({ mode, phase: "loading" });
    try {
      await speak(speechTarget, {
        voice,
        accent,
        speed: mode === "slow" ? 0.7 : effectiveSpeed,
        onEnd: () => setStatus((cur) => (cur?.mode === mode ? null : cur)),
      });
      setStatus((cur) => (cur?.mode === mode && cur.phase === "loading" ? { mode, phase: "playing" } : cur));
    } catch {
      setStatus((cur) => (cur?.mode === mode ? null : cur));
    }
  }

  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5", className)}>
      <button
        type="button"
        aria-label={meta.mainAriaLabel}
        aria-pressed={mainActive}
        aria-busy={mainActive && status?.phase === "loading"}
        title={meta.mainTitle}
        onClick={(e) => void togglePlay(e, "normal")}
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-lg transition-colors",
          btnSize,
          mainActive && status?.phase === "playing"
            ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
            : "bg-primary/10 text-primary hover:bg-primary/20",
        )}
      >
        {mainActive && status?.phase === "loading" ? (
          <Loader2 size={iconSize} className="animate-spin" aria-hidden />
        ) : mainActive && status?.phase === "playing" ? (
          <span className="soundwave flex h-3.5 items-end gap-[2px]" aria-hidden><span /><span /><span /></span>
        ) : (
          <Volume2 size={iconSize} aria-hidden />
        )}
      </button>

      {showSlow && (
        <button
          type="button"
          aria-label={meta.slowAriaLabel}
          aria-pressed={slowActive}
          aria-busy={slowActive && status?.phase === "loading"}
          title={meta.slowTitle}
          onClick={(e) => void togglePlay(e, "slow")}
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-lg border transition-colors",
            slowSize,
            slowActive
              ? "border-primary bg-primary/15 text-primary shadow-xs"
              : "border-border/70 bg-muted/70 text-foreground/80 hover:border-primary/40 hover:bg-primary/10 hover:text-primary",
          )}
        >
          {slowActive && status?.phase === "loading" ? (
            <Loader2 size={14} className="animate-spin" aria-hidden />
          ) : slowActive && status?.phase === "playing" ? (
            <span className="soundwave flex h-3.5 items-end gap-[2px]" aria-hidden><span /><span /><span /></span>
          ) : (
            <span dir="ltr" className="text-xs font-bold leading-none tabular-nums">{meta.slowText}</span>
          )}
        </button>
      )}
    </span>
  );
}
