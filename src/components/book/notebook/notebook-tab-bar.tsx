"use client";

import { Bookmark, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";

export type NotebookTabId = "mistakes" | "sentences";

interface NotebookTabBarProps {
  activeTab: NotebookTabId;
  mistakesCount: number;
  savedCount: number;
  onSelect: (tab: NotebookTabId) => void;
}

export function NotebookTabBar({
  activeTab,
  mistakesCount,
  savedCount,
  onSelect,
}: NotebookTabBarProps) {
  return (
    <div
      className="inline-flex w-fit items-center gap-1 rounded-xl border bg-muted/40 p-1"
      role="tablist"
      aria-label="بخش‌های دفترچه"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "mistakes"}
        onClick={() => onSelect("mistakes")}
        className={cn(
          "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 text-[12px] font-bold transition-colors tabular-nums",
          activeTab === "mistakes" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Target size={14} aria-hidden /> خطاهای آزمون ({faNum(mistakesCount)})
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "sentences"}
        onClick={() => onSelect("sentences")}
        className={cn(
          "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 text-[12px] font-bold transition-colors tabular-nums",
          activeTab === "sentences" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Bookmark size={14} aria-hidden /> جملات ذخیره‌شده ({faNum(savedCount)})
      </button>
    </div>
  );
}
