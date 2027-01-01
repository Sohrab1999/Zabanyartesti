"use client";

import { ChevronDown, ListFilter } from "lucide-react";
import { faNum } from "@/lib/class-store";
import type { GrammarLesson } from "@/data/types";
import {
  formatGrammarLessonGroupLabel,
  type GrammarMasteryStats,
} from "./grammar-lesson-groups";

export interface GrammarMobileTopicBarProps {
  activeLesson: GrammarLesson | null;
  stats: GrammarMasteryStats;
  hasActiveQuery: boolean;
  onOpenSheet: () => void;
}

/**
 * نوار تک‌خطی و فشردهٔ انتخاب مبحث در موبایل (`< xl`):
 * غیرچسبان برای حفظ سقف ۱۵٪ عناصر چسبان، با هدف لمسی حداقل ۴۴ پیکسل
 * تا تیتر و شروع محتوای درسنامه بلافاصله در صفحهٔ اول دیده شود.
 */
export function GrammarMobileTopicBar({
  activeLesson,
  stats,
  hasActiveQuery,
  onOpenSheet,
}: GrammarMobileTopicBarProps) {
  const lessonLabel = activeLesson
    ? formatGrammarLessonGroupLabel(activeLesson.lesson)
    : "استودیو گرامر";
  const activeTitle = activeLesson?.titleFa ?? "انتخاب مبحث گرامر";

  return (
    <div
      data-grammar-mobile-bar="true"
      className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-card/85 px-2.5 py-1.5 xl:hidden"
    >
      <button
        type="button"
        onClick={onOpenSheet}
        aria-label="بازکردن فهرست درسنامه‌ها و جست‌وجوی گرامر"
        data-grammar-mobile-trigger="true"
        className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 text-right transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <ListFilter size={15} aria-hidden />
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground tabular-nums">
            <span>{lessonLabel}</span>
            <span aria-hidden="true">·</span>
            <span>
              {faNum(stats.studiedCount)}/{faNum(stats.total)} مطالعه
            </span>
            {hasActiveQuery && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-primary">فیلتر فعال</span>
              </>
            )}
          </span>
          <span className="block truncate text-[13px] font-bold text-foreground">
            {activeTitle}
          </span>
        </span>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border/70 bg-background/80 px-2.5 py-1.5 text-[11px] font-bold text-foreground">
          <span>فهرست</span>
          <ChevronDown size={13} className="text-muted-foreground" aria-hidden />
        </span>
      </button>
    </div>
  );
}
