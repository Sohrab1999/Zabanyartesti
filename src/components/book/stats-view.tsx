"use client";

import { useMemo, useState } from "react";
import { Activity, AlertCircle, BarChart3, GitCompareArrows, RefreshCw, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useStatsDashboard } from "@/hooks/use-stats-dashboard";
import { openKpiDashboard } from "./stats/analytics-shared";
import { ActivityHeatmap } from "./activity-heatmap";
import { SrsStatsSection } from "./srs-stats-section";
import { ProgressCardGenerator } from "./progress-card-generator";
import { AccuracyChartCard } from "./stats/accuracy-chart";
import { CategoryChartCard } from "./stats/category-chart";
import { LeaderboardSection } from "./stats/leaderboard-section";
import { AchievementsSection, AttemptsHistorySection, TopMissesSection } from "./stats/achievements-history-section";
import { StatsKpiStrip } from "./stats/stats-kpi-strip";
import { StatsInsightsRow } from "./stats/stats-insights-row";
import { STATS_SECTION_TABS, deriveStatsInsights, type StatsSectionTab } from "./stats/stats-studio-helpers";
import type { ViewId } from "./app-header";

export function StatsView({ onNavigate }: { onNavigate?: (v: ViewId) => void }) {
  const {
    bookId, bookData, userName, chart, recent, leaderSort, setLeaderSort,
    topMisses, initialLoading, error, retry, achContext, unlocked,
    byCategory, totalMinutes, sortedLeaders, accuracy, streakCount, starredQCount,
  } = useStatsDashboard();

  const [tabState, setTabState] = useState<{ bookId: string | null; tab: StatsSectionTab }>({ bookId, tab: "all" });
  const [shareOpen, setShareOpen] = useState(false);

  const activeTab: StatsSectionTab = tabState.bookId === bookId ? tabState.tab : "all";
  const setActiveTab = (tab: StatsSectionTab) => setTabState({ bookId, tab });
  const insights = useMemo(() => deriveStatsInsights(byCategory, achContext), [byCategory, achContext]);
  const startQuiz = onNavigate ? () => onNavigate("quiz") : undefined;

  return (
    <div className="space-y-5">
      <header className="rise-in flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <BarChart3 size={20} className="text-primary" aria-hidden />
            آمار و نشان‌ها
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            کارنامه کامل یادگیری‌ات — روند آزمون‌ها، مرور فاصله‌دار و پیشرفت واژگان در یک نگاه.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setShareOpen((v) => !v)} aria-expanded={shareOpen} className="min-h-9 gap-1.5 rounded-lg text-xs font-semibold">
            <Share2 size={14} aria-hidden /> کارت پیشرفت
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={openKpiDashboard} className="min-h-9 gap-1.5 rounded-lg border-emerald-500/35 bg-emerald-500/10 text-xs font-semibold text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300">
            <Activity size={14} aria-hidden /> سلامت بازی‌ها
          </Button>
          {onNavigate && (
            <Button type="button" variant="outline" size="sm" onClick={() => onNavigate("compare")} className="min-h-9 gap-1.5 rounded-lg text-xs font-semibold">
              <GitCompareArrows size={14} className="text-primary" aria-hidden /> مقایسه پایه‌ها
            </Button>
          )}
        </div>
      </header>

      {shareOpen && <ProgressCardGenerator activeVocabTotal={bookData?.vocab.all.length ?? null} />}

      {initialLoading ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-busy="true" aria-label="در حال بارگذاری کارنامه">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 w-1/2 rounded bg-muted" />
                <div className="mt-3 h-6 w-2/3 rounded bg-muted" />
                <div className="mt-2 h-3 w-3/4 rounded bg-muted" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <>
          {error && (
            <Card className="border-rose-500/30 bg-rose-500/5">
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
                <span className="flex items-center gap-2 font-semibold text-rose-700 dark:text-rose-300">
                  <AlertCircle size={16} aria-hidden /> {error}
                </span>
                <Button type="button" size="sm" variant="outline" onClick={retry} className="min-h-9 gap-1.5 rounded-lg">
                  <RefreshCw size={14} aria-hidden /> تلاش مجدد
                </Button>
              </CardContent>
            </Card>
          )}

          <StatsKpiStrip
            achContext={achContext} accuracy={accuracy} streakCount={streakCount}
            vocabTotal={bookData?.vocab.all.length ?? 0} unlocked={unlocked}
            starredQCount={starredQCount} sortedLeaders={sortedLeaders} userName={userName}
          />
          <StatsInsightsRow insights={insights} onNavigate={onNavigate} onJumpToBadges={() => setActiveTab("badges")} />

          <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto snap-x snap-mandatory rounded-xl border bg-card/70 p-1.5" role="tablist" aria-label="بخش‌های کارنامه تحلیلی">
            {STATS_SECTION_TABS.map((tab) => (
              <button
                key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "min-h-9 shrink-0 snap-start whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  activeTab === tab.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {(activeTab === "all" || activeTab === "charts") && (
            <>
              <ActivityHeatmap />
              <section className="grid gap-3 lg:grid-cols-5">
                <AccuracyChartCard chart={chart} onStartQuiz={startQuiz} />
                <CategoryChartCard byCategory={byCategory} onStartQuiz={startQuiz} />
              </section>
            </>
          )}
          {(activeTab === "all" || activeTab === "badges") && (
            <>
              <LeaderboardSection sortedLeaders={sortedLeaders} leaderSort={leaderSort} setLeaderSort={setLeaderSort} userName={userName} />
              <AchievementsSection achContext={achContext} unlocked={unlocked} />
            </>
          )}
          {(activeTab === "all" || activeTab === "srs") && (
            <>
              <TopMissesSection topMisses={topMisses} onNavigate={onNavigate} />
              <SrsStatsSection onNavigate={(v) => onNavigate?.(v as ViewId)} />
            </>
          )}
          {(activeTab === "all" || activeTab === "history") && <AttemptsHistorySection recent={recent} totalMinutes={totalMinutes} onStartQuiz={startQuiz} />}
        </>
      )}
    </div>
  );
}
