"use client";

import { Flag, PlayCircle, Target, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { PlayableGameKey } from "@/lib/games-catalog";
import type { KpiPracticeTarget } from "./kpi-action-helpers";
import { KpiDailyChart, KpiLevelBreakdown } from "./kpi-charts";
import { KpiGameList } from "./kpi-game-list";
import { fmtDuration, type KpiResponse } from "./kpi-helpers";

export { KpiStatusState } from "./kpi-status-state";

function StatCard({
  icon,
  tile,
  value,
  label,
  hint,
}: {
  icon: React.ReactNode;
  tile: string;
  value: string;
  label: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border bg-card/60 p-3.5 transition-shadow hover:shadow-sm">
      <div className="flex items-center gap-2">
        <span
          className={cn("flex h-7 w-7 items-center justify-center rounded-lg", tile)}
          aria-hidden
        >
          {icon}
        </span>
        <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
      </div>
      <p className="mt-2 text-xl font-black leading-none tabular-nums">{value}</p>
      {hint && <p className="mt-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">{hint}</p>}
    </div>
  );
}

export function KpiMetricsBody({
  k,
  onPracticeLesson,
  onLaunchGame,
  onOpenLeaderboard,
}: {
  k: KpiResponse;
  onPracticeLesson?: (target: KpiPracticeTarget) => void;
  onLaunchGame?: (game: PlayableGameKey) => void;
  onOpenLeaderboard?: () => void;
}) {
  const abandonPct = k.k2.abandonRatio !== null ? Math.round(k.k2.abandonRatio * 100) : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          icon={<PlayCircle size={17} />}
          tile="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
          value={faNum(k.k1.totalStarts)}
          label="شروع دور"
        />
        <StatCard
          icon={<Flag size={17} />}
          tile={
            abandonPct !== null && abandonPct <= 20
              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
          }
          value={abandonPct !== null ? `${faNum(abandonPct)}٪` : "—"}
          label="نرخ رهاکردن"
          hint={abandonPct !== null && abandonPct > 20 ? "بالاتر از هدف ۲۰٪" : undefined}
        />
        <StatCard
          icon={<Timer size={17} />}
          tile="bg-teal-500/15 text-teal-700 dark:text-teal-300"
          value={k.k2.medianDurationSec !== null ? fmtDuration(k.k2.medianDurationSec) : "—"}
          label="میانهٔ مدت دور"
        />
        <StatCard
          icon={<Target size={17} />}
          tile="bg-amber-500/15 text-amber-700 dark:text-amber-300"
          value={faNum(k.k3.wrongSum)}
          label="خطاهای ثبت‌شده"
          hint={`${faNum(k.k3.seedEvents)} رویداد`}
        />
      </div>

      <KpiDailyChart
        days={k.k1.sessionsByDay}
        windowDays={k.windowDays}
        generatedAt={k.generatedAt}
      />

      <KpiLevelBreakdown byLevel={k.k3.byLevel} onPracticeLesson={onPracticeLesson} />

      <KpiGameList
        perGame={k.perGame}
        onLaunchGame={onLaunchGame}
        onOpenLeaderboard={onOpenLeaderboard}
      />
    </div>
  );
}
