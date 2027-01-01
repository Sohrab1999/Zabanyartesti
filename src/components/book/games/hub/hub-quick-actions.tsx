"use client";

import { Activity, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { openKpiDashboard } from "@/lib/kpi-events";
import { requestRewardsTab } from "@/lib/nav-store";

export { openKpiDashboard };

interface HubQuickActionsProps {
  onOpenLeaderboard?: () => void;
}

/**
 * ابزارهای فرعی گوشهٔ هدر آزمایشگاه — آرام و جدا از Primary CTA شروع بازی دانش‌آموز.
 */
export function HubQuickActions({ onOpenLeaderboard }: HubQuickActionsProps) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={() => (onOpenLeaderboard ? onOpenLeaderboard() : requestRewardsTab("games"))}
        className="h-9 gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <Trophy size={14} className="text-amber-600 dark:text-amber-400" aria-hidden />
        رده‌بندی
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={openKpiDashboard}
        title="داشبورد سلامت و اثر یادگیری بازی‌ها (نمای معلم و خانواده)"
        aria-label="سلامت بازی‌ها — نمای معلم و خانواده"
        className="h-9 gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <Activity size={14} className="text-emerald-600 dark:text-emerald-400" aria-hidden />
        سلامت بازی‌ها
      </Button>
    </div>
  );
}
