"use client";

import { AlertTriangle, CheckCircle2, Eye, EyeOff, Table2, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { VerbMaskMode, VerbPatternFilter } from "./grammar-state-model";

export type VerbsLabMode = "table" | "drill";

const PATTERN_OPTIONS: { id: VerbPatternFilter; label: string }[] = [
  { id: "all", label: "همهٔ افعال" },
  { id: "AAA", label: "A-A-A" },
  { id: "ABB", label: "A-B-B" },
  { id: "ABA", label: "A-B-A" },
  { id: "ABC", label: "A-B-C" },
];

const MASK_OPTIONS: { id: VerbMaskMode; label: string }[] = [
  { id: "none", label: "نمایش کامل" },
  { id: "past", label: "پنهان گذشته" },
  { id: "participle", label: "پنهان مفعول" },
  { id: "both", label: "پنهان هر دو" },
];

interface VerbToolbarProps {
  mode: VerbsLabMode;
  onModeChange: (mode: VerbsLabMode) => void;
  patternFilter: VerbPatternFilter;
  onPatternChange: (filter: VerbPatternFilter) => void;
  patternCounts: Record<VerbPatternFilter, number>;
  maskMode: VerbMaskMode;
  onMaskChange: (mask: VerbMaskMode) => void;
  weakOnly: boolean;
  onToggleWeakOnly: () => void;
  weakCount: number;
  masteredCount: number;
  totalCount: number;
}

export function VerbToolbar({
  mode,
  onModeChange,
  patternFilter,
  onPatternChange,
  patternCounts,
  maskMode,
  onMaskChange,
  weakOnly,
  onToggleWeakOnly,
  weakCount,
  masteredCount,
  totalCount,
}: VerbToolbarProps) {
  return (
    <div className="space-y-2.5 rounded-2xl border bg-card/60 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 rounded-xl border bg-muted/60 p-1" role="tablist" aria-label="حالت آزمایشگاه افعال">
          <button
            type="button" role="tab" aria-selected={mode === "table"} onClick={() => onModeChange("table")}
            className={cn(
              "inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:min-h-0",
              mode === "table" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Table2 size={14} aria-hidden /> جدول مرجع
          </button>
          <button
            type="button" role="tab" aria-selected={mode === "drill"} onClick={() => onModeChange("drill")}
            className={cn(
              "inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:min-h-0",
              mode === "drill" ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Target size={14} aria-hidden /> تمرین فعال
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-bold text-muted-foreground tabular-nums">
          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 size={13} aria-hidden /> {faNum(masteredCount)} از {faNum(totalCount)} مسلط
          </span>
          <button
            type="button" onClick={onToggleWeakOnly} aria-pressed={weakOnly}
            className={cn(
              "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-[11.5px] font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:min-h-0",
              weakOnly
                ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            <AlertTriangle size={13} aria-hidden />
            <span>افعال سخت من ({faNum(weakCount)})</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="فیلتر الگوی صرفی افعال">
          {PATTERN_OPTIONS.map((opt) => {
            const active = patternFilter === opt.id;
            return (
              <button
                key={opt.id} type="button" onClick={() => onPatternChange(opt.id)} aria-pressed={active}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-[11.5px] font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:min-h-0",
                  active ? "bg-primary text-primary-foreground shadow-xs" : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                <span className={opt.id !== "all" ? "font-en" : undefined}>{opt.label}</span>
                <span className={cn("text-[11px]", active ? "text-primary-foreground/85" : "text-muted-foreground")}>
                  · {faNum(patternCounts[opt.id])}
                </span>
              </button>
            );
          })}
        </div>

        {mode === "table" && (
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="حالت پوشش خودآزمایی">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
              {maskMode === "none" ? <Eye size={13} aria-hidden /> : <EyeOff size={13} className="text-primary" aria-hidden />}
            </span>
            {MASK_OPTIONS.map((opt) => {
              const active = maskMode === opt.id;
              return (
                <button
                  key={opt.id} type="button" onClick={() => onMaskChange(opt.id)} aria-pressed={active}
                  className={cn(
                    "min-h-10 shrink-0 whitespace-nowrap rounded-lg border px-2.5 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:min-h-0",
                    active ? "border-primary bg-primary/15 text-primary" : "border-transparent bg-muted/60 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
