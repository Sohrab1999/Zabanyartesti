"use client";

import { Award, Crown, Medal, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn, faNum } from "@/lib/utils";
import {
  getLeaderMetric,
  isSameLeaderName,
  type LeaderRow,
  type LeaderSort,
} from "@/lib/stats-helpers";

const PODIUM_STYLES = {
  1: { ring: "ring-2 ring-amber-400/60", grad: "from-amber-500/20 via-amber-500/5 to-transparent", chip: "bg-amber-500/20 text-amber-700 dark:text-amber-300", h: "text-xl", Icon: Crown },
  2: { ring: "ring-1 ring-slate-400/40", grad: "from-slate-400/15 via-slate-400/5 to-transparent", chip: "bg-slate-400/20 text-slate-700 dark:text-slate-300", h: "text-lg", Icon: Medal },
  3: { ring: "ring-1 ring-orange-600/40", grad: "from-orange-600/15 via-orange-600/5 to-transparent", chip: "bg-orange-600/15 text-orange-700 dark:text-orange-300", h: "text-lg", Icon: Award },
} as const;

const SORT_OPTIONS: readonly { id: LeaderSort; label: string }[] = [
  { id: "best", label: "بهترین رکورد" },
  { id: "avg", label: "میانگین دقت" },
  { id: "quizzes", label: "تعداد آزمون" },
];

export function LeaderboardSection({
  sortedLeaders,
  leaderSort,
  setLeaderSort,
  userName,
}: {
  sortedLeaders: LeaderRow[];
  leaderSort: LeaderSort;
  setLeaderSort: (sort: LeaderSort) => void;
  userName: string;
}) {
  return (
    <section className="space-y-3" aria-label="لیدربورد کلاس">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Users size={17} className="text-primary" aria-hidden />
          لیدربورد کلاس
        </h2>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="ترتیب لیدربورد">
          {SORT_OPTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setLeaderSort(s.id)}
              aria-pressed={leaderSort === s.id}
              className={cn(
                "min-h-9 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                leaderSort === s.id
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {sortedLeaders.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2 p-6 text-center text-xs text-muted-foreground">
            <Users size={24} className="opacity-45" aria-hidden />
            <p>هنوز نامی در جدول ثبت نشده — از منوی پروفایل در نوار بالا نامت را ثبت کن تا پس از اولین آزمون اینجا نمایش داده شوی.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-3 items-end gap-2 sm:gap-3">
            {[1, 0, 2].map((slot) => {
              const row = sortedLeaders[slot];
              if (!row) return <div key={slot} />;
              const place = (slot + 1) as 1 | 2 | 3;
              const heights = ["sm:pb-0", "sm:pb-5", "sm:pb-2"];
              const st = PODIUM_STYLES[place];
              const isMe = isSameLeaderName(row.name, userName);
              const metric = getLeaderMetric(row, leaderSort);
              return (
                <Card key={row.name} className={cn(`relative overflow-hidden bg-gradient-to-b ${st.grad} ${st.ring} ${heights[slot]}`, isMe && "border-primary/60")}>
                  <CardContent className="p-3 text-center">
                    <span className={cn("mx-auto flex h-8 w-8 items-center justify-center rounded-lg", st.chip)}>
                      <st.Icon size={16} aria-hidden />
                    </span>
                    <p className="mt-1.5 flex items-center justify-center gap-1 truncate text-xs font-bold">
                      {row.name}
                      {isMe && <span className="text-[11px] font-semibold text-primary">(تو)</span>}
                    </p>
                    <p className={cn("mt-1 font-bold leading-none tabular-nums", st.h)}>{metric.value}</p>
                    <p className="mt-1 text-[11px] tabular-nums text-muted-foreground">
                      {metric.label} · {faNum(row.quizzes)} آزمون
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {sortedLeaders.length > 3 && (
            <Card>
              <CardContent className="p-0">
                <ul className="divide-y">
                  {sortedLeaders.slice(3).map((row, i) => {
                    const isMe = isSameLeaderName(row.name, userName);
                    return (
                      <li key={row.name} className={cn("flex items-center gap-3 px-4 py-2.5 text-xs", isMe && "bg-primary/5")}>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted text-[11px] font-bold tabular-nums">
                          {faNum(i + 4)}
                        </span>
                        <p className="min-w-0 flex-1 truncate font-semibold">
                          {row.name}
                          {isMe && <span className="mr-1 text-[11px] font-semibold text-primary">(تو)</span>}
                        </p>
                        <span className={cn("shrink-0 tabular-nums", leaderSort === "quizzes" ? "font-bold text-primary" : "text-muted-foreground")}>
                          {faNum(row.quizzes)} آزمون
                        </span>
                        <span className={cn("hidden shrink-0 tabular-nums sm:inline", leaderSort === "avg" ? "font-bold text-primary" : "text-muted-foreground")}>
                          میانگین {faNum(row.accuracy)}٪
                        </span>
                        <span className={cn("w-12 shrink-0 text-left font-bold tabular-nums", leaderSort === "best" || leaderSort === "avg" ? (row.best >= 80 ? "text-primary" : row.best >= 50 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground") : "text-muted-foreground")}>
                          {faNum(row.best)}٪
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </section>
  );
}
