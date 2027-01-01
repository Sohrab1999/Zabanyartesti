"use client";

import { ArrowLeft, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, faNum } from "@/lib/utils";
import type { useDailyGoal } from "@/lib/goal-store";
import type { StreakStatus } from "@/lib/streak-store";
import type { ViewId } from "../../app-header";
import { ACTION_META, actionCopy, DOMAIN_STYLES } from "../../next-action/next-action-copy";
import { applyNextActionNavigation, type useNextActionQueue } from "../../next-action/use-next-action-queue";
import { QueuePreviewBar } from "./queue-preview-bar";
import { StreakStatusStrip } from "./streak-status-strip";
import { TodayGoalRing } from "./today-goal-ring";
import { TodayMissionStrip } from "./today-mission-strip";

/**
 * «مرکز فرماندهی امروز» (TodayCommandHub) — نقطهٔ کانونی واحد صفحهٔ خانه.
 * ترکیب نوار زنجیره، کارت اقدام #۱، نوار تعاملی صف (#۲ و #۳)، حلقهٔ لمسی هدف روزانه و چک‌لیست ۳ گامی.
 */
export function TodayCommandHub({
  bookId,
  daily,
  streak,
  quizDoneToday,
  queueState,
  onNavigate,
}: {
  bookId?: string | null;
  daily: ReturnType<typeof useDailyGoal>;
  streak: StreakStatus;
  quizDoneToday: boolean;
  queueState: ReturnType<typeof useNextActionQueue>;
  onNavigate: (v: ViewId) => void;
}) {
  const { queue, action, canSnooze, hasSnoozed, snoozeCurrent, resetSnooze } = queueState;

  const meta = ACTION_META[action.id];
  const copy = actionCopy(action);
  const secondary = copy.secondary;
  const Icon = meta.icon;
  const style = DOMAIN_STYLES[meta.domain];
  const upcoming = queue.slice(1, 3);

  const go = (target: ViewId, isPrimary = false) =>
    applyNextActionNavigation(action, target, isPrimary, onNavigate);

  return (
    <Card className="rise-in overflow-hidden border-primary/25 bg-card shadow-sm">
      <CardContent className="space-y-4 p-4 sm:p-5">
        <StreakStatusStrip streak={streak} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start lg:gap-6">
          <section
            aria-labelledby="command-hub-action-heading"
            className={cn("flex flex-col justify-between gap-3.5 rounded-xl border p-4 transition-colors", style.card)}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", style.chip)}
                aria-hidden="true"
              >
                <Icon size={19} />
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <h2
                  id="command-hub-action-heading"
                  className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-bold sm:text-[15px]"
                >
                  <span>{copy.title}</span>
                  <span className="text-[11.5px] font-medium text-muted-foreground tabular-nums">
                    · ~{faNum(action.estimatedMinutes)} دقیقه
                  </span>
                  {action.id === "assignment" && action.overdue && (
                    <span className="text-[11px] font-bold text-red-600 dark:text-red-400">· مهلت گذشته</span>
                  )}
                </h2>
                <p className="text-xs leading-5 text-muted-foreground">{copy.reason}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <Button onClick={() => go(action.target, true)} className="min-h-10 flex-1 gap-2 px-5 font-bold sm:flex-none">
                {copy.cta}
                <ArrowLeft size={16} />
              </Button>
              {canSnooze && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={snoozeCurrent}
                  className="min-h-10 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                  title="مشاهدهٔ پیشنهاد بعدی در صف"
                >
                  <RotateCw size={13} />
                  بعدی
                </Button>
              )}
              {secondary && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => go(secondary.target)}
                  className="min-h-10 px-3 text-xs font-bold text-muted-foreground hover:text-foreground"
                >
                  {secondary.label}
                </Button>
              )}
            </div>

            <QueuePreviewBar
              upcoming={upcoming}
              hasSnoozed={hasSnoozed}
              onResetSnooze={resetSnooze}
              onNavigate={onNavigate}
            />
          </section>

          <div className="border-t border-border/60 pt-3 lg:border-r lg:border-t-0 lg:pr-5 lg:pt-0">
            <TodayGoalRing daily={daily} compact suppressGoalEcho={action.id === "daily-goal"} />
          </div>
        </div>

        <TodayMissionStrip
          bookId={bookId}
          todayWordsCount={daily.todayCount}
          quizDoneToday={quizDoneToday}
          onNavigate={onNavigate}
        />
      </CardContent>
    </Card>
  );
}
