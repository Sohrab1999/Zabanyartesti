"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, Eye, EyeOff, Maximize2, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { scheduleScrollToReadingStart } from "@/lib/scroll-to-reading-start";
import type { Reading } from "@/data/types";
import type { TextsFontScale } from "./texts-prefs";
import { SpeakButton } from "../speak-button";
import { ClickableEnText } from "../word-lookup";
import type { ReaderThemeTokens, StoryMediaMeta, StorySceneArt } from "./story-media";

interface StoryFocusModeProps {
  reading: Reading;
  media?: StoryMediaMeta;
  tokens: ReaderThemeTokens;
  fontScale: TextsFontScale;
  highlightTargets: boolean;
  bookmarks: Record<number, boolean>;
  onToggleBookmark: (idx: number) => void;
  onComplete: () => void;
  onJumpToQuiz: () => void;
  onOpenImage: (art: StorySceneArt) => void;
}

export function StoryFocusMode({
  reading, media, tokens, fontScale, highlightTargets, bookmarks,
  onToggleBookmark, onComplete, onJumpToQuiz, onOpenImage,
}: StoryFocusModeProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [showFa, setShowFa] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const total = reading.paragraphs.length;
  const isFinished = step >= total;
  const current = !isFinished ? reading.paragraphs[step] : undefined;
  const sceneArt = !isFinished ? media?.scenes[step] : undefined;
  const artOk = Boolean(sceneArt && !failedSrcs[sceneArt.src]);
  const progressPct = total > 0 ? Math.min(100, Math.round(((isFinished ? total : step + 1) / total) * 100)) : 0;

  function goNext() {
    setShowFa(false);
    if (step + 1 >= total) onComplete();
    setStep((s) => Math.min(total, s + 1));
    scheduleScrollToReadingStart(() => sectionRef.current);
  }

  function goPrev() {
    setShowFa(false);
    setStep((s) => Math.max(0, s - 1));
    scheduleScrollToReadingStart(() => sectionRef.current);
  }

  return (
    <section ref={sectionRef} aria-label="حالت مطالعه گام‌به‌گام" className="mx-auto max-w-3xl scroll-mt-24 space-y-5 py-2 sm:py-4">
      <div className="space-y-2">
        <div className={cn("flex items-center justify-between text-[12px] font-semibold tabular-nums", tokens.mutedText)}>
          <span>{isFinished ? "پایان داستان" : `صحنه ${faNum(step + 1)} از ${faNum(total)}`}</span>
          <span>{faNum(progressPct)}٪ مطالعه</span>
        </div>
        <div className={cn("h-1.5 w-full overflow-hidden rounded-full", tokens.subtlePanel)}>
          <div
            className="h-full rounded-full bg-primary transition-transform duration-300 origin-right"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>
      </div>

      {!isFinished && current && (
        <div className="space-y-5">
          {artOk && sceneArt && (
            <figure className="space-y-2">
              <button
                type="button" onClick={() => onOpenImage(sceneArt)}
                aria-label={`بزرگ‌نمایی ${sceneArt.captionFa}`}
                className="group relative block aspect-[16/9] w-full overflow-hidden rounded-2xl bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <img
                  src={sceneArt.src} alt={sceneArt.alt} loading="lazy" decoding="async" referrerPolicy="no-referrer"
                  onError={() => setFailedSrcs((prev) => ({ ...prev, [sceneArt.src]: true }))}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <span className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs">
                  <Maximize2 size={14} aria-hidden />
                </span>
              </button>
              <figcaption className={cn("text-center text-[12px] font-medium", tokens.mutedText)}>
                {sceneArt.captionFa}
              </figcaption>
            </figure>
          )}

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SpeakButton text={current.en} showSlow />
              <div className="flex items-center gap-2">
                <button
                  type="button" onClick={() => setShowFa((v) => !v)} aria-pressed={showFa}
                  className={cn("inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-[12px] font-bold transition-colors", tokens.divider, showFa ? tokens.activeControl : tokens.accentText)}
                >
                  {showFa ? <EyeOff size={13} aria-hidden /> : <Eye size={13} aria-hidden />}
                  {showFa ? "پنهان کردن ترجمه" : "نمایش ترجمه"}
                </button>
                <button
                  type="button" onClick={() => onToggleBookmark(step)} aria-pressed={Boolean(bookmarks[step])}
                  aria-label="نشان‌گذاری این صحنه"
                  className={cn("inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors", tokens.divider, bookmarks[step] ? tokens.accentText : tokens.mutedText)}
                >
                  <Bookmark size={14} className={bookmarks[step] ? "fill-current" : undefined} aria-hidden />
                </button>
              </div>
            </div>

            <div dir="ltr">
              <ClickableEnText
                text={current.en} highlightTargets={highlightTargets}
                className={cn(
                  "font-serif block max-w-[65ch] text-left",
                  tokens.proseText,
                  fontScale === "large" ? "text-[20px] leading-[1.95] sm:text-[22px]" : "text-[18px] leading-[1.9] sm:text-[20px]",
                )}
              />
            </div>

            {showFa && (
              <p dir="rtl" className={cn("max-w-[65ch] border-t pt-4 text-right text-[15px] leading-[1.9]", tokens.divider, tokens.mutedText)}>
                {current.fa}
              </p>
            )}
          </div>

          <div className={cn("flex items-center justify-between gap-3 border-t pt-4", tokens.divider)}>
            <button
              type="button" onClick={goPrev} disabled={step === 0}
              className={cn("inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border px-4 text-[13px] font-bold transition-colors disabled:opacity-35", tokens.divider, tokens.proseText)}
            >
              <ArrowRight size={15} aria-hidden /> صحنه قبلی
            </button>
            <button
              type="button" onClick={goNext}
              className={cn("inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-5 text-[13px] font-bold transition-colors", tokens.activeControl)}
            >
              {step + 1 === total ? "اتمام داستان" : "صحنه بعدی"} <ArrowLeft size={15} aria-hidden />
            </button>
          </div>
        </div>
      )}

      {isFinished && (
        <div className={cn("space-y-5 rounded-2xl border p-6 text-center sm:p-8", tokens.divider, tokens.subtlePanel)}>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">
            <CheckCircle2 size={26} aria-hidden />
          </div>
          <div className="space-y-1.5">
            <h3 className={cn("text-lg font-black sm:text-xl", tokens.proseText)}>داستان «{reading.titleFa}» را به پایان رساندی!</h3>
            <p className={cn("text-[13px]", tokens.mutedText)}>
              {faNum(total)} صحنه مطالعه شد · حالا می‌توانی درک مطلب خودت را محک بزنی.
            </p>
          </div>

          {media && (
            <blockquote className={cn("mx-auto max-w-xl space-y-2 border-y py-4", tokens.quoteSurface)}>
              <p dir="ltr" className="font-serif text-center text-[17px] italic leading-8 sm:text-[19px]">
                “{media.pullQuoteEn}”
              </p>
              <p className={cn("text-[12.5px] leading-6", tokens.mutedText)}>{media.pullQuoteFa}</p>
            </blockquote>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {reading.exercise && reading.exercise.items.length > 0 && (
              <button
                type="button" onClick={onJumpToQuiz}
                className={cn("inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-lg px-5 text-[13px] font-bold", tokens.activeControl)}
              >
                رفتن به تمرین درک مطلب <ArrowLeft size={15} aria-hidden />
              </button>
            )}
            <button
              type="button" onClick={() => { setStep(0); setShowFa(false); scheduleScrollToReadingStart(() => sectionRef.current); }}
              className={cn("inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border px-4 text-[13px] font-bold", tokens.divider, tokens.proseText)}
            >
              <RotateCcw size={14} aria-hidden /> مرور از صحنه اول
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
