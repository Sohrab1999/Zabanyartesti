"use client";

import { Clock, Flame, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn, faNum } from "@/lib/utils";
import type { NotebookQ } from "./notebook-types";

export type NotebookCategoryFilter = "all" | "grammar" | "vocabulary";
export type NotebookSortMode = "newest" | "frequent";

export interface NotebookEntryItem {
  id: string;
  at: string;
  count?: number;
}

export function normalizeNotebookCategory(raw?: string): "grammar" | "vocabulary" | "other" {
  const c = (raw ?? "").trim().toLowerCase();
  if (c === "grammar" || c.includes("گرامر")) return "grammar";
  if (c === "vocabulary" || c === "vocab" || c.includes("واژ")) return "vocabulary";
  return "other";
}

export function extractNotebookLessonOptions(
  entries: readonly NotebookEntryItem[],
  details: Record<string, NotebookQ | undefined>,
): number[] {
  const set = new Set<number>();
  for (const e of entries) {
    const q = details[e.id];
    if (q && typeof q.lesson === "number" && Number.isFinite(q.lesson)) set.add(q.lesson);
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function filterAndSortNotebookEntries<T extends NotebookEntryItem>(
  entries: readonly T[],
  details: Record<string, NotebookQ | undefined>,
  opts: {
    query: string;
    category: NotebookCategoryFilter;
    lesson: number | "all";
    sort: NotebookSortMode;
  },
): T[] {
  const qText = opts.query.trim().toLowerCase();

  const filtered = entries.filter((entry) => {
    const q = details[entry.id];
    if (opts.category !== "all") {
      if (!q || normalizeNotebookCategory(q.category) !== opts.category) return false;
    }
    if (opts.lesson !== "all") {
      if (!q || q.lesson !== opts.lesson) return false;
    }
    if (qText) {
      if (!q) return entry.id.toLowerCase().includes(qText);
      const hay = `${q.text} ${q.options.join(" ")} ${q.explanation ?? ""}`.toLowerCase();
      return hay.includes(qText);
    }
    return true;
  });

  if (opts.sort === "frequent") {
    return [...filtered].sort((a, b) => {
      const diff = (b.count ?? 1) - (a.count ?? 1);
      if (diff !== 0) return diff;
      return (b.at || "").localeCompare(a.at || "");
    });
  }

  return [...filtered];
}

export interface NotebookFilterBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  category: NotebookCategoryFilter;
  onCategoryChange: (c: NotebookCategoryFilter) => void;
  lesson: number | "all";
  onLessonChange: (l: number | "all") => void;
  sort: NotebookSortMode;
  onSortChange: (s: NotebookSortMode) => void;
  lessonOptions: readonly number[];
  totalCount: number;
  filteredCount: number;
}

export function NotebookFilterBar({
  query, onQueryChange, category, onCategoryChange, lesson, onLessonChange,
  sort, onSortChange, lessonOptions, totalCount, filteredCount,
}: NotebookFilterBarProps) {
  const catItems: { id: NotebookCategoryFilter; label: string }[] = [
    { id: "all", label: "همه" },
    { id: "grammar", label: "گرامر" },
    { id: "vocabulary", label: "واژگان" },
  ];

  return (
    <div className="space-y-2.5 rounded-2xl border bg-card/75 p-3 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="جست‌وجو در صورت سؤال، گزینه‌ها یا توضیح خطا…"
            aria-label="جست‌وجو در دفتر خطاها"
            className="h-9 bg-background pr-8 pl-8 text-xs"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="پاک کردن جست‌وجو"
              className="absolute left-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <X size={13} aria-hidden />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {catItems.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => onCategoryChange(c.id)}
              className={cn(
                "h-8 rounded-xl border px-2.5 text-[11px] font-bold transition-all",
                category === c.id
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "bg-background text-muted-foreground hover:bg-muted",
              )}
            >
              {c.label}
            </button>
          ))}

          <button
            type="button"
            aria-pressed={sort === "frequent"}
            onClick={() => onSortChange(sort === "newest" ? "frequent" : "newest")}
            className={cn(
              "flex h-8 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-bold transition-all",
              sort === "frequent"
                ? "border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "bg-background text-muted-foreground hover:bg-muted",
            )}
          >
            {sort === "frequent" ? <Flame size={12} aria-hidden /> : <Clock size={12} aria-hidden />}
            {sort === "frequent" ? "پرتکرارترین" : "جدیدترین"}
          </button>

          <span className="px-1 text-[11px] font-bold tabular-nums text-muted-foreground">
            {faNum(filteredCount)} از {faNum(totalCount)}
          </span>
        </div>
      </div>

      {lessonOptions.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            aria-pressed={lesson === "all"}
            onClick={() => onLessonChange("all")}
            className={cn(
              "shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-all",
              lesson === "all" ? "border-primary/50 bg-primary/15 text-primary" : "bg-background text-muted-foreground",
            )}
          >
            همه درس‌ها
          </button>
          {lessonOptions.map((ls) => (
            <button
              key={ls}
              type="button"
              aria-pressed={lesson === ls}
              onClick={() => onLessonChange(ls)}
              className={cn(
                "shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-bold tabular-nums transition-all",
                lesson === ls ? "border-primary/50 bg-primary/15 text-primary" : "bg-background text-muted-foreground",
              )}
            >
              {ls === 0 ? "مرور" : `درس ${faNum(ls)}`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
