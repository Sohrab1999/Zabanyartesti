"use client";

import { Activity, ArrowUpLeft, ShieldCheck, Trophy } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { OPEN_KPI_EVENT } from "@/lib/kpi-events";
import { KpiMetricsBody, KpiStatusState } from "./kpi/kpi-sections";
import { KpiToolbar } from "./kpi/kpi-toolbar";
import { useKpiDashboard } from "./kpi/use-kpi-dashboard";

export { OPEN_KPI_EVENT };

export function KpiDashboard() {
  const vm = useKpiDashboard();

  return (
    <Dialog open={vm.open} onOpenChange={vm.handleOpenChange}>
      <DialogContent
        className="max-w-2xl max-h-[90dvh] gap-4 overflow-y-auto rounded-3xl p-5 sm:p-6"
        dir="rtl"
      >
        <DialogHeader className="text-right">
          <DialogTitle className="flex items-center gap-2 text-lg font-black">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              aria-hidden
            >
              <Activity size={19} />
            </span>
            داشبورد سلامت بازی‌ها
          </DialogTitle>
          <DialogDescription className="text-[12.5px] leading-6">
            نمای معلم و خانواده برای پیگیری روند تمرین روزانه، نرخ رهاکردن و درس‌های نیازمند مرور
          </DialogDescription>
        </DialogHeader>

        <KpiToolbar
          days={vm.days}
          scope={vm.effectiveScope}
          activeBookLabel={vm.activeBookLabel}
          status={vm.status}
          canExport={vm.canExport}
          copied={vm.copied}
          onSelectDays={vm.handleSelectDays}
          onSelectScope={vm.handleSelectScope}
          onRefresh={vm.handleRefresh}
          onCopySummary={vm.handleCopySummary}
          onDownloadCsv={vm.handleDownloadCsv}
        />

        {vm.status === "loading" && !vm.data ? (
          <KpiStatusState mode="loading" />
        ) : vm.status === "error" ? (
          <KpiStatusState mode="error" onRetry={vm.handleRefresh} />
        ) : vm.data && vm.data.k1.totalStarts === 0 ? (
          <KpiStatusState
            mode="empty"
            isBookFiltered={vm.isBookFiltered}
            activeBookLabel={vm.activeBookLabel}
            onGoToGames={vm.handleGoToGames}
            onShowAllBooks={() => vm.handleSelectScope("all")}
          />
        ) : vm.data ? (
          <KpiMetricsBody
            k={vm.data}
            onPracticeLesson={vm.handlePracticeLesson}
            onLaunchGame={vm.handleLaunchGame}
            onOpenLeaderboard={vm.handleOpenLeaderboard}
          />
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[11px] text-muted-foreground">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={13} className="text-emerald-600 dark:text-emerald-400" aria-hidden />
              بدون دادهٔ شخصی — فقط شمارش بی‌نام رُندها
            </span>
            {vm.data && (
              <span className="tabular-nums">
                · آخرین محاسبه:{" "}
                {new Date(vm.data.generatedAt).toLocaleTimeString("fa-IR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={vm.handleOpenLeaderboard}
            className="min-h-9 gap-1.5 rounded-lg px-2.5 text-xs font-bold text-primary"
          >
            <Trophy size={13} className="text-amber-500" aria-hidden />
            رده‌بندی هفتگی
            <ArrowUpLeft size={13} aria-hidden />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default KpiDashboard;
