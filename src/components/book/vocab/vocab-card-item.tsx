"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, Eye, RotateCw, Star } from "lucide-react";
import type { VocabEntry } from "@/data/types";
import { cn } from "@/lib/utils";
import { useWordAtlasMedia } from "@/hooks/use-word-atlas-image";
import { cleanHeadword, extractInlinePos, resolveBestPhonetic } from "@/lib/word-clean";
import { VocabIllustration } from "../atlas/vocab-illustration";
import { openWordInUniversalDictionary } from "../dictionary-view";
import { SpeakButton } from "../speak-button";

/** دکمهٔ نشان‌گذاری (ستاره) — کلیک روی آن نباید کارت را برگرداند (ناحیهٔ لمسی ۴۰×۴۰ در موبایل) */
export function StarToggle({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <button
      type="button" onClick={(e) => { e.stopPropagation(); e.preventDefault(); onClick(); }} onKeyDown={(e) => e.stopPropagation()}
      aria-label={active ? "حذف نشان" : "نشان‌گذاری واژه"} aria-pressed={active} title={active ? "حذف نشان" : "نشان‌گذاری برای مرور بعدی"}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 active:scale-90 sm:h-8 sm:w-8",
        active ? "border-amber-500/50 bg-amber-500/15 text-amber-500" : "border-transparent bg-muted/50 text-muted-foreground/60 hover:border-amber-500/30 hover:text-amber-500",
      )}
    >
      <Star size={14} className={cn(active && "fill-amber-500 star-pop")} />
    </button>
  );
}

/** دکمهٔ مستقل ثبت یادگیری (تیک سبز) — جدا از چرخش کارت برای جلوگیری از ثبت ناخواسته هنگام دیدن معنی */
export function LearnToggle({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <button
      type="button" onClick={(e) => { e.stopPropagation(); e.preventDefault(); onClick(); }} onKeyDown={(e) => e.stopPropagation()}
      aria-label={active ? "حذف از یادگرفته‌ها" : "ثبت به‌عنوان یادگرفته"} aria-pressed={active} title={active ? "یاد گرفته شد (کلیک برای لغو)" : "علامت زدن به‌عنوان یادگرفته"}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 active:scale-90 sm:h-8 sm:w-8",
        active ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "border-transparent bg-muted/50 text-muted-foreground/60 hover:border-emerald-500/30 hover:text-emerald-600",
      )}
    >
      <CheckCircle2 size={14} />
    </button>
  );
}

interface VocabCardItemProps {
  item: VocabEntry;
  showLessonBadge?: boolean;
  showImages?: boolean;
  flipAllNonce?: number;
  flipAllTarget?: boolean;
  isLearned: boolean;
  isStarred: boolean;
  isInspected?: boolean;
  onToggleLearned: () => void;
  onToggleStar: () => void;
  onInspect?: () => void;
  onOpenMobileSheet?: () => void;
}

export function VocabCardItem({
  item, showLessonBadge = false, showImages = true, flipAllNonce = 0, flipAllTarget = false,
  isLearned, isStarred, isInspected = false, onToggleLearned, onToggleStar, onInspect, onOpenMobileSheet,
}: VocabCardItemProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [syncedFlipNonce, setSyncedFlipNonce] = useState(flipAllNonce);
  if (syncedFlipNonce !== flipAllNonce) {
    setSyncedFlipNonce(flipAllNonce);
    setIsFlipped(flipAllTarget);
  }

  const posLabel = extractInlinePos(item.word, item.pos);
  const atlas = useWordAtlasMedia(item.word);
  const cleanWord = cleanHeadword(item.word) || item.word;
  const displayPhonetic = resolveBestPhonetic(item.word, item.phonetic, atlas?.phoneticUk, atlas?.phoneticUs);
  const lessonText = showLessonBadge ? item.lessonLabel : `درس ${item.lesson > 0 ? item.lesson.toLocaleString("fa-IR") : "۷-۹"}`;

  const handleOpenMobileDetails = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (onOpenMobileSheet && typeof window !== "undefined" && window.innerWidth < 1024) {
      onOpenMobileSheet();
      return;
    }
    openWordInUniversalDictionary(cleanWord, "vocab");
  };

  const handleOpenDict = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    openWordInUniversalDictionary(cleanWord, "vocab");
  };

  const handleCardFlip = () => {
    onInspect?.();
    setIsFlipped((prev) => !prev);
  };

  const actionButtons = (
    <span className="flex items-center gap-1">
      <button
        type="button" onClick={handleOpenMobileDetails} onKeyDown={(e) => e.stopPropagation()}
        title="مشاهده جزئیات سریع واژه" aria-label="مشاهده جزئیات سریع واژه"
        className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted/50 text-muted-foreground transition-colors hover:bg-primary/15 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:w-8 lg:hidden"
      >
        <Eye size={14} />
      </button>
      <button
        type="button" onClick={handleOpenDict} onKeyDown={(e) => e.stopPropagation()}
        title="مشاهده در دیکشنری جامع (مترادف، تصویر و مثال)" aria-label="مشاهده در دیکشنری جامع"
        className="hidden h-8 w-8 items-center justify-center rounded-lg bg-muted/50 text-muted-foreground transition-colors hover:bg-primary/15 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 lg:flex"
      >
        <BookOpen size={14} />
      </button>
      <LearnToggle active={isLearned} onClick={onToggleLearned} />
      <StarToggle active={isStarred} onClick={onToggleStar} />
      <SpeakButton text={item.word} />
    </span>
  );

  return (
    <div
      data-vocab-word={item.word}
      className={cn(
        "flip-scene h-[142px] rounded-2xl transition-shadow [content-visibility:auto] [contain-intrinsic-size:0_142px]",
        isInspected && "lg:ring-2 lg:ring-primary/55",
      )}
      onFocus={onInspect}
    >
      <div
        className={cn("flip-inner cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60", isFlipped && "flipped")}
        onClick={handleCardFlip} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleCardFlip(); } }}
        aria-label={`کارت واژه ${item.word} — کلیک برای چرخش و مشاهده معنی`}
      >
        <div
          className={cn(
            "flip-face flex flex-col justify-between border p-3.5 shadow-sm transition-shadow hover:shadow-md",
            isLearned ? "border-emerald-500/40 bg-emerald-500/[0.06]" : "bg-card",
          )}
        >
          <div className="flex items-start justify-between gap-1.5">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[11px] font-semibold text-muted-foreground tabular-nums">
              <span className="truncate">{lessonText}</span>
              {posLabel && (<><span aria-hidden>·</span><span dir="ltr" className="font-en italic">{posLabel}</span></>)}
              {isLearned && (
                <span className="inline-flex items-center gap-0.5 font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 size={11} aria-hidden /> یادگرفته
                </span>
              )}
            </div>
            {actionButtons}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            {showImages && atlas ? <VocabIllustration word={item.word} meaningFa={item.meaning} size="sm" /> : <span aria-hidden className="shrink-0" />}
            <div dir="ltr" className="min-w-0 flex-1 text-left">
              <p className="font-en line-clamp-1 text-[17px] font-black leading-tight text-foreground">{item.word}</p>
              {displayPhonetic && (
                <p className="font-en mt-0.5 truncate text-[11px] text-muted-foreground">{displayPhonetic}</p>
              )}
            </div>
          </div>
        </div>

        <div className="flip-face flip-back flex flex-col justify-between border border-primary/35 bg-primary/10 p-3.5">
          <div className="flex items-start justify-between gap-1.5">
            <div dir="ltr" className="min-w-0 flex-1 text-left">
              <span className="font-en inline-flex items-center gap-1.5 truncate text-xs font-black text-primary">
                <RotateCw size={11} className="shrink-0 opacity-75" />
                <span className="truncate">{item.word}</span>
                {posLabel && <span className="text-[11px] font-normal italic text-muted-foreground">({posLabel})</span>}
              </span>
            </div>
            {actionButtons}
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="min-w-0 flex-1 text-right">
              <p className="line-clamp-1 text-[14.5px] font-bold leading-6 text-foreground">{item.meaning}</p>
              {item.example && <p dir="ltr" className="font-en mt-0.5 line-clamp-1 text-left text-[11px] text-muted-foreground">{item.example}</p>}
            </div>
            {showImages && atlas && <VocabIllustration word={item.word} meaningFa={item.meaning} size="sm" />}
          </div>
        </div>
      </div>
    </div>
  );
}
