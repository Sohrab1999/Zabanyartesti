"use client";

import { ArrowLeft, CheckCircle2, Coins, Gift, Target } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { faNum } from "@/lib/utils";
import { requestGameLaunch, requestView } from "@/lib/nav-store";
import { claimMission, type MissionView } from "@/lib/mission-store";
import { resolveMissionAction } from "./rewards-studio-helpers";

export { LevelRing, RewardsSummaryCard } from "./rewards-summary-card";

export function MissionRow({ q }: { q: MissionView }) {
  const pct = q.def.target > 0 ? Math.min(100, Math.round((q.progress / q.def.target) * 100)) : 0;
  const actionTarget = resolveMissionAction(q.id);

  function handleAction() {
    if (actionTarget.gameKey) {
      requestGameLaunch(actionTarget.gameKey);
      return;
    }
    requestView(actionTarget.view);
  }

  return (
    <div className="rounded-xl border bg-background/50 p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-foreground">{q.def.title}</span>
        <span
          className="ms-auto inline-flex items-center gap-1 text-xs font-bold tabular-nums text-amber-700 dark:text-amber-400"
          aria-label={`جایزه: ${faNum(q.def.xp)} امتیاز تجربه و ${faNum(q.def.coins)} سکه`}
        >
          <span>+{faNum(q.def.xp)} XP</span>
          <span aria-hidden>·</span>
          <Coins className="size-3.5" aria-hidden />
          <span>+{faNum(q.def.coins)}</span>
        </span>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <Progress
          value={pct}
          className="h-2 flex-1"
          aria-label={`پیشرفت ${q.def.title}: ${faNum(q.progress)} از ${faNum(q.def.target)}`}
        />
        <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
          {faNum(q.progress)} / {faNum(q.def.target)}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {q.claimed ? (
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="size-3.5" aria-hidden /> گرفته شد
          </span>
        ) : q.done ? (
          <Button
            size="sm"
            className="min-h-10 gap-1.5 rounded-xl px-4 text-xs font-bold"
            onClick={() => claimMission(q.id)}
          >
            <Gift className="size-4" aria-hidden />
            گرفتن جایزه
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="min-h-10 gap-1.5 rounded-xl border-primary/35 bg-primary/5 px-3.5 text-xs font-semibold text-primary hover:bg-primary/10"
            onClick={handleAction}
          >
            {actionTarget.label}
            <ArrowLeft className="size-3.5" aria-hidden />
          </Button>
        )}
      </div>
    </div>
  );
}

export function RewardsMissionsCard({ quests, allClaimed }: { quests: MissionView[]; allClaimed: boolean }) {
  const readyQuests = quests.filter((q) => q.done && !q.claimed);

  function claimAllReady() {
    for (const q of readyQuests) {
      claimMission(q.id);
    }
  }

  return (
    <Card className="border-border/60 bg-card">
      <CardContent className="space-y-3 p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="flex items-center gap-1.5 text-base font-bold text-foreground">
            <Target className="size-4 text-primary" aria-hidden /> مأموریت‌های امروز
          </h3>
          <div className="ms-auto flex items-center gap-2">
            {readyQuests.length > 1 && (
              <Button size="sm" onClick={claimAllReady} className="min-h-8 gap-1.5 rounded-xl px-3 text-xs font-bold">
                <Gift className="size-3.5" aria-hidden />
                دریافت همه جوایز آماده ({faNum(readyQuests.length)})
              </Button>
            )}
            <span className="rounded-md border px-2 py-0.5 text-[11px] text-muted-foreground tabular-nums">
              {faNum(quests.length || 3)} مأموریت روزانه
            </span>
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {quests.map((q) => (
            <MissionRow key={q.id} q={q} />
          ))}
        </div>
        {allClaimed && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold leading-6 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>امروز همهٔ مأموریت‌ها را گرفتی — فردا ۳ مأموریت تازه آماده می‌شود.</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
