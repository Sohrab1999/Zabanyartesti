"use client";

import { useMemo, useState } from "react";
import {
  Award, BookOpen, Brain, CheckCircle2, Crown, Flame, Layers, Leaf, Lock,
  Medal, Sprout, Star, Target, Trees, Trophy, Zap, type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn, faNum } from "@/lib/utils";
import { ACHIEVEMENTS, type AchContext, type AchievementIconKey } from "@/lib/stats-helpers";
import { filterAchievements, type AchievementFilter } from "./stats-studio-helpers";

const ICON_MAP: Record<AchievementIconKey, LucideIcon> = {
  target: Target, "book-open": BookOpen, trophy: Trophy, crown: Crown,
  star: Star, award: Award, "check-circle": CheckCircle2, brain: Brain,
  sprout: Sprout, leaf: Leaf, trees: Trees, flame: Flame, zap: Zap, layers: Layers,
};

export function AchievementsSection({ achContext, unlocked }: { achContext: AchContext; unlocked: number }) {
  const [filter, setFilter] = useState<AchievementFilter>("all");
  const visible = useMemo(() => filterAchievements(achContext, filter), [achContext, filter]);
  const lockedCount = Math.max(0, ACHIEVEMENTS.length - unlocked);

  const filterOptions = [
    { id: "all" as const, label: "همه", count: ACHIEVEMENTS.length },
    { id: "unlocked" as const, label: "کسب‌شده", count: unlocked },
    { id: "locked" as const, label: "در مسیر", count: lockedCount },
  ];

  return (
    <section className="space-y-3" aria-label="نشان‌های افتخار">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Medal size={17} className="text-amber-500" aria-hidden />
            نشان‌های افتخار
          </h2>
          <span className="rounded-md border border-border/80 bg-muted/60 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">
            {faNum(unlocked)} از {faNum(ACHIEVEMENTS.length)} باز شده
          </span>
        </div>
        <div className="flex items-center gap-1 rounded-xl border bg-card p-1" role="group" aria-label="فیلتر وضعیت نشان‌ها">
          {filterOptions.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(opt.id)}
                className={cn(
                  "flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{opt.label}</span>
                <span className={cn("tabular-nums", active ? "text-primary-foreground/85" : "text-muted-foreground/80")}>
                  ({faNum(opt.count)})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2.5 p-7 text-center text-xs text-muted-foreground">
            <Award size={24} className="opacity-45" aria-hidden />
            <p>
              {filter === "unlocked"
                ? "هنوز نشانی در این کتاب باز نشده است — با اولین آزمون یا مرور واژگان، اولین نشان را بگیر."
                : "همهٔ نشان‌های این بخش را کسب کرده‌ای!"}
            </p>
            <Button type="button" size="sm" variant="outline" onClick={() => setFilter(filter === "unlocked" ? "locked" : "all")} className="min-h-9 rounded-lg text-xs font-semibold">
              {filter === "unlocked" ? "مشاهده نشان‌های در مسیر" : "نمایش همه نشان‌ها"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((a) => {
            const done = a.check(achContext);
            const [cur, max] = a.progress ? a.progress(achContext) : [1, 1];
            const Icon = ICON_MAP[a.icon] ?? Award;
            return (
              <Card key={a.id} className={cn("relative overflow-hidden transition-colors", done ? "border-amber-500/40 bg-gradient-to-bl from-amber-500/10 to-transparent" : "opacity-85")}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className={cn("flex h-9 w-9 items-center justify-center rounded-lg", done ? "bg-amber-500/15 text-amber-600 dark:text-amber-400" : "bg-muted text-muted-foreground")}>
                      <Icon size={18} aria-hidden />
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                        <CheckCircle2 size={12} aria-hidden />
                        کسب شد
                      </span>
                    ) : (
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-muted text-muted-foreground" aria-label="در انتظار باز شدن">
                        <Lock size={12} aria-hidden />
                      </span>
                    )}
                  </div>
                  <h3 className={cn("mt-2.5 text-[13px] font-bold", !done && "text-muted-foreground")}>{a.title}</h3>
                  <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{a.desc}</p>
                  {!done && max > 1 && (
                    <div className="mt-2.5 space-y-1">
                      <Progress value={(cur / max) * 100} className="h-1.5" />
                      <p className="text-[11px] tabular-nums text-muted-foreground">{faNum(cur)} از {faNum(max)}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
