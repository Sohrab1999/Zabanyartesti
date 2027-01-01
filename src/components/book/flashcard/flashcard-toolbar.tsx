"use client";

import { CheckCircle2, LogOut, Star, Undo2, Volume2, VolumeX } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn, faNum } from "@/lib/utils";
import {
  FlashcardIllustrationToggle,
  type FlashcardImageMode,
} from "./flashcard-illustration-toggle";
import { VoiceSpeedPopover } from "../vocab/voice-speed-popover";

export { FlashcardGradeBar, type FlashcardGradeBarProps } from "./flashcard-grade-bar";

export interface FlashcardToolbarProps {
  index: number;
  total: number;
  knownCount: number;
  autoSpeak?: boolean;
  onToggleAutoSpeak?: () => void;
  isStarred?: boolean;
  onToggleStar?: () => void;
  canUndo?: boolean;
  onUndo?: () => void;
  onExit?: () => void;
  imgMode: FlashcardImageMode;
  onChangeImgMode: (mode: FlashcardImageMode) => void;
}

export function FlashcardToolbar({
  index,
  total,
  knownCount,
  autoSpeak,
  onToggleAutoSpeak,
  isStarred,
  onToggleStar,
  canUndo,
  onUndo,
  onExit,
  imgMode,
  onChangeImgMode,
}: FlashcardToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      {onExit && (
        <button
          type="button"
          onClick={onExit}
          title="خروج از جلسه و بازگشت به تنظیمات"
          aria-label="خروج از جلسه و بازگشت به تنظیمات"
          className="inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-border bg-card px-2.5 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9"
        >
          <LogOut size={13} aria-hidden />
          <span>خروج</span>
        </button>
      )}

      <Progress value={((index + 1) / Math.max(total, 1)) * 100} className="h-2 min-w-[72px] flex-1" />

      <div className="flex shrink-0 items-center gap-1.5 text-xs font-bold tabular-nums text-muted-foreground">
        <span>
          {faNum(index + 1)} / {faNum(total)}
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1 text-primary" title="تعداد پاسخ‌های بلد بودم">
          <CheckCircle2 size={12} aria-hidden />
          {faNum(knownCount)}
        </span>
      </div>

      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="واگرد آخرین کارت (Ctrl+Z)"
          aria-label="واگرد آخرین کارت"
          className={cn(
            "inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-bold transition-colors sm:min-h-9",
            canUndo
              ? "border-amber-500/45 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300"
              : "cursor-not-allowed border-border/60 bg-muted/40 text-muted-foreground/50",
          )}
        >
          <Undo2 size={13} aria-hidden />
          <span className="hidden sm:inline">واگرد</span>
        </button>
      )}

      {onToggleAutoSpeak && (
        <button
          type="button"
          onClick={onToggleAutoSpeak}
          aria-pressed={!!autoSpeak}
          title="پخش خودکار تلفظ با نمایش کارت"
          className={cn(
            "inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-bold transition-colors sm:min-h-9",
            autoSpeak
              ? "border-primary/40 bg-primary/12 text-primary shadow-xs"
              : "border-border bg-card text-muted-foreground hover:bg-muted",
          )}
        >
          {autoSpeak ? <Volume2 size={13} aria-hidden /> : <VolumeX size={13} aria-hidden />}
          <span className="hidden sm:inline">صدای خودکار</span>
        </button>
      )}

      <VoiceSpeedPopover compact className="min-h-10 sm:min-h-9" />

      {onToggleStar && (
        <button
          type="button"
          onClick={onToggleStar}
          aria-pressed={!!isStarred}
          title="نشان‌گذاری / ستاره‌دار کردن واژه (کلید F)"
          className={cn(
            "inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-bold transition-colors sm:min-h-9",
            isStarred
              ? "border-yellow-500/50 bg-yellow-500/15 text-yellow-600 dark:text-yellow-400"
              : "border-border bg-card text-muted-foreground hover:bg-muted",
          )}
        >
          <Star size={13} className={cn(isStarred && "fill-yellow-500 text-yellow-500")} aria-hidden />
          <span className="hidden sm:inline">{isStarred ? "ستاره‌دار" : "ستاره"}</span>
        </button>
      )}

      <FlashcardIllustrationToggle mode={imgMode} onChange={onChangeImgMode} />
    </div>
  );
}
