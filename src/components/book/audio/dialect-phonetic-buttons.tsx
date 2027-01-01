"use client";

import { useState } from "react";
import { Loader2, Volume2 } from "lucide-react";
import { speak, stopSpeaking } from "@/lib/speak";
import { cn } from "@/lib/utils";
import type { VoiceAccent } from "@/lib/voice-helpers";
import { cleanSpeechText } from "@/lib/word-clean";
import { buildDialectPhoneticItems } from "./dialect-phonetic-helpers";

interface DialectPhoneticButtonsProps {
  word: string;
  phoneticUk?: string | null;
  phoneticUs?: string | null;
  compact?: boolean;
  className?: string;
}

/** دکمه‌های تعاملی مقایسهٔ تلفظ بریتیش (UK) و امریکن (US) در دیکشنری و بازرس واژه */
export function DialectPhoneticButtons({
  word, phoneticUk, phoneticUs, compact = false, className,
}: DialectPhoneticButtonsProps) {
  const [status, setStatus] = useState<{ accent: VoiceAccent; phase: "loading" | "playing" } | null>(null);
  const speechTarget = cleanSpeechText(word);
  const items = buildDialectPhoneticItems(phoneticUk, phoneticUs);
  if (!speechTarget || items.length === 0) return null;

  async function handlePlay(e: React.MouseEvent, accent: VoiceAccent) {
    e.stopPropagation();
    e.preventDefault();
    if (status?.accent === accent) {
      stopSpeaking();
      setStatus(null);
      return;
    }
    stopSpeaking();
    setStatus({ accent, phase: "loading" });
    try {
      await speak(speechTarget, {
        accent,
        onEnd: () => setStatus((cur) => (cur?.accent === accent ? null : cur)),
      });
      setStatus((cur) => (cur?.accent === accent && cur.phase === "loading" ? { accent, phase: "playing" } : cur));
    } catch {
      setStatus((cur) => (cur?.accent === accent ? null : cur));
    }
  }

  return (
    <div dir="ltr" role="group" aria-label="مقایسه تلفظ بریتیش و امریکن" className={cn("flex flex-wrap items-center gap-2", className)}>
      {items.map((item) => {
        const isActive = status?.accent === item.accent;
        const isLoading = isActive && status?.phase === "loading";
        const isPlaying = isActive && status?.phase === "playing";
        return (
          <button
            key={item.accent}
            type="button"
            onClick={(e) => void handlePlay(e, item.accent)}
            aria-label={`${item.ariaPrefix}: ${speechTarget.slice(0, 40)}`}
            aria-pressed={isActive}
            aria-busy={isLoading}
            title={isActive ? "توقف پخش" : item.title}
            className={cn(
              "inline-flex min-h-10 max-w-full items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors sm:min-h-9",
              compact && "px-2",
              isActive
                ? "border-primary bg-primary/12 text-primary shadow-xs"
                : "border-border/75 bg-muted/40 text-muted-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-foreground",
            )}
          >
            {isLoading ? (
              <Loader2 size={14} className="shrink-0 animate-spin text-primary" aria-hidden />
            ) : isPlaying ? (
              <span className="soundwave flex h-3.5 shrink-0 items-end gap-[2px]" aria-hidden><span /><span /><span /></span>
            ) : (
              <Volume2 size={14} className="shrink-0 text-primary" aria-hidden />
            )}
            <strong className="font-en shrink-0 font-bold text-foreground">{item.code}</strong>
            {item.ipa && <span className="font-en truncate text-xs text-muted-foreground">{item.ipa}</span>}
          </button>
        );
      })}
    </div>
  );
}
