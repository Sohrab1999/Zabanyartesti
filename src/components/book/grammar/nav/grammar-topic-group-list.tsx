"use client";

import { CheckCheck, CheckCircle2 } from "lucide-react";
import { faNum } from "@/lib/class-store";
import { cn } from "@/lib/utils";
import type { GrammarLessonGroup } from "./grammar-lesson-groups";

export interface GrammarTopicGroupListProps {
  groups: readonly GrammarLessonGroup[];
  activeLessonId: string;
  completedSet: ReadonlySet<string>;
  practicePassedSet: ReadonlySet<string>;
  onSelectLesson: (id: string) => void;
  /** در کشوی موبایل برای تضمین هدف لمسی حداقل ۴۴ پیکسل بزرگ‌تر رندر می‌شود */
  touchComfortable?: boolean;
}

/**
 * فهرست درس‌بندی‌شدهٔ مباحث گرامر (مشترک بین سایدبار دسکتاپ و کشوی موبایل):
 * عنوان فارسی اصلی، زیرعنوان انگلیسی آرام و نشانگر تفکیک‌شدهٔ «مطالعه» / «تسلط تمرین».
 */
export function GrammarTopicGroupList({
  groups,
  activeLessonId,
  completedSet,
  practicePassedSet,
  onSelectLesson,
  touchComfortable = false,
}: GrammarTopicGroupListProps) {
  if (groups.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border/70 px-3 py-5 text-center text-xs text-muted-foreground">
        مبحثی با این عبارت پیدا نشد.
      </p>
    );
  }

  const showGroupHeaders = groups.length > 1 || (groups[0]?.lessonNumber ?? -1) >= 0;

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <section key={group.lessonNumber} aria-label={group.label} className="space-y-1">
          {showGroupHeaders && (
            <div className="flex items-center justify-between px-2 pb-0.5 text-[11px] font-bold text-muted-foreground tabular-nums">
              <span>{group.label}</span>
              <span className="text-[10.5px] font-medium opacity-75">
                {faNum(group.items.length)} مبحث
              </span>
            </div>
          )}

          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const isActive = item.id === activeLessonId;
              const isStudied = completedSet.has(item.id);
              const isPracticed = practicePassedSet.has(item.id);

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    data-grammar-nav-item={item.id}
                    onClick={() => onSelectLesson(item.id)}
                    className={cn(
                      "group flex w-full items-start gap-2.5 rounded-xl px-2.5 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                      touchComfortable ? "min-h-12 py-2.5" : "min-h-10 py-2",
                      isActive
                        ? "bg-primary/12 text-foreground shadow-2xs ring-1 ring-primary/25"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                    )}
                  >
                    <span
                      className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center"
                      aria-hidden
                    >
                      {isPracticed ? (
                        <CheckCheck
                          size={14}
                          className="text-sky-600 dark:text-sky-400"
                        />
                      ) : isStudied ? (
                        <CheckCircle2
                          size={14}
                          className="text-emerald-600 dark:text-emerald-400"
                        />
                      ) : (
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full transition-colors",
                            isActive
                              ? "bg-primary"
                              : "bg-border group-hover:bg-muted-foreground/60",
                          )}
                        />
                      )}
                    </span>

                    <span className="min-w-0 flex-1 space-y-0.5">
                      <span
                        className={cn(
                          "block truncate text-[12.5px] leading-snug",
                          isActive ? "font-bold text-primary" : "font-semibold text-foreground/90",
                        )}
                      >
                        {item.titleFa}
                      </span>
                      <span className="block truncate text-right text-[11px] leading-tight text-muted-foreground">
                        <bdi dir="ltr" className="font-en">{item.title}</bdi>
                      </span>
                    </span>

                    <span className="sr-only">
                      {isPracticed
                        ? "تسلط کامل با تمرین"
                        : isStudied
                          ? "مطالعه‌شده"
                          : "نخوانده"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
