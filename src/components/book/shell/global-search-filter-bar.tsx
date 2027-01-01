"use client";

import { cn, faNum } from "@/lib/utils";
import { SEARCH_TYPE_FILTERS, type SearchScopeFilter, type SearchTypeFilter } from "./global-search-helpers";

interface SearchFilterBarProps {
  hasActiveBook: boolean;
  activeBookTitle?: string;
  activeBookHitsCount: number;
  scopeFilter: SearchScopeFilter;
  onScopeChange: (s: SearchScopeFilter) => void;
  typeFilter: SearchTypeFilter;
  onTypeChange: (t: SearchTypeFilter) => void;
  typeCounts: Record<SearchTypeFilter, number>;
}

export function SearchFilterBar({
  hasActiveBook,
  activeBookTitle,
  activeBookHitsCount,
  scopeFilter,
  onScopeChange,
  typeFilter,
  onTypeChange,
  typeCounts,
}: SearchFilterBarProps) {
  return (
    <div className="space-y-2 border-b bg-muted/25 px-3 py-2">
      {hasActiveBook && (
        <div role="group" aria-label="محدوده جست‌وجو" className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-muted-foreground">محدوده:</span>
          <button
            type="button"
            aria-pressed={scopeFilter === "all"}
            onClick={() => onScopeChange("all")}
            className={cn(
              "inline-flex min-h-9 items-center rounded-lg px-2.5 text-xs font-bold transition-colors",
              scopeFilter === "all"
                ? "bg-primary text-primary-foreground"
                : "border border-border/60 bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            همه ۱۱ کتاب
          </button>
          <button
            type="button"
            aria-pressed={scopeFilter === "active-book"}
            onClick={() => onScopeChange("active-book")}
            className={cn(
              "inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-bold tabular-nums transition-colors",
              scopeFilter === "active-book"
                ? "bg-primary text-primary-foreground"
                : "border border-border/60 bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            <span>فقط کتاب فعال{activeBookTitle ? ` (${activeBookTitle})` : ""}</span>
            <span className="opacity-85">· {faNum(activeBookHitsCount)}</span>
          </button>
        </div>
      )}

      <div className="relative">
        <div
          role="group"
          aria-label="فیلتر نوع محتوا"
          className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {SEARCH_TYPE_FILTERS.map((f) => {
            const count = typeCounts[f.id] ?? 0;
            const active = typeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => onTypeChange(f.id)}
                className={cn(
                  "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-bold tabular-nums transition-colors",
                  active
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border/60 bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{f.label}</span>
                <span className="opacity-80">({faNum(count)})</span>
              </button>
            );
          })}
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-background/90 to-transparent sm:hidden"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-background/90 to-transparent sm:hidden"
        />
      </div>
    </div>
  );
}
