"use client";

import { useRef, type KeyboardEvent } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import { GAME_CATEGORY_TABS, type GameCategoryFilter } from "./games-hub-helpers";

export const HUB_TABPANEL_ID = "games-hub-tabpanel";

export function hubTabElementId(id: GameCategoryFilter): string {
  return `games-hub-tab-${id}`;
}

export interface HubFilterBarProps {
  activeCategory: GameCategoryFilter;
  counts: Readonly<Record<GameCategoryFilter, number>>;
  searchQuery: string;
  onSelectCategory: (category: GameCategoryFilter) => void;
  onSearchChange: (query: string) => void;
}

/**
 * نوار فیلتر دسته‌بندی و جستجو با شمارنده‌های پویا و ناوبری کامل صفحه‌کلید (RTL Arrow Keys + Home/End).
 */
export function HubFilterBar({
  activeCategory,
  counts,
  searchQuery,
  onSelectCategory,
  onSearchChange,
}: HubFilterBarProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const total = GAME_CATEGORY_TABS.length;
    let nextIdx: number | null = null;
    if (e.key === "ArrowLeft") nextIdx = (idx + 1) % total;
    else if (e.key === "ArrowRight") nextIdx = (idx - 1 + total) % total;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = total - 1;

    if (nextIdx === null) return;
    e.preventDefault();
    const target = GAME_CATEGORY_TABS[nextIdx];
    if (!target) return;
    onSelectCategory(target.id);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div
        className="flex flex-wrap items-center gap-1 rounded-xl bg-muted/60 p-1"
        role="tablist"
        aria-label="فیلتر دسته‌بندی بازی‌ها"
      >
        {GAME_CATEGORY_TABS.map((tab, idx) => {
          const selected = activeCategory === tab.id;
          const count = counts[tab.id] ?? 0;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={hubTabElementId(tab.id)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={HUB_TABPANEL_ID}
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelectCategory(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={cn(
                "min-h-9 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors duration-150",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary",
                selected
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "mr-1 text-[11px] tabular-nums",
                  selected ? "text-primary" : "text-muted-foreground/80",
                )}
              >
                ({faNum(count)})
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative w-full sm:w-56">
        <Search
          size={14}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="جست‌وجوی نام یا مهارت بازی…"
          className="h-9 pr-8 pl-7 text-xs"
          aria-label="جست‌وجوی بازی"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="پاک کردن جست‌وجوی بازی"
          >
            <X size={13} />
          </button>
        )}
      </div>
    </div>
  );
}
