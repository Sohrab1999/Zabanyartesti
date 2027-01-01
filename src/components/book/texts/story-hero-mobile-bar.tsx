"use client";

import { Maximize2, Minimize2, Pause, Play, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { ReaderThemeTokens } from "./story-media";
import type { SentenceAudioController } from "./use-sentence-audio";
import { toggleReaderFullscreen, useReaderFullscreen } from "./reader-fullscreen-store";

interface StoryHeroMobileBarProps {
  audio: SentenceAudioController;
  tokens: ReaderThemeTokens;
}

export function StoryHeroMobileBar({ audio, tokens }: StoryHeroMobileBarProps) {
  const isFullscreen = useReaderFullscreen();
  const currentNum = (audio.activeIndex ?? 0) + 1;

  return (
    <div className={cn("flex items-center gap-2 border-t pt-3 lg:hidden", tokens.divider)}>
      {audio.status === "idle" && (
        <button
          type="button"
          onClick={() => audio.playFrom(0)}
          className={cn(
            "inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-black transition-colors active:scale-[0.99]",
            tokens.divider,
            tokens.proseText,
          )}
        >
          <Play size={14} aria-hidden /> روخوانی پیوسته
        </button>
      )}

      {audio.status === "playing" && (
        <button
          type="button"
          onClick={audio.pause}
          className={cn(
            "inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-black tabular-nums transition-colors active:scale-[0.99]",
            tokens.activeControl,
          )}
        >
          <Pause size={14} aria-hidden /> مکث ({faNum(currentNum)}/{faNum(audio.totalSentences)})
        </button>
      )}

      {audio.status === "paused" && (
        <button
          type="button"
          onClick={audio.resume}
          className={cn(
            "inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-black tabular-nums transition-colors active:scale-[0.99]",
            tokens.activeControl,
          )}
        >
          <Play size={14} aria-hidden /> ادامه ({faNum(currentNum)}/{faNum(audio.totalSentences)})
        </button>
      )}

      {audio.isActive && (
        <button
          type="button"
          onClick={audio.stop}
          aria-label="توقف پخش"
          className={cn(
            "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors hover:text-destructive",
            tokens.divider,
            tokens.mutedText,
          )}
        >
          <Square size={13} aria-hidden />
        </button>
      )}

      <button
        type="button"
        onClick={toggleReaderFullscreen}
        aria-pressed={isFullscreen}
        className={cn(
          "inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-bold transition-colors active:scale-[0.99]",
          tokens.divider,
          isFullscreen ? tokens.activeControl : tokens.accentText,
        )}
      >
        {isFullscreen ? <Minimize2 size={14} aria-hidden /> : <Maximize2 size={14} aria-hidden />}
        <span>{isFullscreen ? "خروج" : "تمام‌صفحه"}</span>
      </button>
    </div>
  );
}
