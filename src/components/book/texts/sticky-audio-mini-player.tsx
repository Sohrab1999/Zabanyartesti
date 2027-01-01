"use client";
import { ChevronLeft, ChevronRight, MessageSquareText, Pause, Play, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { VoiceSpeedPopover } from "../vocab/voice-speed-popover";
import type { ReaderTheme, ReaderThemeTokens } from "./story-media";
import type { SentenceAudioController } from "./use-sentence-audio";
import { useVirtualKeyboard } from "./use-virtual-keyboard";
import { useReaderFullscreen } from "./reader-fullscreen-store";

interface StickyAudioMiniPlayerProps {
  audio: SentenceAudioController;
  theme: ReaderTheme;
  tokens: ReaderThemeTokens;
  onStudyActiveSentence?: () => void;
}

export function StickyAudioMiniPlayer({
  audio,
  theme,
  tokens,
  onStudyActiveSentence,
}: StickyAudioMiniPlayerProps) {
  const keyboardOpen = useVirtualKeyboard();
  const isFullscreen = useReaderFullscreen();

  if (!audio.isActive || audio.totalSentences === 0) return null;

  const currentIdx = audio.activeIndex ?? 0;
  const currentNum = currentIdx + 1;
  const hasPrev = currentIdx > 0;
  const hasNext = currentIdx + 1 < audio.totalSentences;
  const preview = audio.activeSentence?.text ?? "";

  const controlBtnCls = cn(
    "inline-flex h-9 min-w-9 flex-1 items-center justify-center rounded-lg border transition-colors disabled:opacity-35 hover:bg-current/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:w-9 sm:flex-none",
    tokens.divider,
    tokens.proseText,
  );

  return (
    <aside
      aria-label="پخش‌کنندهٔ شناور جمله"
      data-reader-theme={theme}
      className={cn(
        "fixed inset-x-2 z-40 mx-auto max-w-2xl rounded-2xl border px-2.5 py-2 shadow-xl backdrop-blur-md transition-all duration-200 sm:inset-x-4 sm:px-3.5 sm:py-2.5 lg:bottom-5",
        isFullscreen ? "bottom-[calc(12px+env(safe-area-inset-bottom))]" : "bottom-[calc(58px+env(safe-area-inset-bottom))]",
        keyboardOpen && "max-lg:pointer-events-none max-lg:translate-y-[140%] max-lg:opacity-0",
        theme === "night" && "dark",
        tokens.surface,
      )}
    >
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={audio.isPlaying ? audio.pause : audio.resume}
            aria-label={audio.isPlaying ? "مکث پخش" : "ادامه پخش"}
            className={cn(
              "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              tokens.activeControl,
            )}
          >
            {audio.isPlaying ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
          </button>

          <div className="min-w-0 flex-1">
            <p className={cn("truncate whitespace-nowrap text-xs font-bold leading-snug tabular-nums sm:text-[11.5px]", tokens.accentText)}>
              جمله {faNum(currentNum)} از {faNum(audio.totalSentences)}
              {audio.activeParagraphIndex !== null && (
                <span className={cn("ms-1.5 font-medium", tokens.mutedText)}>
                  · بند {faNum(audio.activeParagraphIndex + 1)}
                </span>
              )}
            </p>
            {preview && (
              <p dir="ltr" className={cn("truncate font-serif text-left text-[12px] leading-snug", tokens.proseText)}>
                {preview}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={audio.stop}
            aria-label="بستن پخش‌کننده"
            title="توقف و بستن"
            className={cn(
              "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-destructive/15 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:hidden",
              tokens.mutedText,
            )}
          >
            <X size={16} aria-hidden />
          </button>
        </div>

        <div className="flex w-full items-center gap-1.5 sm:w-auto sm:shrink-0 sm:gap-1">
          <button
            type="button"
            onClick={audio.playPrev}
            disabled={!hasPrev}
            aria-label="جمله قبلی"
            title="جمله قبلی"
            className={controlBtnCls}
          >
            <ChevronRight size={16} aria-hidden />
          </button>
          <button
            type="button"
            onClick={audio.playNext}
            disabled={!hasNext}
            aria-label="جمله بعدی"
            title="جمله بعدی"
            className={controlBtnCls}
          >
            <ChevronLeft size={16} aria-hidden />
          </button>
          <button
            type="button"
            onClick={audio.repeatCurrent}
            aria-label="تکرار همین جمله"
            title="تکرار همین جمله"
            className={controlBtnCls}
          >
            <RotateCcw size={14} aria-hidden />
          </button>
          {onStudyActiveSentence && (
            <button
              type="button"
              onClick={onStudyActiveSentence}
              aria-label="توضیح و سایه‌خوانی جمله فعال"
              title="توضیح هوشمند و سایه‌خوانی"
              className={cn(controlBtnCls, tokens.accentText)}
            >
              <MessageSquareText size={14} aria-hidden />
            </button>
          )}
          <VoiceSpeedPopover compact className="h-9 sm:h-9" />
          <button
            type="button"
            onClick={audio.stop}
            aria-label="بستن پخش‌کننده"
            title="توقف و بستن"
            className={cn(
              "hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-destructive/15 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:inline-flex",
              tokens.mutedText,
            )}
          >
            <X size={16} aria-hidden />
          </button>
        </div>
      </div>
    </aside>
  );
}
