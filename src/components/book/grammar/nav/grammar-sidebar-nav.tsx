"use client";

import { CheckCheck, CheckCircle2, ClipboardCheck, GraduationCap, Repeat, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { faNum } from "@/lib/class-store";
import { requestView } from "@/lib/nav-store";
import type { GrammarLessonGroup, GrammarMasteryStats } from "./grammar-lesson-groups";
import { GrammarTopicGroupList } from "./grammar-topic-group-list";

export interface GrammarSidebarNavProps {
  groups: readonly GrammarLessonGroup[];
  stats: GrammarMasteryStats;
  query: string;
  onQueryChange: (next: string) => void;
  activeLessonId: string;
  completedSet: ReadonlySet<string>;
  practicePassedSet: ReadonlySet<string>;
  onSelectLesson: (id: string) => void;
}

/**
 * سایدبار دسکتاپ استودیو گرامر (`268px` چسبان):
 * نوار پیشرفت دوگانه («مطالعه‌شده» و «تسلط تمرین»)، جست‌وجوی یکپارچه،
 * فهرست درس‌بندی‌شده و دسترسی سریع به آزمایشگاه افعال بی‌قاعده و آزمون.
 */
export function GrammarSidebarNav({
  groups,
  stats,
  query,
  onQueryChange,
  activeLessonId,
  completedSet,
  practicePassedSet,
  onSelectLesson,
}: GrammarSidebarNavProps) {
  return (
    <aside
      aria-label="فهرست درسنامه‌های گرامر"
      data-grammar-sidebar="true"
      className="hidden max-h-[calc(100vh-96px)] flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/70 xl:sticky xl:top-20 xl:flex"
    >
      <div className="space-y-3 border-b border-border/60 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <GraduationCap size={15} aria-hidden />
            </span>
            <span className="text-[13px] font-black text-foreground">استودیو گرامر</span>
          </div>
          <span className="text-[11px] font-bold text-muted-foreground tabular-nums">
            {faNum(stats.total)} مبحث
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold tabular-nums">
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 size={12} aria-hidden />
              مطالعه: {faNum(stats.studiedCount)}/{faNum(stats.total)}
            </span>
            <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300">
              <CheckCheck size={12} aria-hidden />
              تمرین: {faNum(stats.practicedCount)}/{faNum(stats.total)}
            </span>
          </div>

          <div
            className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted"
            aria-label={`پیشرفت مطالعه ${faNum(stats.studiedPct)} درصد و تمرین ${faNum(stats.practicedPct)} درصد`}
          >
            <div
              className="absolute inset-y-0 start-0 rounded-full bg-emerald-500/75 transition-transform duration-300 origin-right"
              style={{ width: "100%", transform: `scaleX(${stats.studiedPct / 100})` }}
            />
            <div
              className="absolute inset-y-0 start-0 rounded-full bg-sky-500 transition-transform duration-300 origin-right"
              style={{ width: "100%", transform: `scaleX(${stats.practicedPct / 100})` }}
            />
          </div>
        </div>

        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="جست‌وجو در گرامر یا فرمول..."
            aria-label="جست‌وجوی درسنامه گرامر"
            className="h-9 bg-background/80 pe-7 ps-8 text-xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="پاک کردن جست‌وجو"
              className="absolute end-1 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <X size={13} aria-hidden />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5">
        <GrammarTopicGroupList
          groups={groups}
          activeLessonId={activeLessonId}
          completedSet={completedSet}
          practicePassedSet={practicePassedSet}
          onSelectLesson={onSelectLesson}
        />
      </div>

      <div className="grid grid-cols-2 gap-1.5 border-t border-border/60 p-2.5">
        <button
          type="button"
          onClick={() => requestView("verbs")}
          className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-border/70 bg-background/70 px-2 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <Repeat size={13} className="shrink-0 text-primary" aria-hidden />
          <span className="truncate">افعال بی‌قاعده</span>
        </button>
        <button
          type="button"
          onClick={() => requestView("quiz")}
          className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-border/70 bg-background/70 px-2 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <ClipboardCheck size={13} className="shrink-0 text-primary" aria-hidden />
          <span className="truncate">آزمون گرامر</span>
        </button>
      </div>
    </aside>
  );
}
