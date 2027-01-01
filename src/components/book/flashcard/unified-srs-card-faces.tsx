"use client";

import { BookOpen, Eye, RotateCw, Sparkles, Star } from "lucide-react";
import { SRS_MAX_BOX } from "@/lib/srs-store";
import { cn, faNum } from "@/lib/utils";
import { VocabIllustration } from "../atlas/vocab-illustration";
import { openWordInUniversalDictionary } from "../dictionary-view";
import { SpeakButton } from "../speak-button";
import { FlashcardContextBack } from "./flashcard-context-back";
import type { FlashcardImageMode } from "./flashcard-illustration-toggle";
import type { FlashcardDirection } from "./flashcard-prefs";
import { MinedSentenceBackReveal, MinedSentenceFrontCloze } from "./mined-sentence-context";
import type { UnifiedStudyCard } from "./srs-session-engine";

export interface UnifiedCardFaceProps {
  card: UnifiedStudyCard;
  ipa?: string;
  cleanWord: string;
  synonyms: string[];
  box: number;
  isStarred: boolean;
  isReverse: boolean;
  imgMode: FlashcardImageMode;
  flipped: boolean;
  contextEn?: string;
  contextFa?: string;
}

export function UnifiedCardFrontFace({
  card,
  ipa,
  box,
  isStarred,
  isReverse,
  imgMode,
  contextEn,
}: Omit<UnifiedCardFaceProps, "cleanWord" | "synonyms" | "flipped" | "contextFa">) {
  const isWord = card.kind === "word";
  const showReversePrompt = isReverse && isWord;
  const sourceMeta = card.kind === "verb" ? "فعل بی‌قاعده" : card.lessonLabel;

  return (
    <div className="flip-face flex flex-col items-center justify-center gap-3 overflow-y-auto border bg-card p-5 shadow-lg sm:p-6">
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-bold text-muted-foreground">
        <span className={cn(card.kind === "verb" && "text-amber-600 dark:text-amber-400")}>{sourceMeta}</span>
        {card.isRequeue && (
          <>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
              <RotateCw size={11} aria-hidden />
              تکرار تثبیت همین جلسه
            </span>
          </>
        )}
        {isStarred && isWord && (
          <>
            <span aria-hidden="true">·</span>
            <span title="واژه ستاره‌دار" className="star-pop inline-flex items-center gap-0.5 text-yellow-600 dark:text-yellow-400">
              <Star size={12} className="fill-yellow-500 text-yellow-500" aria-hidden />
              <span>ستاره‌دار</span>
            </span>
          </>
        )}
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1" title={`سطح SRS: ${faNum(box)} از ${faNum(SRS_MAX_BOX)}`}>
          {Array.from({ length: SRS_MAX_BOX }).map((_, i) => (
            <span key={i} className={cn("h-1.5 w-2.5 rounded-full transition-colors", i < box ? "bg-amber-500" : "bg-muted")} />
          ))}
        </span>
      </div>

      {isWord && imgMode === "both" && (
        <VocabIllustration word={card.front} meaningFa={card.meaning} size="sm" />
      )}

      {showReversePrompt ? (
        <p className="text-center text-3xl font-black leading-relaxed sm:text-4xl">{card.meaning}</p>
      ) : (
        <>
          <p dir="ltr" className="font-en text-center text-3xl font-black leading-tight sm:text-4xl">
            {card.front}
          </p>
          {ipa && (
            <p dir="ltr" className="font-en -mt-1.5 text-center text-xs font-medium text-muted-foreground">
              {ipa}
            </p>
          )}
          <div onClick={(e) => e.stopPropagation()}>
            <SpeakButton text={card.front} size="lg" showSlow />
          </div>
        </>
      )}

      {isWord && contextEn && <MinedSentenceFrontCloze contextEn={contextEn} headword={card.front} />}

      <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Eye size={12} aria-hidden />
        <span className="sm:hidden">لمس برای پاسخ · کشیدن به راست/چپ برای ثبت</span>
        <span className="hidden sm:inline">
          برای دیدن پاسخ کلیک کن یا <kbd className="rounded border bg-muted px-1 font-en text-[11px]">Space</kbd> بزن
        </span>
      </p>
    </div>
  );
}

export function UnifiedCardBackFace({
  card,
  ipa,
  cleanWord,
  synonyms,
  isReverse,
  imgMode,
  flipped,
  contextEn,
  contextFa,
}: Omit<UnifiedCardFaceProps, "box" | "isStarred">) {
  const isWord = card.kind === "word";
  const showReverseAnswer = isReverse && isWord;

  return (
    <div className="flip-face flip-back flex flex-col items-center justify-start overflow-y-auto border border-primary/35 bg-primary/10 p-3.5 shadow-lg sm:p-5">
      <div className="my-auto flex w-full flex-col items-center gap-1.5 sm:gap-2.5">
        {card.kind === "verb" ? (
          <>
            <p className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
              گذشته و قسمت سوم فعل بی‌قاعده
            </p>
            <p dir="ltr" className="font-en text-center text-2xl font-black leading-tight sm:text-3xl">
              {card.past} · {card.participle}
            </p>
            <p className="text-center text-2xl font-black leading-relaxed">{card.meaning}</p>
            <div onClick={(e) => e.stopPropagation()}>
              <SpeakButton text={`${card.front}, ${card.past ?? ""}, ${card.participle ?? ""}`} size="sm" showSlow />
            </div>
          </>
        ) : (
          <>
            {imgMode !== "off" && (
              <VocabIllustration word={card.front} meaningFa={card.meaning} size="md" className="h-16 w-16 rounded-xl sm:h-24 sm:w-24 sm:rounded-2xl" />
            )}
            <div className="flex items-center gap-1.5">
              <Sparkles size={16} className="shrink-0 text-amber-500" aria-hidden />
              {showReverseAnswer ? (
                <p dir="ltr" className="font-en text-center text-2xl font-black leading-tight sm:text-3xl">{card.front}</p>
              ) : (
                <p className="text-center text-xl font-black leading-relaxed sm:text-3xl">{card.meaning}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[12px]" onClick={(e) => e.stopPropagation()}>
              {showReverseAnswer && <SpeakButton text={card.front} size="sm" showSlow />}
              <span dir="ltr" className="font-en font-bold text-primary">{card.front}{ipa ? ` · ${ipa}` : ""}</span>
              <span aria-hidden="true" className="text-muted-foreground">·</span>
              <button
                type="button" onClick={() => openWordInUniversalDictionary(cleanWord)}
                className="inline-flex min-h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-[11px] font-bold text-primary underline-offset-4 hover:bg-primary/10 hover:underline"
              >
                <BookOpen size={12} aria-hidden /> دیکشنری جامع
              </button>
            </div>

            {synonyms.length > 0 && (
              <p dir="ltr" className="font-en text-center text-[11px] font-medium text-muted-foreground">
                {synonyms.map((syn, idx) => <span key={syn}>{idx > 0 ? " · " : ""}≈ {syn}</span>)}
              </p>
            )}

            {contextEn && (
              <MinedSentenceBackReveal contextEn={contextEn} contextFa={contextFa} headword={card.front} />
            )}
            <FlashcardContextBack word={cleanWord} fallbackExample={contextEn ? undefined : card.example} flipped={flipped} />
          </>
        )}
      </div>
    </div>
  );
}

export type { FlashcardDirection };
