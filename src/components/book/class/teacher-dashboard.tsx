"use client";

import { useState } from "react";
import { ClipboardList, Megaphone, Radio } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum, useClassSession, useClassStatePoll } from "@/lib/class-store";
import { TeacherChallengeCard } from "./challenge";
import { MembersCard, ProblemCard, TeacherTopBar } from "./teacher-roster-panel";
import { AssignmentsCard, TeacherNotificationsCard } from "./teacher-assignments-panel";
import { TeacherLiveCard } from "./teacher-live-quiz-panel";

type TeacherTab = "overview" | "live" | "engage";

export function TeacherDashboard() {
  const session = useClassSession();
  const { state, lastSync, connStatus, refresh } = useClassStatePoll();
  const [activeTab, setActiveTab] = useState<TeacherTab>("overview");

  if (!session) return null;

  const liveActive = state?.live != null && state.live.status !== "finished";
  const assignmentCount = state?.assignments.length ?? 0;

  const tabs: { id: TeacherTab; label: string; icon: React.ComponentType<{ size?: number; className?: string }>; meta?: string; accent?: boolean }[] = [
    { id: "overview", label: "تکالیف و گزارش", icon: ClipboardList, meta: assignmentCount > 0 ? faNum(assignmentCount) : undefined },
    { id: "live", label: "آزمون زنده", icon: Radio, meta: liveActive ? "زنده" : undefined, accent: liveActive },
    { id: "engage", label: "چالش و اعلان", icon: Megaphone },
  ];

  return (
    <div className="space-y-4" aria-label="داشبورد معلم">
      <TeacherTopBar state={state} session={session} lastSync={lastSync} connStatus={connStatus} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)] xl:items-start">
        <div className="min-w-0 xl:sticky xl:top-20 xl:self-start">
          <MembersCard state={state} />
        </div>

        <div className="min-w-0 space-y-4">
          <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto snap-x snap-mandatory rounded-xl border bg-card/70 p-1.5" role="tablist" aria-label="بخش‌های مدیریت کلاس">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id} type="button" role="tab" aria-selected={selected} onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex min-h-9 shrink-0 snap-start items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    selected ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon size={14} aria-hidden />
                  <span>{tab.label}</span>
                  {tab.meta && (
                    <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] tabular-nums", selected ? "bg-primary-foreground/20 text-primary-foreground" : tab.accent ? "bg-amber-500/15 text-amber-700 dark:text-amber-300" : "bg-muted text-muted-foreground")}>
                      {tab.meta}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeTab === "overview" && (
            <div className="space-y-4">
              <ProblemCard state={state} session={session} refresh={refresh} />
              <AssignmentsCard state={state} session={session} refresh={refresh} />
            </div>
          )}
          {activeTab === "live" && <TeacherLiveCard session={session} state={state} refresh={refresh} />}
          {activeTab === "engage" && (
            <div className="space-y-4">
              <TeacherChallengeCard session={session} />
              <TeacherNotificationsCard session={session} refresh={refresh} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
