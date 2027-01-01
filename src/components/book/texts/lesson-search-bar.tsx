"use client";

import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { TextLessonTab } from "./use-scoped-text-lesson";

interface LessonSearchBarProps {
  showSearch: boolean;
  isLargeBook: boolean;
  isSearching: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  chunks: TextLessonTab[][];
  activeChunkIdx: number;
  activeIdx: number;
  totalTabs: number;
  visibleCount: number;
  onSelectLesson: (lesson: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function LessonSearchBar({
  showSearch,
  isLargeBook,
  isSearching,
  searchQuery,
  onSearchChange,
  chunks,
  activeChunkIdx,
  activeIdx,
  totalTabs,
  visibleCount,
  onSelectLesson,
  onPrev,
  onNext,
}: LessonSearchBarProps) {
  if (!isLargeBook && !showSearch) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
      {showSearch && (
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search size={14} className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="جستجوی عنوان یا شماره درس/داستان..."
            aria-label="جستجوی سریع درس یا داستان"
            className="min-h-10 w-full rounded-lg border bg-background pe-9 ps-8 text-xs text-foreground placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:h-9 sm:min-h-0"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="پاک کردن جستجو"
              className="absolute end-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <X size={13} />
            </button>
          )}
        </div>
      )}

      {isLargeBook && !isSearching && (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="دستهٔ فصل‌ها">
          {chunks.map((group, idx) => {
            const first = group[0]?.lesson ?? 1;
            const last = group[group.length - 1]?.lesson ?? first;
            return (
              <button
                key={`${first}-${last}`}
                type="button"
                onClick={() => onSelectLesson(first)}
                className={cn(
                  "min-h-10 shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8",
                  idx === activeChunkIdx
                    ? "bg-primary/15 text-primary ring-1 ring-primary/35"
                    : "bg-muted/70 text-muted-foreground hover:text-foreground",
                )}
              >
                بخش {faNum(first)} تا {faNum(last)}
              </button>
            );
          })}
        </div>
      )}

      {isLargeBook && (
        <div className="flex items-center gap-1 tabular-nums">
          <button
            type="button" onClick={onPrev} disabled={activeIdx <= 0} aria-label="درس قبلی"
            className="flex min-h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-card text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-40 sm:h-9 sm:min-h-0 sm:w-9"
          >
            <ChevronRight size={15} />
          </button>
          <span className="px-2 text-[11px] font-bold text-muted-foreground whitespace-nowrap">
            {isSearching ? `${faNum(visibleCount)} نتیجه` : `${faNum(activeIdx + 1)} از ${faNum(totalTabs)}`}
          </span>
          <button
            type="button" onClick={onNext} disabled={activeIdx >= totalTabs - 1} aria-label="درس بعدی"
            className="flex min-h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-card text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-40 sm:h-9 sm:min-h-0 sm:w-9"
          >
            <ChevronLeft size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
