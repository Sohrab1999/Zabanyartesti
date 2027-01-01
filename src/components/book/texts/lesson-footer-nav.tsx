"use client";

import {
  BookMarked,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Layers,
  MessagesSquare,
  Mic,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDailyGoal } from "@/lib/goal-store";
import { HabitProgressBanner } from "../habit-progress-banner";
import type { ViewId } from "../shell/nav-config";

export interface LessonFooterNavProps {
  currentLessonLabel?: string;
  onPrevLesson?: () => void;
  onNextLesson?: () => void;
  crossTabLabel?: string;
  crossTabKind?: "conversation" | "reading";
  onSwitchCrossTab?: () => void;
  onNavigate?: (view: ViewId) => void;
  showNextSteps?: boolean;
}

export function LessonFooterNav({
  currentLessonLabel,
  onPrevLesson,
  onNextLesson,
  crossTabLabel,
  crossTabKind,
  onSwitchCrossTab,
  onNavigate,
  showNextSteps = true,
}: LessonFooterNavProps) {
  const daily = useDailyGoal();
  if (!onPrevLesson && !onNextLesson && !onSwitchCrossTab && !onNavigate) return null;
  const CrossIcon = crossTabKind === "reading" ? BookMarked : MessagesSquare;

  return (
    <div className="space-y-3 border-t pt-4">
      {(onPrevLesson || onNextLesson || onSwitchCrossTab) && (
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!onPrevLesson}
            onClick={onPrevLesson}
            className="order-1 min-h-10 justify-center gap-1.5 whitespace-nowrap text-xs font-bold sm:min-h-9"
          >
            <ChevronRight size={15} /> درس قبلی
          </Button>
          {onSwitchCrossTab && crossTabLabel && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onSwitchCrossTab}
              className="order-3 col-span-2 min-h-10 justify-center gap-1.5 whitespace-nowrap text-xs font-black text-primary sm:order-2 sm:col-span-1 sm:min-h-9"
            >
              <CrossIcon size={14} /> {crossTabLabel}
              {currentLessonLabel ? ` (${currentLessonLabel})` : ""}
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!onNextLesson}
            onClick={onNextLesson}
            className="order-2 min-h-10 justify-center gap-1.5 whitespace-nowrap text-xs font-bold sm:order-3 sm:min-h-9"
          >
            درس بعدی <ChevronLeft size={15} />
          </Button>
        </div>
      )}

      {onNavigate && showNextSteps && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/35 px-3 py-2.5">
          <span className="text-[11.5px] font-bold text-muted-foreground">
            گام بعدی یادگیری{currentLessonLabel ? ` (${currentLessonLabel})` : ""}:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigate("flashcards")}
              className="h-8 gap-1.5 whitespace-nowrap rounded-lg bg-card text-[11.5px] font-bold"
            >
              <Layers size={13} className="text-primary" /> فلش‌کارت
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigate("quiz")}
              className="h-8 gap-1.5 whitespace-nowrap rounded-lg bg-card text-[11.5px] font-bold"
            >
              <ClipboardCheck size={13} className="text-primary" /> آزمون
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigate("speaking")}
              className="h-8 gap-1.5 whitespace-nowrap rounded-lg bg-card text-[11.5px] font-bold"
            >
              <Mic size={13} className="text-primary" /> سایه‌خوانی
            </Button>
          </div>
        </div>
      )}
      {onNavigate && daily.todayTexts > 0 && (
        <HabitProgressBanner currentView="texts" earnedPoints={2} onNavigate={onNavigate} />
      )}
    </div>
  );
}
