"use client";

import { ArrowLeft, Award, GitCompareArrows, Play, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { setPracticeIntent } from "@/lib/practice-intent";
import { setViewIntent } from "@/lib/view-intent";
import { faNum } from "@/lib/utils";
import type { ViewId } from "../app-header";
import { resolveFocusCategoryRoute, type StatsInsights } from "./stats-studio-helpers";

export interface StatsInsightsRowProps {
  insights: StatsInsights;
  onNavigate?: (v: ViewId) => void;
  onJumpToBadges?: () => void;
}

export function StatsInsightsRow({ insights, onNavigate, onJumpToBadges }: StatsInsightsRowProps) {
  if (!insights.weakestCategory && !insights.nextAchievement) return null;

  const handleFocusPractice = () => {
    if (!insights.weakestCategory || !onNavigate) return;
    const route = resolveFocusCategoryRoute(insights.weakestCategory.category);
    if (route.quizIntent) setViewIntent({ view: "quiz", ...route.quizIntent });
    if (route.practiceTab) setPracticeIntent({ tab: route.practiceTab, starredOnly: false, weakOnly: true });
    onNavigate(route.target);
  };

  return (
    <section className="grid gap-3 md:grid-cols-2" aria-label="بینش هوشمند کارنامه">
      {insights.weakestCategory ? (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                <Target size={15} className="shrink-0" aria-hidden />
                پیشنهاد تمرکز: {insights.weakestCategory.category}
              </p>
              <p className="text-[11px] leading-5 tabular-nums text-muted-foreground">
                میانگین دقت در این بخش {faNum(insights.weakestCategory.accuracy)}٪ است — با یک دور تمرین هدفمند تقویتش کن.
              </p>
            </div>
            {onNavigate && (
              <Button type="button" size="sm" variant="outline" onClick={handleFocusPractice} className="min-h-9 shrink-0 gap-1.5 rounded-lg text-xs font-semibold focus-visible:ring-2 focus-visible:ring-primary">
                <Play size={13} aria-hidden />
                شروع تمرین
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border/80 bg-card/60">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <GitCompareArrows size={15} className="shrink-0 text-primary" aria-hidden />
                آمارت را میان کتاب‌ها بسنج
              </p>
              <p className="text-[11px] leading-5 text-muted-foreground">
                پس از اولین آزمون، تحلیل نقاط ضعف و روند پیشرفت هر بخش اینجا نمایش داده می‌شود.
              </p>
            </div>
            {onNavigate && (
              <Button type="button" size="sm" variant="outline" onClick={() => onNavigate("quiz")} className="min-h-9 shrink-0 gap-1.5 rounded-lg text-xs font-semibold focus-visible:ring-2 focus-visible:ring-primary">
                <Play size={13} aria-hidden />
                شروع اولین آزمون
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {insights.nextAchievement && (
        <Card className="border-primary/25 bg-primary/5">
          <CardContent className="space-y-2.5 p-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-bold text-primary">
                <Award size={15} className="shrink-0" aria-hidden />
                نشان بعدی: {insights.nextAchievement.title}
              </span>
              <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                {faNum(insights.nextAchievement.cur)} از {faNum(insights.nextAchievement.max)}
              </span>
            </div>
            <Progress value={insights.nextAchievement.pct} className="h-1.5" />
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] leading-4 text-muted-foreground">{insights.nextAchievement.desc}</p>
              {onJumpToBadges && (
                <button type="button" onClick={onJumpToBadges} className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  همه نشان‌ها
                  <ArrowLeft size={12} aria-hidden />
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
