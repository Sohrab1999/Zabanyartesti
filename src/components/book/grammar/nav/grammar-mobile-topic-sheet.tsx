"use client";

import { CheckCheck, CheckCircle2, ClipboardCheck, Repeat, Search, X } from "lucide-react";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { faNum } from "@/lib/class-store";
import { requestView } from "@/lib/nav-store";
import type { GrammarLessonGroup, GrammarMasteryStats } from "./grammar-lesson-groups";
import { GrammarTopicGroupList } from "./grammar-topic-group-list";

export interface GrammarMobileTopicSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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
 * کشوی پایین‌بازشو (`Bottom Sheet`) برای فهرست و جست‌وجوی درسنامه‌های گرامر در موبایل (`< xl`).
 */
export function GrammarMobileTopicSheet({
  open,
  onOpenChange,
  groups,
  stats,
  query,
  onQueryChange,
  activeLessonId,
  completedSet,
  practicePassedSet,
  onSelectLesson,
}: GrammarMobileTopicSheetProps) {
  function handlePick(id: string) {
    onSelectLesson(id);
    onOpenChange(false);
  }

  function handleNavigateView(target: "verbs" | "quiz") {
    onOpenChange(false);
    requestView(target);
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="xl:hidden" data-grammar-mobile-sheet="true">
        <div className="mx-auto flex max-h-[74dvh] min-h-0 w-full max-w-lg flex-col px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
          <div className="shrink-0 space-y-3 border-b border-border/60 pb-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <DrawerTitle className="text-right text-[15px] font-black text-foreground">
                  فهرست درسنامه‌های گرامر
                </DrawerTitle>
                <DrawerDescription className="sr-only">
                  جست‌وجو و انتخاب مبحث گرامر بر اساس درس
                </DrawerDescription>
              </div>
              <span className="text-[11px] font-bold text-muted-foreground tabular-nums">
                {faNum(stats.total)} مبحث
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11.5px] font-bold tabular-nums">
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 size={13} aria-hidden />
                  مطالعه‌شده: {faNum(stats.studiedCount)} از {faNum(stats.total)}
                </span>
                <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300">
                  <CheckCheck size={13} aria-hidden />
                  تسلط تمرین: {faNum(stats.practicedCount)} از {faNum(stats.total)}
                </span>
              </div>
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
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
                size={15}
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="جست‌وجو در عنوان، فرمول یا شماره درس..."
                aria-label="جست‌وجوی درسنامه گرامر در فهرست"
                className="min-h-11 bg-card pe-9 ps-9 text-xs"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  aria-label="پاک کردن جست‌وجو"
                  className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <X size={14} aria-hidden />
                </button>
              )}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto py-3">
            <GrammarTopicGroupList
              groups={groups}
              activeLessonId={activeLessonId}
              completedSet={completedSet}
              practicePassedSet={practicePassedSet}
              onSelectLesson={handlePick}
              touchComfortable
            />
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-border/60 pt-3">
            <button
              type="button"
              onClick={() => handleNavigateView("verbs")}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border/70 bg-card px-3 text-xs font-bold text-foreground transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <Repeat size={14} className="shrink-0 text-primary" aria-hidden />
              <span className="truncate">افعال بی‌قاعده</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavigateView("quiz")}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border/70 bg-card px-3 text-xs font-bold text-foreground transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <ClipboardCheck size={14} className="shrink-0 text-primary" aria-hidden />
              <span className="truncate">آزمون گرامر</span>
            </button>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
