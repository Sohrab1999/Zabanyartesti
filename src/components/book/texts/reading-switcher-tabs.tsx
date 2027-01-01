"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";

export interface ReadingSwitcherItem {
  id: string;
  title: string;
  titleFa: string;
  completed?: boolean;
}

interface ReadingSwitcherTabsProps {
  items: readonly ReadingSwitcherItem[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function ReadingSwitcherTabs({
  items,
  activeId,
  onSelect,
}: ReadingSwitcherTabsProps) {
  if (items.length <= 1) return null;

  return (
    <div
      role="tablist"
      aria-label="انتخاب ریدینگ این درس"
      className="mx-auto flex w-full max-w-4xl flex-wrap items-center gap-2 rounded-xl border bg-card/80 p-1.5 lg:max-w-5xl"
    >
      {items.map((item, idx) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(item.id)}
            className={cn(
              "inline-flex min-h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9 sm:flex-initial",
              active
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
            )}
          >
            <span className="shrink-0 tabular-nums opacity-80">{faNum(idx + 1)}.</span>
            <span className="truncate">{item.titleFa || item.title}</span>
            {item.completed && (
              <Check
                size={13}
                aria-hidden
                className={cn("shrink-0", active ? "text-primary-foreground" : "text-emerald-600 dark:text-emerald-400")}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
