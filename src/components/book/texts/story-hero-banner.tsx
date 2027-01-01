"use client";

import { useState } from "react";
import { AlignJustify, BookOpenText, Clock, Columns2, EyeOff, Layers, Maximize2, Moon, PenLine, ScrollText, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { Reading } from "@/data/types";
import type { ReadingLayoutMode, ReadingPassageStats } from "./texts-prefs";
import type { StoryMediaMeta, ReaderTheme, ReaderViewMode, ReaderThemeTokens } from "./story-media";
import { AudioPlaybackBar } from "./audio-playback-bar";
import { StoryHeroMobileBar } from "./story-hero-mobile-bar";
import type { SentenceAudioController } from "./use-sentence-audio";

interface StoryHeroBannerProps {
  reading: Reading;
  media?: StoryMediaMeta;
  stats: ReadingPassageStats;
  theme: ReaderTheme;
  tokens: ReaderThemeTokens;
  viewMode: ReaderViewMode;
  readingLayout: ReadingLayoutMode;
  glossaryOpen: boolean;
  glossaryLabel?: string;
  audio: SentenceAudioController;
  onThemeChange: (t: ReaderTheme) => void;
  onViewModeChange: (m: ReaderViewMode) => void;
  onReadingLayoutChange?: (l: ReadingLayoutMode) => void;
  clozeMode?: boolean;
  onToggleCloze?: () => void;
  onToggleGlossary: () => void;
  onOpenHeroImage?: () => void;
}

const THEME_OPTIONS: readonly { id: ReaderTheme; labelFa: string; Icon: typeof Sun }[] = [
  { id: "paper", labelFa: "کاغذی", Icon: ScrollText },
  { id: "studio", labelFa: "روشن", Icon: Sun },
  { id: "night", labelFa: "شبانه", Icon: Moon },
];

const LAYOUT_OPTIONS: readonly { id: ReadingLayoutMode; labelFa: string; Icon: typeof AlignJustify }[] = [
  { id: "stacked", labelFa: "زیرهم", Icon: AlignJustify },
  { id: "side-by-side", labelFa: "دو‌ستونه", Icon: Columns2 },
  { id: "english-only", labelFa: "انگلیسی", Icon: EyeOff },
];

export function StoryHeroBanner({
  reading, media, stats, theme, tokens, viewMode, readingLayout, glossaryOpen, glossaryLabel,
  clozeMode = false, onToggleCloze, audio, onThemeChange, onViewModeChange, onReadingLayoutChange,
  onToggleGlossary, onOpenHeroImage,
}: StoryHeroBannerProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <header className={cn("space-y-5 border-b pb-5", tokens.divider)}>
      {media ? (
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-7">
          <div className="flex flex-col justify-center space-y-3 lg:col-span-5">
            <p className={cn("flex flex-wrap items-center gap-1.5 text-[12px] font-semibold tabular-nums", tokens.mutedText)}>
              <span>داستان {faNum(reading.lesson)}</span>
              <span aria-hidden="true">·</span>
              <span className={tokens.accentText}>{media.genreFa}</span>
              <span aria-hidden="true">·</span>
              <span>~{faNum(stats.estimatedMinutes)} دقیقه</span>
            </p>
            <div className="space-y-1.5">
              <h2 dir="ltr" className={cn("font-serif text-left text-balance text-2xl font-bold leading-[1.15] tracking-tight sm:text-3xl lg:text-[2.1rem]", tokens.proseText)}>
                {reading.title}
              </h2>
              <p className={cn("text-[15.5px] font-black leading-7 sm:text-[17px]", tokens.proseText)}>{reading.titleFa}</p>
            </div>
            <p className={cn("max-w-[46ch] text-[13.5px] leading-7", tokens.mutedText)}>{media.teaserFa}</p>
            <p className={cn("pt-1 text-[11.5px] font-medium tabular-nums", tokens.mutedText)}>
              {Object.keys(media.scenes).length > 0
                ? `${faNum(Object.keys(media.scenes).length)} تصویر صحنه · ${faNum(stats.wordCount)} واژه انگلیسی`
                : `${faNum(stats.paragraphCount)} بند داستانی · ${faNum(stats.wordCount)} واژه انگلیسی`}
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="group relative aspect-[3/2] w-full overflow-hidden rounded-2xl bg-[#E8DFCE] sm:aspect-[16/10] lg:h-full lg:min-h-[260px]">
              {!imgFailed ? (
                <>
                  <img
                    src={media.heroImage}
                    alt={media.heroAlt}
                    loading="eager" fetchPriority="high" decoding="async" referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover object-right transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/10 to-transparent" />
                </>
              ) : (
                <div className={cn("flex h-full w-full items-center justify-center border p-6 text-sm font-bold", tokens.divider, tokens.subtlePanel, tokens.proseText)}>
                  {reading.titleFa}
                </div>
              )}
              {!imgFailed && onOpenHeroImage && (
                <button
                  type="button"
                  onClick={onOpenHeroImage}
                  aria-label="بزرگ‌نمایی تصویر جلد داستان"
                  className="absolute left-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:left-3.5 sm:top-3.5 sm:h-10 sm:w-10"
                >
                  <Maximize2 size={15} aria-hidden />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          <p className={cn("flex flex-wrap items-center gap-2 text-[11.5px] font-medium tabular-nums", tokens.mutedText)}>
            {reading.source && <span>{reading.source}</span>}
            {reading.source && <span aria-hidden="true">·</span>}
            <span className="inline-flex items-center gap-1">
              <Clock size={12} aria-hidden /> ~{faNum(stats.estimatedMinutes)} دقیقه · {faNum(stats.wordCount)} واژه · {faNum(stats.paragraphCount)} پاراگراف
            </span>
          </p>
          <h2
            dir="ltr"
            className={cn("font-serif text-left text-balance text-2xl font-bold leading-tight sm:text-[1.75rem]", tokens.proseText)}
          >
            {reading.title}
          </h2>
          <p className={cn("text-[14px] font-bold sm:text-[15px]", tokens.mutedText)}>{reading.titleFa}</p>
        </div>
      )}

      <StoryHeroMobileBar audio={audio} tokens={tokens} />
      <div className={cn("hidden flex-col gap-2.5 border-t pt-3.5 lg:flex lg:flex-row lg:flex-wrap lg:items-center lg:justify-between", tokens.divider)}>
        <div className="flex flex-wrap items-center gap-2">
          <div className={cn("inline-flex items-center gap-0.5 rounded-lg p-1", tokens.subtlePanel)} role="group" aria-label="حالت نمایش متن">
            <button
              type="button" onClick={() => onViewModeChange("magazine")} aria-pressed={viewMode === "magazine"}
              className={cn("inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-[11.5px] font-bold transition-colors sm:min-h-8 sm:px-3", viewMode === "magazine" ? tokens.activeControl : tokens.mutedText)}
            >
              <BookOpenText size={13} aria-hidden /> نمای مجله‌ای
            </button>
            <button
              type="button" onClick={() => onViewModeChange("focus")} aria-pressed={viewMode === "focus"}
              className={cn("inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-[11.5px] font-bold transition-colors sm:min-h-8 sm:px-3", viewMode === "focus" ? tokens.activeControl : tokens.mutedText)}
            >
              <Layers size={13} aria-hidden /> گام‌به‌گام
            </button>
          </div>

          <div className={cn("inline-flex items-center gap-0.5 rounded-lg p-1", tokens.subtlePanel)} role="group" aria-label="پوسته مطالعه">
            {THEME_OPTIONS.map(({ id, labelFa, Icon }) => (
              <button
                key={id} type="button" onClick={() => onThemeChange(id)} aria-pressed={theme === id}
                aria-label={`تم ${labelFa}`} title={`تم ${labelFa}`}
                className={cn("inline-flex min-h-9 items-center gap-1 whitespace-nowrap rounded-md px-2 text-[11.5px] font-bold transition-colors sm:min-h-8 sm:px-2.5", theme === id ? tokens.activeControl : tokens.mutedText)}
              >
                <Icon size={12} aria-hidden /> <span className="hidden sm:inline">{labelFa}</span>
              </button>
            ))}
          </div>

          {viewMode === "magazine" && onReadingLayoutChange && (
            <div className={cn("inline-flex items-center gap-0.5 rounded-lg p-1", tokens.subtlePanel)} role="group" aria-label="چیدمان متن">
              {LAYOUT_OPTIONS.map(({ id, labelFa, Icon }) => (
                <button
                  key={id} type="button" onClick={() => onReadingLayoutChange(id)} aria-pressed={readingLayout === id}
                  aria-label={`چیدمان ${labelFa}`} title={`چیدمان ${labelFa}`}
                  className={cn("inline-flex min-h-9 items-center gap-1 whitespace-nowrap rounded-md px-2 text-[11.5px] font-bold transition-colors sm:min-h-8", readingLayout === id ? tokens.activeControl : tokens.mutedText)}
                >
                  <Icon size={13} aria-hidden /> <span className="hidden lg:inline">{labelFa}</span>
                </button>
              ))}
            </div>
          )}

          {onToggleCloze && (
            <button
              type="button" onClick={onToggleCloze} aria-pressed={clozeMode}
              className={cn("inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-[11.5px] font-bold transition-colors sm:min-h-8 sm:px-3", tokens.divider, clozeMode ? tokens.activeControl : tokens.accentText)}
            >
              <PenLine size={13} aria-hidden /> جای‌خالی
            </button>
          )}
          {glossaryLabel && (
            <button
              type="button" onClick={onToggleGlossary} aria-expanded={glossaryOpen}
              className={cn("inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-[11.5px] font-bold transition-colors sm:min-h-8 sm:px-3", tokens.divider, glossaryOpen ? tokens.activeControl : tokens.accentText)}
            >
              {glossaryLabel}
            </button>
          )}
        </div>

        <AudioPlaybackBar audio={audio} totalItems={audio.totalSentences} unitLabel="جمله" idleLabel="روخوانی پیوسته" />
      </div>
    </header>
  );
}
