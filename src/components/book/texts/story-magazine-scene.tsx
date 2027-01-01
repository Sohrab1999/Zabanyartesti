"use client";

import { Fragment, useState } from "react";
import { Bookmark, ChevronDown, ChevronUp, Eye, EyeOff, Maximize2, MessageSquareText, Play, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { ReadingParagraph } from "@/data/types";
import type { ReadingLayoutMode, TextsFontScale, TranslationMode } from "./texts-prefs";
import { SpeakButton } from "../speak-button";
import { ClickableEnText } from "../word-lookup";
import type { ReaderThemeTokens, StorySceneArt } from "./story-media";
import { SentenceStudyDrawer } from "./sentence-study-drawer";

interface StoryMagazineSceneProps {
  index: number; total: number; bookId: string; bookTitle: string; bookGrade?: string;
  readingId: string; readingTitleFa: string; paragraph: ReadingParagraph;
  sentences: readonly string[]; activeSentenceIndex: number | null;
  studySentenceIndex: number | null; sceneArt?: StorySceneArt;
  tokens: ReaderThemeTokens; effectiveMode: TranslationMode; readingLayout: ReadingLayoutMode;
  isRevealed: boolean; isBookmarked: boolean; isSpeaking: boolean; isPaused: boolean;
  highlightTargets: boolean; fontScale: TextsFontScale;
  onToggleReveal: () => void; onToggleBookmark: () => void; onPlayFrom: () => void;
  onPlaySentence: (sentenceIndex: number) => void;
  onStudySentence: (sentenceIndex: number | null) => void;
  onOpenImage?: () => void; registerRef: (el: HTMLDivElement | null) => void;
}

export function StoryMagazineScene({
  index, total, bookId, bookTitle, bookGrade, readingId, readingTitleFa, paragraph,
  sentences, activeSentenceIndex, studySentenceIndex, sceneArt, tokens, effectiveMode,
  readingLayout, isRevealed, isBookmarked, isSpeaking, isPaused, highlightTargets,
  fontScale, onToggleReveal, onToggleBookmark, onPlayFrom, onPlaySentence,
  onStudySentence, onOpenImage, registerRef,
}: StoryMagazineSceneProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [tapFaOpen, setTapFaOpen] = useState(false);
  const showSceneArt = Boolean(sceneArt && !imgFailed);
  const isSideBySide = readingLayout === "side-by-side" && effectiveMode !== "hidden";
  const isEnglishOnly = readingLayout === "english-only" || effectiveMode === "hidden";
  const isDrawer = !isEnglishOnly && effectiveMode === "drawer";
  const showTranslationBlock = !isEnglishOnly || tapFaOpen;
  const translationVisible = isEnglishOnly ? tapFaOpen : isRevealed;
  const canToggleBlur = !isEnglishOnly && effectiveMode === "blur";

  return (
    <article
      data-paragraph-key={`${readingId}:p${index}`}
      ref={registerRef}
      className={cn(
        "group/scene space-y-4 border-b py-6 transition-colors last:border-b-0 sm:py-8",
        tokens.divider,
        isSpeaking && "rounded-2xl border-transparent px-4 shadow-xs ring-1 ring-primary/35 sm:px-5",
        isSpeaking && tokens.subtlePanel,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={cn("text-[11.5px] font-semibold tabular-nums", tokens.mutedText)}>
          <span>{sceneArt ? `صحنه ${faNum(index + 1)} از ${faNum(total)}` : `بند ${faNum(index + 1)} از ${faNum(total)}`}</span>
          {isSpeaking && (
            <span className={cn("ms-2 inline-flex items-center gap-1 font-bold", tokens.accentText)}>
              <Volume2 size={12} aria-hidden /> {isPaused ? "متوقف" : "در حال پخش"}
            </span>
          )}
        </p>
        <div className={cn("flex items-center gap-1 transition-opacity", isSpeaking || isBookmarked || studySentenceIndex !== null ? "opacity-100" : "opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/scene:opacity-100 [@media(hover:hover)]:group-focus-within/scene:opacity-100")}>
          <SpeakButton text={paragraph.en} />
          <button
            type="button" onClick={onPlayFrom} title={`پخش از بند ${faNum(index + 1)}`}
            aria-label={`پخش پیوسته از بند ${faNum(index + 1)}`}
            className={cn("inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-md px-2 text-[11.5px] font-bold transition-colors hover:bg-current/5 sm:h-8", tokens.mutedText)}
          >
            <Play size={12} aria-hidden /> <span className="hidden sm:inline">از اینجا</span>
          </button>
          <button
            type="button" onClick={() => onStudySentence(studySentenceIndex === null ? (activeSentenceIndex ?? 0) : null)}
            aria-pressed={studySentenceIndex !== null} title="توضیح هوشمند و سایه‌خوانی جملات"
            aria-label={`مطالعه و تمرین جملات بند ${faNum(index + 1)}`}
            className={cn("inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-md px-2 text-[11.5px] font-bold transition-colors hover:bg-current/5 sm:h-8", studySentenceIndex !== null ? tokens.accentText : tokens.mutedText)}
          >
            <MessageSquareText size={13} aria-hidden /> <span className="hidden sm:inline">مطالعهٔ جمله</span>
          </button>
          <button
            type="button" onClick={onToggleBookmark} aria-pressed={isBookmarked}
            aria-label={isBookmarked ? "حذف نشان این بند" : "نشان‌گذاری این بند"}
            title={isBookmarked ? "حذف نشان" : "نشان‌گذاری بند موردعلاقه"}
            className={cn("inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-current/5 sm:h-8 sm:w-8", isBookmarked ? tokens.accentText : tokens.mutedText)}
          >
            <Bookmark size={14} className={isBookmarked ? "fill-current" : undefined} aria-hidden />
          </button>
        </div>
      </div>

      {showSceneArt && sceneArt && (
        <figure className="mx-auto max-w-2xl space-y-2">
          <button type="button" onClick={onOpenImage} aria-label={`بزرگ‌نمایی ${sceneArt.captionFa}`} className="group/img relative block aspect-[16/9] w-full overflow-hidden rounded-2xl bg-black/10 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50">
            <img src={sceneArt.src} alt={sceneArt.alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setImgFailed(true)} className="h-full w-full object-cover transition-transform duration-500 group-hover/img:scale-[1.02]" />
            <span className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white opacity-100 backdrop-blur-xs transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/img:opacity-100 [@media(hover:hover)]:group-focus-visible/img:opacity-100"><Maximize2 size={14} aria-hidden /></span>
          </button>
          <figcaption className={cn("text-center text-[12px] font-medium", tokens.mutedText)}>{sceneArt.captionFa}</figcaption>
        </figure>
      )}

      <div className={cn(isSideBySide ? "space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-10 lg:space-y-0" : "mx-auto max-w-[65ch] space-y-3.5")}>
        <div
          dir="ltr"
          className={cn("font-serif max-w-[65ch] text-left", tokens.proseText, fontScale === "large" ? "text-[18.5px] leading-[1.95] md:text-[20px]" : "text-[17px] leading-[1.9] md:text-[18px]")}
        >
          {sentences.map((sentence, sIdx) => {
            const isSentActive = isSpeaking && activeSentenceIndex === sIdx;
            return (
              <Fragment key={sIdx}>
                <span
                  data-sentence-key={`${readingId}:p${index}:s${sIdx}`}
                  onDoubleClick={() => onPlaySentence(sIdx)}
                  className={cn("group/sent inline rounded-md transition-colors", isSentActive ? "bg-primary/18 px-1 py-0.5 ring-1 ring-primary/40" : "hover:bg-current/[0.03]")}
                >
                  <ClickableEnText text={sentence} highlightTargets={highlightTargets} />
                  <button
                    type="button" onClick={() => onPlaySentence(sIdx)}
                    aria-label={`پخش جمله ${faNum(sIdx + 1)} از بند ${faNum(index + 1)}`} title="پخش یا تکرار این جمله"
                    className={cn("inline-flex h-6 items-center justify-center overflow-hidden rounded-full align-middle transition-all focus-visible:mx-1 focus-visible:w-6 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50", isSentActive ? "mx-1 w-6 bg-primary text-primary-foreground opacity-100" : "w-0 text-muted-foreground opacity-0 hover:bg-primary/15 hover:text-primary [@media(hover:hover)]:group-hover/sent:mx-1 [@media(hover:hover)]:group-hover/sent:w-6 [@media(hover:hover)]:group-hover/sent:opacity-85")}
                  >
                    <Play size={9} className="shrink-0 fill-current" aria-hidden />
                  </button>
                </span>
                {sIdx < sentences.length - 1 ? " " : null}
              </Fragment>
            );
          })}
        </div>

        {isEnglishOnly && (
          <div className="flex justify-end">
            <button
              type="button" onClick={() => setTapFaOpen((v) => !v)} aria-expanded={tapFaOpen}
              className={cn("inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-bold transition-colors hover:bg-current/5", tokens.accentText)}
            >
              {tapFaOpen ? <EyeOff size={13} aria-hidden /> : <Eye size={13} aria-hidden />}
              {tapFaOpen ? "پنهان کردن ترجمه" : "نمایش ترجمهٔ این بند"}
            </button>
          </div>
        )}

        {showTranslationBlock && (isDrawer ? (
          <div dir="rtl" className={cn("max-w-[65ch] border-t pt-2.5 text-right", isSideBySide && "lg:border-s lg:border-t-0 lg:ps-8 lg:pt-0", tokens.divider)}>
            <button
              type="button" onClick={onToggleReveal} aria-expanded={isRevealed} aria-controls={`fa-drawer-${readingId}-${index}`}
              className={cn("inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-[11.5px] font-bold transition-colors hover:bg-current/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50", tokens.accentText)}
            >
              {isRevealed ? <ChevronUp size={13} aria-hidden /> : <ChevronDown size={13} aria-hidden />}
              {isRevealed ? "بستن ترجمهٔ این بند" : "باز کردن ترجمهٔ فارسی"}
            </button>
            <div id={`fa-drawer-${readingId}-${index}`} className={cn("grid transition-[grid-template-rows,opacity] duration-200 ease-out", isRevealed ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
              <p className={cn("overflow-hidden", isRevealed && "pt-2", tokens.mutedText, fontScale === "large" ? "text-[15.5px] leading-[1.95]" : "text-[14px] leading-[1.9]")}>{paragraph.fa}</p>
            </div>
          </div>
        ) : (
          <div
            dir="rtl" onClick={canToggleBlur ? onToggleReveal : undefined}
            role={canToggleBlur ? "button" : undefined} tabIndex={canToggleBlur ? 0 : undefined}
            aria-expanded={canToggleBlur ? isRevealed : undefined}
            onKeyDown={(e) => { if (canToggleBlur && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onToggleReveal(); } }}
            className={cn("max-w-[65ch] border-t pt-3 text-right", isSideBySide && "lg:border-s lg:border-t-0 lg:ps-8 lg:pt-0", tokens.divider, tokens.mutedText, fontScale === "large" ? "text-[15.5px] leading-[1.95]" : "text-[14px] leading-[1.9]", canToggleBlur && "cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50")}
          >
            <p className={cn("transition-all duration-200", !translationVisible && "blur-[5px] select-none opacity-65")}>{paragraph.fa}</p>
            {canToggleBlur && !isRevealed && (
              <span className={cn("mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-bold", tokens.accentText)}>
                <Eye size={12} aria-hidden /> لمس برای نمایش ترجمهٔ فارسی
              </span>
            )}
          </div>
        ))}
      </div>

      {studySentenceIndex !== null && (
        <SentenceStudyDrawer
          bookId={bookId} bookTitle={bookTitle} bookGrade={bookGrade}
          readingId={readingId} readingTitleFa={readingTitleFa}
          paragraphIndex={index} paragraphFa={paragraph.fa}
          sentences={sentences} sentenceIndex={studySentenceIndex} tokens={tokens}
          onChangeSentence={(next) => onStudySentence(next)}
          onPlaySentence={onPlaySentence} onClose={() => onStudySentence(null)}
        />
      )}
    </article>
  );
}
