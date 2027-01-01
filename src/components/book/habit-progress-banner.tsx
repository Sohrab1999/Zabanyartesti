"use client";

import { ArrowLeft, CheckCircle2, Flame, ShieldCheck, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useDailyGoal } from "@/lib/goal-store";
import { useStreak } from "@/lib/streak-store";
import { faNum } from "@/lib/utils";
import type { ViewId } from "./app-header";
import { actionCopy } from "./next-action/next-action-copy";
import { applyNextActionNavigation, useNextActionQueue } from "./next-action/use-next-action-queue";

/**
 * بنر حلقهٔ بازخورد پس از اتمام جلسه (آزمون / مرور SRS / فلش‌کارت / مطالعهٔ متن).
 * امتیاز ثبت‌شده، پیشرفت هدف روزانه، نجات زنجیره با محافظ یخ و گام بعدی غیرتکراری را نشان می‌دهد.
 */
export function HabitProgressBanner({
  currentView,
  earnedPoints,
  onNavigate,
}: {
  currentView: "quiz" | "review" | "flashcards" | "texts";
  earnedPoints?: number;
  onNavigate?: (v: ViewId) => void;
}) {
  const goal = useDailyGoal();
  const streak = useStreak();
  const { queue } = useNextActionQueue(1);

  const nextAction =
    queue.find((a) => a.target !== currentView && a.id !== "welcome") ??
    queue.find((a) => a.id !== "welcome") ??
    null;
  const nextCopy = nextAction ? actionCopy(nextAction) : null;
  const goalDone = goal.todayPoints >= goal.goal;
  const remaining = Math.max(0, goal.goal - goal.todayPoints);
  const pointsDelta = typeof earnedPoints === "number" && earnedPoints > 0 ? Math.floor(earnedPoints) : 0;

  return (
    <Card className="w-full border-primary/25 bg-card text-right no-print">
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {pointsDelta > 0 && (
              <>
                <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  +{faNum(pointsDelta)} امتیاز ثبت شد
                </span>
                <span className="text-muted-foreground" aria-hidden="true">·</span>
              </>
            )}
            <span className="inline-flex items-center gap-1.5 font-bold text-foreground">
              {goalDone ? (
                <CheckCircle2 size={15} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <Target size={15} className="text-primary" aria-hidden="true" />
              )}
              {goalDone
                ? "هدف امروز کامل شد"
                : `هدف امروز: ${faNum(goal.todayPoints)} از ${faNum(goal.goal)} امتیاز`}
            </span>
            <span className="text-muted-foreground" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-bold text-orange-600 dark:text-orange-400 tabular-nums">
              <Flame size={13} aria-hidden="true" />
              {streak.isDoneToday
                ? `زنجیرهٔ ${faNum(Math.max(1, streak.effectiveCount))} روزه‌ات امروز امن شد`
                : `${faNum(remaining)} امتیاز تا تثبیت زنجیره`}
            </span>
          </div>
          <span className="text-[11px] font-bold text-muted-foreground tabular-nums">
            {faNum(goal.pct)}٪
          </span>
        </div>

        <Progress value={goal.pct} className="h-2" />

        {streak.savedByFreezeToday && (
          <p role="status" className="flex items-center gap-1.5 text-[11.5px] font-medium text-sky-700 dark:text-sky-300">
            <ShieldCheck size={14} className="shrink-0" aria-hidden="true" />
            <span>
              محافظ یخ امروز زنجیرهٔ {faNum(Math.max(1, streak.effectiveCount))} روزه‌ات را نجات داد.
            </span>
          </p>
        )}

        {onNavigate && nextAction && nextCopy && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <p className="min-w-0 flex-1 text-xs leading-relaxed text-muted-foreground sm:truncate">
              قدم پیشنهادی بعدی: <strong className="font-bold text-foreground">{nextCopy.title}</strong>
              <span className="mr-1.5 whitespace-nowrap tabular-nums">· ~{faNum(nextAction.estimatedMinutes)} دقیقه</span>
            </p>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => applyNextActionNavigation(nextAction, nextAction.target, true, onNavigate)}
              className="min-h-10 gap-1.5 px-4 text-xs font-bold"
            >
              {nextCopy.cta}
              <ArrowLeft size={14} aria-hidden="true" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
