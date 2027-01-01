"use client";

import { CheckCheck, CheckCircle2 } from "lucide-react";
import { faNum } from "@/lib/class-store";
import { cn } from "@/lib/utils";
import type { GrammarLesson } from "@/data/types";

export interface GrammarChapterTabsProps {
  lessons: readonly GrammarLesson[];
  activeLessonId: string;
  completedSet: ReadonlySet<string>;
  practicePassedSet: ReadonlySet<string>;
  onSelectLesson: (id: string) => void;
}

/**
 * نوار تب سگمنت‌شدهٔ مباحث گرامر درون تب «گرامر» یک فصل (`chapter-view.tsx` با `lessonFilter`):
 * جایگزین آکاردئون برای تجربهٔ یکدست بوم مطالعهٔ متمرکز در کل اپلیکیشن.
 */
export function GrammarChapterTabs({
  lessons,
  activeLessonId,
  completedSet,
  practicePassedSet,
  onSelectLesson,
}: GrammarChapterTabsProps) {
  if (lessons.length <= 1) return null;

  return (
    <div
      role="tablist"
      aria-label="مباحث گرامر این درس"
      data-grammar-chapter-tabs="true"
      className="flex items-center gap-1.5 overflow-x-auto rounded-xl border border-border/70 bg-muted/40 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {lessons.map((item, idx) => {
        const isActive = item.id === activeLessonId;
        const isStudied = completedSet.has(item.id);
        const isPracticed = practicePassedSet.has(item.id);

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            data-grammar-chapter-tab={item.id}
            onClick={() => onSelectLesson(item.id)}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9",
              isActive
                ? "bg-card text-foreground shadow-xs ring-1 ring-border/70"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="text-[11px] font-semibold opacity-70 tabular-nums">
              {faNum(idx + 1)}.
            </span>
            <span className="max-w-[200px] truncate">{item.titleFa}</span>
            {isPracticed ? (
              <CheckCheck size={13} className="shrink-0 text-sky-600 dark:text-sky-400" aria-hidden />
            ) : isStudied ? (
              <CheckCircle2 size={13} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
