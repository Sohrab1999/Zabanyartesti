"use client";

import { CheckCircle2, Clock, Layers, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn, faNum } from "@/lib/utils";
import type { ChapterDecadeBucket, ChapterStatusFilter } from "./chapter/contents-filter-logic";

export {
  buildChapterDecadeBuckets, buildSyllabusSubtitle, filterChaptersList, resolveContentsBucketId,
  type ChapterDecadeBucket, type ChapterStatusFilter,
} from "./chapter/contents-filter-logic";

export interface ContentsFilterBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  status: ChapterStatusFilter;
  onStatusChange: (s: ChapterStatusFilter) => void;
  bucketId: string;
  onBucketChange: (id: string) => void;
  buckets: ChapterDecadeBucket[];
  counts: { all: number; learning: number; completed: number };
  filteredCount: number;
}

const FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50";

export function ContentsFilterBar({
  query, onQueryChange, status, onStatusChange, bucketId, onBucketChange, buckets, counts, filteredCount,
}: ContentsFilterBarProps) {
  const statusItems: { id: ChapterStatusFilter; label: string; count: number; icon: typeof Layers }[] = [
    { id: "all", label: "همه", count: counts.all, icon: Layers },
    { id: "learning", label: "در حال یادگیری", count: counts.learning, icon: Clock },
    { id: "completed", label: "تکمیل‌شده", count: counts.completed, icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-3 rounded-2xl border bg-card/80 p-4">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={query} onChange={(e) => onQueryChange(e.target.value)} aria-label="جست‌وجوی فصل"
            placeholder="جست‌وجوی سریع عنوان فصل، شماره درس یا مبحث گرامر…"
            className="h-10 bg-background pr-9 pl-9 text-xs sm:text-sm"
          />
          {query.length > 0 && (
            <button
              type="button" onClick={() => onQueryChange("")} aria-label="پاک کردن جست‌وجو"
              className={cn("absolute left-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", FOCUS_RING)}
            >
              <X size={14} aria-hidden />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="فیلتر وضعیت پیشرفت فصل">
          {statusItems.map((item) => {
            const active = status === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id} type="button" aria-pressed={active} onClick={() => onStatusChange(item.id)}
                className={cn(
                  "flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-bold transition-colors",
                  FOCUS_RING,
                  active ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon size={13} aria-hidden />
                <span>{item.label}</span>
                <span className={cn("text-[11px] tabular-nums", active ? "text-primary-foreground/90" : "text-muted-foreground")}>
                  ({faNum(item.count)})
                </span>
              </button>
            );
          })}
          <span className="mr-auto whitespace-nowrap px-1 text-[11px] font-medium text-muted-foreground tabular-nums lg:mr-1">
            نمایش {faNum(filteredCount)} فصل
          </span>
        </div>
      </div>

      {buckets.length > 0 && (
        <div className="flex snap-x items-center gap-1.5 overflow-x-auto pb-1 pt-0.5" role="tablist" aria-label="دسته‌بندی دهتایی فصل‌ها">
          <button
            type="button" role="tab" aria-selected={bucketId === "all"} onClick={() => onBucketChange("all")}
            className={cn(
              "min-h-9 shrink-0 snap-start whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-bold tabular-nums transition-colors",
              FOCUS_RING,
              bucketId === "all" ? "border-primary/50 bg-primary/12 text-primary" : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            همهٔ فصل‌ها ({faNum(counts.all)})
          </button>
          {buckets.map((b) => (
            <button
              key={b.id} type="button" role="tab" aria-selected={bucketId === b.id} onClick={() => onBucketChange(b.id)}
              className={cn(
                "min-h-9 shrink-0 snap-start whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-bold tabular-nums transition-colors",
                FOCUS_RING,
                bucketId === b.id ? "border-primary/50 bg-primary/12 text-primary" : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {b.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
