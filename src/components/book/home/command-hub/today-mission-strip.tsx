"use client";

import { useSyncExternalStore } from "react";
import { CheckCircle2, ClipboardList, FileText, Layers } from "lucide-react";
import { useLocalDay } from "@/lib/local-day";
import { setPracticeIntent } from "@/lib/practice-intent";
import { getTodayReview, useSRSData } from "@/lib/srs-store";
import { setViewIntent } from "@/lib/view-intent";
import { cn } from "@/lib/utils";
import type { ViewId } from "../../app-header";
import {
  computeDailyMissionState,
  hasReadTextToday,
  subscribeDailyTextRead,
  type DailyMissionStep,
} from "../daily-mission-logic";

const emptySubscribe = () => () => {};
const STEP_ICONS = { vocab: Layers, texts: FileText, quiz: ClipboardList } as const;
const SHORT_TITLES = {
  vocab: "مرور ۵ واژه",
  texts: "خواندن ۱ متن",
  quiz: "آزمون یا چالش",
} as const;

/**
 * نوار فشردهٔ چک‌لیست ۳ گامی درون «مرکز فرماندهی امروز».
 * بدون دکمهٔ Primary رقیب و با اتصال زنده به SRS، مطالعهٔ واقعی متن و نوبت آزمون/چالش.
 */
export function TodayMissionStrip({
  bookId,
  todayWordsCount,
  quizDoneToday,
  onNavigate,
}: {
  bookId?: string | null;
  todayWordsCount: number;
  quizDoneToday: boolean;
  onNavigate: (v: ViewId) => void;
}) {
  useLocalDay();
  useSRSData();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const textReadToday = useSyncExternalStore(
    subscribeDailyTextRead,
    () => hasReadTextToday(bookId),
    () => false,
  );
  const srsToday = mounted ? getTodayReview().done : 0;

  const mission = computeDailyMissionState({
    todayWordsCount,
    srsDoneToday: srsToday,
    textReadToday,
    quizDoneToday,
  });

  const handleStep = (step: DailyMissionStep) => {
    if (step.id === "vocab") {
      setPracticeIntent({ tab: "cards", starredOnly: false, weakOnly: false });
    } else if (step.id === "quiz") {
      setViewIntent({ view: "quiz", action: "daily" });
    }
    onNavigate(step.targetView);
  };

  return (
    <div className="grid grid-cols-3 gap-1.5 border-t border-border/60 pt-3 sm:gap-2">
      {mission.steps.map((step) => {
        const Icon = STEP_ICONS[step.id];
        const isNext = mission.nextStep?.id === step.id;
        return (
          <button
            key={step.id}
            type="button"
            onClick={() => handleStep(step)}
            className={cn(
              "flex min-h-11 flex-col items-start gap-1.5 rounded-xl border px-2.5 py-2 text-right transition-colors sm:flex-row sm:items-center sm:gap-2.5 sm:px-3",
              step.done
                ? "border-primary/30 bg-primary/8 text-foreground"
                : isNext
                  ? "border-primary/45 bg-card hover:bg-muted/40"
                  : "border-border/60 bg-background/60 hover:bg-muted/40",
            )}
          >
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg sm:h-7 sm:w-7",
                step.done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
              )}
              aria-hidden="true"
            >
              {step.done ? <CheckCircle2 size={13} /> : <Icon size={13} />}
            </span>
            <span className="min-w-0 w-full flex-1">
              <span className="block truncate text-[11px] font-bold text-foreground sm:text-xs">{SHORT_TITLES[step.id]}</span>
              <span className="block truncate text-[11px] text-muted-foreground tabular-nums">
                {step.progressLabel}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
