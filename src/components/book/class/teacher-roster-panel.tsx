"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { faNum, type ClassState } from "@/lib/class-store";
import {
  deriveRosterInsights,
  filterRosterMembers,
  type RosterFilterMode,
} from "./class-studio-helpers";

export { TeacherTopBar } from "./teacher-top-bar";
export { ProblemCard } from "./teacher-problem-card";

export function MembersCard({ state }: { state: ClassState | null }) {
  const [filterMode, setFilterMode] = useState<RosterFilterMode>("all");
  const members = state?.members ?? [];
  const insights = deriveRosterInsights(members);
  const filteredMembers = filterRosterMembers(members, filterMode);

  const tabs: { id: RosterFilterMode; label: string; count: number }[] = [
    { id: "all", label: "همه", count: insights.totalCount },
    { id: "needs-attention", label: "نیازمند توجه", count: insights.needsAttentionCount },
    { id: "top", label: "پیشتازها", count: insights.topCount },
  ];

  return (
    <Card className="rise-in rise-in-1 h-full">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <Users size={16} className="text-primary" aria-hidden /> اعضای کلاس
          </h2>
          <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-primary">
            {faNum(members.length)} نفر
          </span>
        </div>

        {members.length > 0 && (
          <div
            className="flex flex-nowrap items-center gap-1 overflow-x-auto rounded-xl border bg-muted/35 p-1"
            role="tablist"
            aria-label="فیلتر وضعیت اعضای کلاس"
          >
            {tabs.map((tab) => {
              const active = filterMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilterMode(tab.id)}
                  className={cn(
                    "flex min-h-8 flex-1 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span>{tab.label}</span>
                  <span className="tabular-nums opacity-85">({faNum(tab.count)})</span>
                </button>
              );
            })}
          </div>
        )}

        {members.length === 0 ? (
          <p className="rounded-xl bg-muted/45 p-4 text-center text-xs leading-5 text-muted-foreground">
            هنوز دانش‌آموزی عضو نشده است — کد ۶رقمی بالا را با کلاس به اشتراک بگذار.
          </p>
        ) : filteredMembers.length === 0 ? (
          <p className="rounded-xl bg-muted/40 p-3 text-center text-xs text-muted-foreground">
            در این دسته‌بندی دانش‌آموزی وجود ندارد.
          </p>
        ) : (
          <ul className="max-h-96 space-y-2 overflow-y-auto pe-1" aria-label="فهرست اعضا">
            {filteredMembers.map((m) => (
              <li
                key={m.studentKey}
                className="space-y-1 rounded-xl border bg-muted/20 px-3 py-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-xs font-bold text-foreground">
                    {m.displayName}
                  </span>
                  <span className="shrink-0 text-[11px] font-semibold tabular-nums text-teal-700 dark:text-teal-400">
                    {m.avgScore7d != null ? `میانگین ${faNum(Math.round(m.avgScore7d))}٪` : "بدون نمره"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 text-[11px] tabular-nums text-muted-foreground">
                  <span>آزمون هفته: {faNum(m.attempts7d)}</span>
                  <span aria-hidden>·</span>
                  <span>تکالیف انجام‌شده: {faNum(m.assignmentsDone)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
