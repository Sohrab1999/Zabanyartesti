"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { CheckCircle2, Coins, Info, Lock, Medal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn, faNum } from "@/lib/utils";
import type { BadgeContext, BadgeDef } from "@/lib/badge-store";
import { buildFullBadgeContext } from "@/lib/gamification";
import { requestView } from "@/lib/nav-store";
import { deriveRewardsBadgesSummary, filterRewardBadges, type RewardBadgeFilter } from "./rewards-studio-helpers";
import { deriveBadgeProgress } from "./rewards-v2-helpers";

const noopSubscribe = () => () => {};

export function BadgeCard({ def, unlocked, ctx }: { def: BadgeDef; unlocked: boolean; ctx: BadgeContext | null }) {
  const progress = !unlocked && ctx ? deriveBadgeProgress(def.id, ctx) : null;
  return (
    <div className={cn("flex flex-col justify-between rounded-2xl border bg-card/60 p-4 text-center transition-colors", unlocked ? "border-amber-500/40 bg-amber-500/5" : "border-border/70")} aria-label={`${def.title} — ${unlocked ? "باز شده" : "قفل"}`}>
      <div>
        <div className={cn("text-4xl leading-none", !unlocked && "opacity-65 grayscale")} aria-hidden>{def.emoji}</div>
        <div className="mt-2.5 text-sm font-bold text-foreground">{def.title}</div>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{def.desc}</p>
      </div>
      <div className="mt-3 space-y-2">
        {unlocked ? (
          <div className="flex flex-col items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
              <CheckCircle2 className="size-3" aria-hidden /> باز شده
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold tabular-nums text-amber-700 dark:text-amber-400">
              <Coins className="size-3" aria-hidden /> +{faNum(def.coins)} سکه
            </span>
          </div>
        ) : (
          <div className="space-y-1.5">
            {progress && (
              <>
                <div className="flex items-center justify-between text-[11px] tabular-nums text-muted-foreground">
                  <span>پیشرفت</span><span className="font-semibold text-foreground">{progress.label}</span>
                </div>
                <Progress value={progress.pct} className="h-1.5" aria-label={`پیشرفت نشان ${def.title}: ${faNum(progress.pct)} درصد`} />
              </>
            )}
            <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
              <Lock className="size-3" aria-hidden /> پاداش +{faNum(def.coins)} سکه
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function RewardsBadgesTab({ badges }: { badges: Record<string, number> }) {
  const [filter, setFilter] = useState<RewardBadgeFilter>("all");
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const summary = deriveRewardsBadgesSummary(badges);
  const filteredBadges = filterRewardBadges(badges, filter);
  const badgeCtx = useMemo(() => (hydrated ? buildFullBadgeContext() : null), [hydrated, badges]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card/60 p-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold tabular-nums text-foreground">نشان‌های بازشده: {faNum(summary.unlockedCount)} از {faNum(summary.totalCount)}</span>
          <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-amber-700 dark:text-amber-400">
            <Coins className="size-3" aria-hidden /> +{faNum(summary.earnedCoins)} سکه از نشان‌ها
          </span>
        </div>
        <div className="flex gap-1 rounded-xl border bg-muted/40 p-1" role="group" aria-label="فیلتر وضعیت نشان‌های جایزه">
          {([
            { id: "all" as const, label: `همه (${faNum(summary.totalCount)})` },
            { id: "unlocked" as const, label: `باز شده (${faNum(summary.unlockedCount)})` },
            { id: "locked" as const, label: `قفل (${faNum(summary.lockedCount)})` },
          ]).map((tab) => (
            <button key={tab.id} type="button" aria-pressed={filter === tab.id} onClick={() => setFilter(tab.id)} className={cn("rounded-lg px-2.5 py-1 text-[11px] font-bold tabular-nums transition-colors", filter === tab.id ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredBadges.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/40 p-8 text-center">
          <Medal className="size-7 text-muted-foreground/70" aria-hidden />
          <p className="text-sm font-bold text-foreground">
            {filter === "unlocked" ? "هنوز نشانی در این دسته باز نشده است." : "تبریک! تمام نشان‌ها را باز کرده‌ای."}
          </p>
          <p className="text-xs text-muted-foreground">
            {filter === "unlocked" ? "با مرور هوشمند یا اولین آزمون، اولین نشان خودت را آزاد کن." : "می‌توانی همه نشان‌های بازشده را در نمای کلی ببینی."}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {filter === "unlocked" && (
              <Button type="button" size="sm" onClick={() => requestView("quiz")} className="min-h-10 rounded-xl font-bold">شروع آزمون</Button>
            )}
            <Button type="button" size="sm" variant="outline" onClick={() => setFilter("all")} className="min-h-10 rounded-xl font-semibold">نمایش همه نشان‌ها</Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filteredBadges.map((b) => (
            <BadgeCard key={b.id} def={b} unlocked={typeof badges[b.id] === "number"} ctx={badgeCtx} />
          ))}
        </div>
      )}

      <p className="flex items-start gap-1.5 text-[11px] leading-5 text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        نشان‌ها خودکار و با پیشرفت واقعی تو باز می‌شوند — هر نشان سکهٔ جایزه دارد.
      </p>
    </div>
  );
}
