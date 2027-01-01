"use client";

import { Clock, Home, PartyPopper, RotateCcw, Timer, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatInterval, RELEARN_MS, type SrsGrade } from "@/lib/srs-engine";
import type { SrsItem } from "@/lib/srs-store";
import type { ViewId } from "../app-header";
import type { FlashcardDirection } from "../flashcard/flashcard-prefs";
import type { UnifiedStudyCard } from "../flashcard/srs-session-engine";
import { UnifiedSrsCard } from "../flashcard/unified-srs-card";
import { HabitProgressBanner } from "../habit-progress-banner";
import { fa, formatSessionDuration } from "./review-engine";

export interface ReviewPlaySectionProps {
  current: UnifiedStudyCard;
  queue: readonly UnifiedStudyCard[];
  index: number;
  goodCount: number;
  hardCount?: number;
  againCount?: number;
  flipped: boolean;
  srsItem: SrsItem | undefined;
  snapshotNow: number;
  autoSpeak?: boolean;
  onToggleAutoSpeak?: () => void;
  isStarred?: boolean;
  onToggleStar?: () => void;
  cardDirection?: FlashcardDirection;
  typingInReverse?: boolean;
  canUndo?: boolean;
  onUndo?: () => void;
  onExit?: () => void;
  onToggleFlip: () => void;
  onAnswer: (grade: SrsGrade) => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSpeak?: () => void;
}

export function ReviewPlaySection({
  goodCount,
  hardCount = 0,
  againCount = 0,
  cardDirection = "en-fa",
  ...rest
}: ReviewPlaySectionProps) {
  return (
    <UnifiedSrsCard
      {...rest}
      knownCount={goodCount}
      hardCount={hardCount}
      againCount={againCount}
      cardDirection={cardDirection}
      intervalSuffix=" دیگر"
    />
  );
}

export function ReviewDoneSection({
  againCount,
  hardCount,
  goodCount,
  gradedCount,
  skippedCount = 0,
  elapsedMs,
  missedCount = 0,
  onRetryMissed,
  onBackToSetup,
  onNavigate,
}: {
  againCount: number;
  hardCount: number;
  goodCount: number;
  gradedCount: number;
  skippedCount?: number;
  elapsedMs: number;
  missedCount?: number;
  onRetryMissed?: () => void;
  onBackToSetup: () => void;
  onNavigate?: (v: string) => void;
}) {
  const successPct = gradedCount > 0 ? Math.round(((goodCount + hardCount) / gradedCount) * 100) : 0;
  const duration = formatSessionDuration(elapsedMs);

  return (
    <Card className="mx-auto max-w-xl border-primary/30 rise-in">
      <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <PartyPopper size={30} aria-hidden />
        </span>
        <h2 className="text-xl font-black">جلسهٔ مرور تمام شد!</h2>

        <div className="grid w-full grid-cols-3 gap-2">
          <div className="rounded-xl border border-destructive/25 bg-destructive/8 p-3">
            <p className="text-xl font-black tabular-nums text-destructive">{fa(againCount)}</p>
            <p className="text-[11px] text-muted-foreground">نمی‌دونم</p>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-3">
            <p className="text-xl font-black tabular-nums text-amber-600 dark:text-amber-400">{fa(hardCount)}</p>
            <p className="text-[11px] text-muted-foreground">سخت</p>
          </div>
          <div className="rounded-xl border border-primary/25 bg-primary/8 p-3">
            <p className="text-xl font-black tabular-nums text-primary">{fa(goodCount)}</p>
            <p className="text-[11px] text-muted-foreground">بلد بودم</p>
          </div>
        </div>

        <div className="relative h-28 w-28">
          <svg
            viewBox="0 0 120 120"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`درصد موفقیت جلسه: ${fa(successPct)}٪`}
          >
            <circle cx="60" cy="60" r="52" fill="none" strokeWidth="12" className="stroke-muted" />
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              strokeWidth="12"
              strokeLinecap="round"
              className="stroke-primary"
              strokeDasharray={`${(successPct / 100) * 326.7} 326.7`}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-2xl font-black tabular-nums">
            {fa(successPct)}٪
          </div>
        </div>
        <p className="-mt-2 text-[11px] tabular-nums text-muted-foreground">
          درصد موفقیت ({fa(gradedCount)} کارت پاسخ‌داده‌شده)
        </p>
        {skippedCount > 0 && (
          <p className="text-[11px] tabular-nums text-muted-foreground">
            {fa(skippedCount)} کارت بدون پاسخ رد شد و در آمار لحاظ نشده است.
          </p>
        )}
        <p className="flex items-center gap-1.5 text-[12px] tabular-nums text-muted-foreground">
          <Timer size={13} aria-hidden /> مدت جلسه: {duration}
        </p>

        {againCount > 0 && (
          <p className="flex w-full items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/8 p-3 text-right text-[11px] leading-5 text-muted-foreground">
            <Clock size={14} className="mt-0.5 shrink-0 text-amber-500" aria-hidden />
            <span>
              {fa(againCount)} کارتی که «نمی‌دونم» زدی {formatInterval(RELEARN_MS)} دیگر آمادهٔ مرورند — کمی بعد دوباره سر بزن!
            </span>
          </p>
        )}

        {missedCount > 0 && onRetryMissed && (
          <Button
            onClick={onRetryMissed}
            variant="outline"
            className="h-11 w-full max-w-xs gap-2 border-amber-500/50 bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 dark:text-amber-300"
          >
            <Zap size={16} aria-hidden /> مرور فوری {fa(missedCount)} کارت دشوار همین دور
          </Button>
        )}

        <HabitProgressBanner currentView="review" earnedPoints={gradedCount} onNavigate={onNavigate ? (v) => onNavigate(v as ViewId) : undefined} />
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={onBackToSetup} className="h-11 gap-2">
            <RotateCcw size={16} aria-hidden /> دور جدید
          </Button>
          <Button variant="outline" onClick={() => onNavigate?.("home")} className="h-11 gap-2">
            <Home size={16} aria-hidden /> بازگشت به جلد
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
