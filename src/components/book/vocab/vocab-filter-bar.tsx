"use client";

import { AlertTriangle, ArrowUpDown, CheckCircle2, CircleDashed, Clock, Globe2, GraduationCap, Layers, NotebookPen, Star } from "lucide-react";
import { cn, faNum } from "@/lib/utils";
import type { VocabPosFilter, VocabSortMode } from "@/lib/vocab-prefs-store";
import { resolveFlashcardPracticeCtaLabel } from "./blind-recall-helpers";
import {
  computeVocabStatusCounts,
  filterVocabEntries,
  VOCAB_POS_OPTIONS,
  VOCAB_SORT_OPTIONS,
  type VocabStatusCounts,
  type VocabStatusFilter,
} from "./vocab-query-helpers";

export { computeVocabStatusCounts, filterVocabEntries, type VocabStatusCounts, type VocabStatusFilter };

interface VocabStatusFilterBarProps {
  counts: VocabStatusCounts;
  statusFilter: VocabStatusFilter;
  posFilter?: VocabPosFilter;
  sortBy?: VocabSortMode;
  onSelectStatus: (next: VocabStatusFilter) => void;
  onSelectPos?: (next: VocabPosFilter) => void;
  onSelectSort?: (next: VocabSortMode) => void;
  onPracticeFlashcards?: () => void;
}

interface FilterItem { id: VocabStatusFilter; label: string; count: number; icon: React.ReactNode; activeCls: string }

export function VocabStatusFilterBar({
  counts, statusFilter, posFilter = "all", sortBy = "lesson",
  onSelectStatus, onSelectPos, onSelectSort, onPracticeFlashcards,
}: VocabStatusFilterBarProps) {
  const statusItems: FilterItem[] = [
    { id: "all", label: "همه", count: counts.all, icon: <Layers size={12} />, activeCls: "border-primary bg-primary text-primary-foreground shadow-xs" },
    { id: "unlearned", label: "یادگرفته‌نشده", count: counts.unlearned, icon: <CircleDashed size={12} />, activeCls: "border-sky-500/50 bg-sky-500/15 text-sky-700 dark:text-sky-300" },
    { id: "learned", label: "یادگرفته", count: counts.learned, icon: <CheckCircle2 size={12} />, activeCls: "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
    { id: "starred", label: "نشان‌شده", count: counts.starred, icon: <Star size={12} className={cn(statusFilter === "starred" && "fill-amber-500 text-amber-500")} />, activeCls: "border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  ];

  const queueItems: FilterItem[] = [
    { id: "due", label: "نوبت مرور امروز", count: counts.due ?? 0, icon: <Clock size={12} />, activeCls: "border-primary/50 bg-primary/15 text-primary" },
    { id: "noted", label: "دارای یادداشت", count: counts.noted ?? 0, icon: <NotebookPen size={12} />, activeCls: "border-teal-500/50 bg-teal-500/15 text-teal-700 dark:text-teal-300" },
    ...(counts.shared !== undefined && counts.shared > 0
      ? [{ id: "shared" as const, label: "پرتکرار بین کتاب‌ها", count: counts.shared, icon: <Globe2 size={12} />, activeCls: "border-violet-500/50 bg-violet-500/15 text-violet-700 dark:text-violet-300" }]
      : []),
    { id: "hard", label: "واژه‌های سخت", count: counts.hard ?? 0, icon: <AlertTriangle size={12} />, activeCls: "border-rose-500/50 bg-rose-500/15 text-rose-700 dark:text-rose-300" },
  ];

  const renderChip = (item: FilterItem) => {
    const active = statusFilter === item.id;
    return (
      <button
        key={item.id} type="button" aria-pressed={active}
        onClick={() => onSelectStatus(active && item.id !== "all" ? "all" : item.id)}
        className={cn(
          "flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-bold transition-colors active:scale-95",
          active ? item.activeCls : "bg-card/70 text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        {item.icon}<span>{item.label}</span><span className="tabular-nums opacity-85">({faNum(item.count)})</span>
      </button>
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="فیلتر وضعیت تسلط واژگان">
          {statusItems.map(renderChip)}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {onSelectPos && (
            <select value={posFilter} onChange={(e) => onSelectPos(e.target.value as VocabPosFilter)} aria-label="فیلتر نقش دستوری واژگان" className="h-9 rounded-lg border bg-card px-2.5 text-xs font-bold text-foreground focus:border-primary focus:outline-none">
              {VOCAB_POS_OPTIONS.map((opt) => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
            </select>
          )}
          {onSelectSort && (
            <label className="relative flex h-9 items-center">
              <ArrowUpDown size={13} className="pointer-events-none absolute right-2.5 text-primary" aria-hidden />
              <select value={sortBy} onChange={(e) => onSelectSort(e.target.value as VocabSortMode)} aria-label="مرتب‌سازی فهرست واژگان" className="h-9 rounded-lg border bg-card pr-7 pl-2.5 text-xs font-bold text-foreground focus:border-primary focus:outline-none">
                {VOCAB_SORT_OPTIONS.map((opt) => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
              </select>
            </label>
          )}
          {onPracticeFlashcards && (
            <button
              type="button" onClick={onPracticeFlashcards}
              className="flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-primary/45 bg-primary/10 px-3 text-xs font-black text-primary transition-colors hover:bg-primary/20 active:scale-95 sm:min-h-9"
            >
              <GraduationCap size={14} aria-hidden /><span>{resolveFlashcardPracticeCtaLabel(statusFilter)}</span>
            </button>
          )}
        </div>
      </div>

      <div className="-mx-3 flex items-center gap-1.5 overflow-x-auto px-3 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="صف‌های هوشمند واژگان">
        <span className="shrink-0 pl-1 text-[11px] font-bold text-muted-foreground">صف‌های هوشمند:</span>
        {queueItems.map(renderChip)}
      </div>
    </div>
  );
}

const EMPTY_MESSAGES: Partial<Record<VocabStatusFilter, string>> = {
  starred: "هنوز واژه‌ای نشان نزدی — روی ☆ هر کارت بزن تا برای مرور بعدی نشان شود.",
  shared: "در این درس واژه‌ای مشترک با کتاب‌های دیگر یافت نشد.",
  due: "عالی! هیچ واژه‌ای در این محدوده برای مرور امروز باقی نمانده است.",
  noted: "هنوز یادداشتی برای واژه‌های این بخش ثبت نکرده‌ای.",
  hard: "واژهٔ سخت یا خطاداری در این محدوده ثبت نشده است.",
  learned: "هنوز واژه‌ای را در این بخش «یادگرفته» ثبت نکرده‌ای — روی دکمهٔ ✓ هر کارت بزن.",
  unlearned: "عالی! تمام واژگان این بخش را یاد گرفته‌ای.",
};

export function VocabFilterEmptyState({
  statusFilter, hasQuery, hasPosFilter = false, onReset,
}: {
  statusFilter: VocabStatusFilter; hasQuery: boolean; hasPosFilter?: boolean; onReset: () => void;
}) {
  const message = hasQuery || hasPosFilter
    ? "واژه‌ای با این عبارت جست‌وجو یا نقش دستوری در فیلتر فعلی پیدا نشد."
    : (EMPTY_MESSAGES[statusFilter] ?? "واژه‌ای برای نمایش وجود ندارد.");

  return (
    <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed bg-muted/20 p-6 text-center text-xs leading-6 text-muted-foreground">
      <p>{message}</p>
      {(statusFilter !== "all" || hasQuery || hasPosFilter) && (
        <button type="button" onClick={onReset} className="rounded-lg border bg-card px-3.5 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/10">
          نمایش همهٔ واژگان این بخش
        </button>
      )}
    </div>
  );
}
