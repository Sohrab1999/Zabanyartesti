"use client";

import { Flame, PartyPopper, RotateCcw, Timer, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { SrsGrade } from "@/lib/srs-engine";
import type { SrsItem } from "@/lib/srs-store";
import { faNum } from "@/lib/utils";
import type { ViewId } from "../app-header";
import { HabitProgressBanner } from "../habit-progress-banner";
import { formatSessionDuration } from "../review/review-engine";
import type { FlashcardDirection } from "./flashcard-prefs";
import type { UnifiedStudyCard } from "./srs-session-engine";
import { UnifiedSrsCard } from "./unified-srs-card";

export interface FlashcardDoneProps {
  deckSize: number;
  gradedCount?: number;
  skippedCount?: number;
  knownCount: number;
  hardCount: number;
  reviewCount: number;
  elapsedMs?: number;
  missedCount?: number;
  onRetryMissed?: () => void;
  onRestart: () => void;
  onSetup: () => void;
  onNavigate?: (v: ViewId) => void;
}

export function FlashcardDoneCard({
  deckSize,
  gradedCount,
  skippedCount = 0,
  knownCount,
  hardCount,
  reviewCount,
  elapsedMs = 0,
  missedCount = 0,
  onRetryMissed,
  onRestart,
  onSetup,
  onNavigate,
}: FlashcardDoneProps) {
  const denom = gradedCount ?? deckSize;
  const pct = denom > 0 ? Math.round(((knownCount + hardCount) / denom) * 100) : 0;
  const duration = elapsedMs > 0 ? formatSessionDuration(elapsedMs) : null;

  return (
    <Card className="mx-auto max-w-xl rise-in border-primary/30 md:max-w-2xl">
      <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <PartyPopper size={30} aria-hidden />
        </span>
        <h2 className="text-xl font-black">دور تمام شد!</h2>
        <p className="text-sm tabular-nums text-muted-foreground">
          {faNum(knownCount)} بلد بودی · {faNum(hardCount)} سخت زدی · {faNum(reviewCount)} برای مرور علامت خورد.
        </p>
        {skippedCount > 0 && (
          <p className="text-[12px] tabular-nums text-muted-foreground">
            {faNum(skippedCount)} کارت بدون ثبت نمره رد شد و در درصد موفقیت لحاظ نشده است.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs">
          <span className="flex items-center gap-1.5 font-bold text-orange-600 dark:text-orange-400">
            <Flame size={14} aria-hidden />
            زنجیره یادگیری امروز فعال شد
          </span>
          {duration && (
            <span className="flex items-center gap-1.5 tabular-nums text-muted-foreground">
              <Timer size={13} aria-hidden />
              مدت جلسه: {duration}
            </span>
          )}
        </div>
        <div className="relative h-28 w-28">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={`درصد موفقیت: ${faNum(pct)}٪`}>
            <circle cx="60" cy="60" r="52" fill="none" strokeWidth="12" className="stroke-muted" />
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              strokeWidth="12"
              strokeLinecap="round"
              className="stroke-primary"
              strokeDasharray={`${(pct / 100) * 326.7} 326.7`}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-2xl font-black tabular-nums">
            {faNum(pct)}٪
          </div>
        </div>
        {missedCount > 0 && onRetryMissed && (
          <Button
            onClick={onRetryMissed}
            variant="outline"
            className="h-11 w-full max-w-xs gap-2 border-amber-500/50 bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 dark:text-amber-300"
          >
            <Zap size={16} aria-hidden /> مرور فوری {faNum(missedCount)} کارت دشوار همین دور
          </Button>
        )}
        <HabitProgressBanner currentView="flashcards" earnedPoints={denom} onNavigate={onNavigate} />
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={onRestart} className="gap-2">
            <RotateCcw size={16} aria-hidden /> دور جدید
          </Button>
          <Button variant="outline" onClick={onSetup}>
            تغییر درس
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export interface FlashcardPlayDeckProps {
  current: UnifiedStudyCard;
  queue: readonly UnifiedStudyCard[];
  index: number;
  knownCount: number;
  hardCount?: number;
  reviewCount?: number;
  flipped: boolean;
  snapshotNow: number;
  onToggleFlip: () => void;
  isStarred: boolean;
  onToggleStar?: () => void;
  autoSpeak?: boolean;
  onToggleAutoSpeak?: () => void;
  cardDirection?: FlashcardDirection;
  typingInReverse?: boolean;
  srsItem: SrsItem | undefined;
  canUndo?: boolean;
  onUndo?: () => void;
  onExit?: () => void;
  onAnswer: (grade: SrsGrade) => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSpeak?: () => void;
}

export function FlashcardPlayDeck({
  hardCount = 0,
  reviewCount = 0,
  cardDirection = "en-fa",
  ...rest
}: FlashcardPlayDeckProps) {
  return (
    <UnifiedSrsCard
      {...rest}
      hardCount={hardCount}
      againCount={reviewCount}
      cardDirection={cardDirection}
    />
  );
}
