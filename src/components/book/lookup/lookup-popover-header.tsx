"use client";

import { useState, type ButtonHTMLAttributes } from "react";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Copy, ImagePlay, Loader2, Pin, PinOff, Star, X } from "lucide-react";
import type { SheetSnapState } from "@/lib/lookup-sheet-state";
import { cn } from "@/lib/utils";
import { useVoiceAccent } from "@/lib/voice-store";
import { VocabIllustration } from "../atlas/vocab-illustration";
import { SpeakButton } from "../speak-button";

interface LookupPopoverHeaderProps {
  word: string; queriedForm?: string; grammarNote?: string; meaningFa?: string;
  phonetic?: string; pos?: string; hasAtlasImage?: boolean;
  isStarred: boolean; canStar: boolean; memLoading: boolean;
  isMobileSheet: boolean; sheetSnap?: SheetSnapState; onToggleSheetSnap?: () => void;
  sheetHandleProps?: Pick<ButtonHTMLAttributes<HTMLButtonElement>, "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel">;
  canDock?: boolean; isDocked?: boolean; onToggleDock?: () => void;
  wordPositionLabel?: string; backWord?: string;
  onGoBack?: () => void; onPrevWord?: () => void; onNextWord?: () => void;
  onToggleStar: () => void; onLoadMemoryImage: () => void; onClose: () => void;
}

/** هدر چسبان و فشرده پاپ‌آپ دیکشنری متون: دستگیرهٔ سوایپ موبایل، دکمهٔ پین دسکتاپ و اکشن‌های >= 40px */
export function LookupPopoverHeader({
  word, queriedForm, grammarNote, meaningFa, phonetic, pos, hasAtlasImage = false,
  isStarred, canStar, memLoading, isMobileSheet, sheetSnap = "peek", onToggleSheetSnap, sheetHandleProps,
  canDock = false, isDocked = false, onToggleDock,
  wordPositionLabel, backWord, onGoBack, onPrevWord, onNextWord,
  onToggleStar, onLoadMemoryImage, onClose,
}: LookupPopoverHeaderProps) {
  const [copied, setCopied] = useState(false);
  const { accent } = useVoiceAccent();
  const showSentenceNav = Boolean(wordPositionLabel || onPrevWord || onNextWord);
  const hasQueriedDiff = Boolean(queriedForm && queriedForm !== word);
  const accentLabel = accent === "uk" ? "UK" : "US";
  const hasIpaPhonetic = Boolean(phonetic && /[a-zA-Zəɪʊʌɔæɑːˈˌ/]/.test(phonetic));

  async function handleCopyWord() {
    try {
      await navigator.clipboard.writeText(meaningFa ? `${word} — ${meaningFa}` : word);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* noop */ }
  }

  return (
    <div className="sticky top-0 z-20 shrink-0 border-b border-border/60 bg-card/95 px-2.5 pt-1 pb-1 backdrop-blur-md sm:px-3 sm:pt-1.5 sm:pb-1.5">
      {isMobileSheet && (
        <button
          type="button" onClick={onToggleSheetSnap} aria-expanded={sheetSnap === "full"}
          aria-label={sheetSnap === "full" ? "کوچک کردن پنل واژه یا کشیدن برای بستن" : "باز کردن کامل پنل واژه یا کشیدن برای بستن"}
          className="group -mt-0.5 mb-1 flex min-h-7 w-full touch-none flex-col items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-grab active:cursor-grabbing"
          {...sheetHandleProps}
        >
          <span className="h-1.5 w-10 rounded-sm bg-muted-foreground/30 transition-colors group-hover:bg-primary/50" aria-hidden />
        </button>
      )}

      <div dir="ltr" className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <VocabIllustration word={word} meaningFa={meaningFa} size="xs" />
          <div className="min-w-0 flex-1 text-left">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <p className="font-en break-words text-[18px] font-black leading-6 text-primary">{word}</p>
              {hasQueriedDiff && (
                <span className="font-en rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-bold text-primary">
                  {queriedForm} → {word}
                </span>
              )}
            </div>
            {(phonetic || pos) && (
              <p className="font-en mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] leading-4 text-muted-foreground">
                {phonetic && <span className="break-all">{phonetic}</span>}
                {hasIpaPhonetic && <span className="rounded bg-muted px-1 text-[11px] font-bold text-foreground/70">{accentLabel}</span>}
                {phonetic && pos && <span aria-hidden>·</span>}
                {pos && <span className="font-semibold text-foreground/80">{pos}</span>}
              </p>
            )}
            {grammarNote && (
              <p dir="rtl" className="mt-0.5 text-left text-[11px] font-bold leading-4 text-amber-700 dark:text-amber-300">
                {grammarNote}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {!isMobileSheet && canDock && onToggleDock && (
            <button
              type="button" onClick={onToggleDock} aria-pressed={isDocked}
              aria-label={isDocked ? "لغو پین کردن کنار متن" : "پین کردن کنار متن"}
              title={isDocked ? "لغو پین کردن کنار متن" : "پین کردن کنار متن"}
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                isDocked ? "border-primary/45 bg-primary/12 text-primary hover:bg-primary/20" : "border-border/60 bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {isDocked ? <PinOff size={15} /> : <Pin size={15} />}
            </button>
          )}
          <button
            type="button" onClick={onClose} aria-label="بستن" title="بستن (Esc)"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="mt-1 flex items-center justify-between gap-1.5 border-t border-border/40 pt-1 sm:mt-1.5 sm:pt-1.5">
        <div className="flex items-center gap-1">
          <SpeakButton text={word} size="sm" showSlow />
          {canStar && (
            <button
              type="button" onClick={onToggleStar} aria-label={isStarred ? "حذف ستاره" : "ستاره‌دار کردن"} aria-pressed={isStarred}
              title={isStarred ? "حذف ستاره" : "نشان‌گذاری واژه"}
              className={cn(
                "flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-border/60 bg-muted/35 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                isStarred ? "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400" : "text-muted-foreground hover:text-amber-600",
              )}
            >
              <Star size={15} className={cn(isStarred && "fill-current star-pop")} />
            </button>
          )}
          <button
            type="button" onClick={() => void handleCopyWord()} aria-label="کپی واژه و معنی"
            title={copied ? "کپی شد" : meaningFa ? "کپی واژه و معنی" : "کپی واژه انگلیسی"}
            className="flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-border/60 bg-muted/35 text-muted-foreground transition-colors hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95"
          >
            {copied ? <Check size={15} className="text-emerald-600 dark:text-emerald-400" /> : <Copy size={14} />}
          </button>
        </div>

        <button
          type="button" onClick={onLoadMemoryImage} disabled={memLoading}
          data-mem-cta-mode={hasAtlasImage ? "secondary" : "primary"}
          aria-label={hasAtlasImage ? "تصویر جایگزین هوش مصنوعی" : "ساخت تصویر حافظه"}
          title={hasAtlasImage ? "ساخت تصویر جایگزین با هوش مصنوعی" : "ساخت تصویر آموزشی برای حفظ واژه"}
          className={cn(
            "inline-flex h-10 sm:h-9 shrink-0 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95 disabled:pointer-events-none disabled:opacity-50",
            hasAtlasImage ? "border-border/60 bg-muted/35 font-semibold text-muted-foreground hover:bg-muted hover:text-foreground" : "border-primary/30 bg-primary/10 font-black text-primary hover:bg-primary/20",
          )}
        >
          {memLoading ? <Loader2 size={13} className="animate-spin" /> : <ImagePlay size={13} />}
          <span>{hasAtlasImage ? "تصویر جایگزین" : "ساخت تصویر حافظه"}</span>
        </button>
      </div>

      {onGoBack && backWord && (
        <div className="mt-1 flex items-center justify-between gap-2 border-t border-border/40 pt-1">
          <button
            type="button" onClick={onGoBack} aria-label={`بازگشت به واژه قبلی ${backWord}`}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-primary/35 bg-primary/10 px-2.5 text-[11px] font-black text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95"
          >
            <ArrowRight size={13} className="shrink-0" aria-hidden />
            <span>بازگشت به</span>
            <span dir="ltr" className="font-en">{backWord}</span>
          </button>
          <span className="text-[11px] font-medium text-muted-foreground">پیمایش مرتبط</span>
        </div>
      )}

      {showSentenceNav && (
        <div dir="ltr" className="mt-1 flex items-center justify-between gap-2 border-t border-border/40 pt-1 sm:mt-1.5 sm:pt-1.5">
          <button
            type="button" dir="ltr" onClick={onPrevWord} disabled={!onPrevWord}
            aria-label="واژه قبلی در متن" title="واژه قبلی (←)"
            className="inline-flex min-h-7.5 sm:min-h-8 shrink-0 flex-row items-center gap-1 rounded-lg border border-border/70 bg-muted/40 px-2 text-[11px] font-bold text-foreground/85 whitespace-nowrap transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-35"
          >
            <ChevronLeft size={14} className="shrink-0" aria-hidden />
            <span dir="rtl">واژه قبلی</span>
          </button>
          {wordPositionLabel && (
            <span dir="rtl" className="truncate text-[11px] font-bold text-muted-foreground tabular-nums">
              واژه {wordPositionLabel} در این متن
            </span>
          )}
          <button
            type="button" dir="ltr" onClick={onNextWord} disabled={!onNextWord}
            aria-label="واژه بعدی در متن" title="واژه بعدی (→)"
            className="inline-flex min-h-7.5 sm:min-h-8 shrink-0 flex-row items-center gap-1 rounded-lg border border-border/70 bg-muted/40 px-2 text-[11px] font-bold text-foreground/85 whitespace-nowrap transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-35"
          >
            <span dir="rtl">واژه بعدی</span>
            <ChevronRight size={14} className="shrink-0" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
