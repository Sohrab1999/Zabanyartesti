"use client";

import { BookOpen, Check, Copy, Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { WINDOW_OPTIONS, type FetchStatus } from "./kpi-helpers";

export type KpiScopeMode = "book" | "all";

interface KpiToolbarProps {
  days: number;
  scope: KpiScopeMode;
  activeBookLabel: string | null;
  status: FetchStatus;
  canExport: boolean;
  copied: boolean;
  onSelectDays: (d: number) => void;
  onSelectScope: (next: KpiScopeMode) => void;
  onRefresh: () => void;
  onCopySummary: () => void;
  onDownloadCsv: () => void;
}

/**
 * نوار کنترل‌های داشبورد KPI: سوییچ کتاب فعال / همهٔ کتاب‌ها، پنجرهٔ زمانی، نوسازی واقعی و خروجی معلم.
 */
export function KpiToolbar({
  days,
  scope,
  activeBookLabel,
  status,
  canExport,
  copied,
  onSelectDays,
  onSelectScope,
  onRefresh,
  onCopySummary,
  onDownloadCsv,
}: KpiToolbarProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {activeBookLabel ? (
          <div
            className="inline-flex max-w-full rounded-xl border border-border/70 bg-muted/50 p-1"
            role="group"
            aria-label="دامنهٔ کتاب گزارش"
          >
            <button
              type="button"
              onClick={() => onSelectScope("book")}
              aria-pressed={scope === "book"}
              className={cn(
                "inline-flex min-h-9 max-w-[190px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                scope === "book"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <BookOpen size={13} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
              <span className="truncate">این کتاب ({activeBookLabel})</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectScope("all")}
              aria-pressed={scope === "all"}
              className={cn(
                "min-h-9 whitespace-nowrap rounded-lg px-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                scope === "all"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              همهٔ کتاب‌ها
            </button>
          </div>
        ) : (
          <span className="text-xs font-semibold text-muted-foreground">دامنه: همهٔ کتاب‌ها</span>
        )}

        <div
          className="inline-flex rounded-xl border border-border/70 bg-muted/50 p-1"
          role="group"
          aria-label="پنجرهٔ زمانی تجمیع"
        >
          {WINDOW_OPTIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onSelectDays(d)}
              aria-pressed={days === d}
              className={cn(
                "min-h-9 whitespace-nowrap rounded-lg px-3 text-xs font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                days === d
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {faNum(d)} روز
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCopySummary}
            disabled={!canExport}
            className="min-h-9 gap-1.5 rounded-lg px-2.5 text-xs font-semibold"
          >
            {copied ? (
              <Check size={14} className="text-emerald-600 dark:text-emerald-400" aria-hidden />
            ) : (
              <Copy size={14} aria-hidden />
            )}
            {copied ? "کپی شد" : "کپی خلاصه"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onDownloadCsv}
            disabled={!canExport}
            className="min-h-9 gap-1.5 rounded-lg px-2.5 text-xs font-semibold"
          >
            <Download size={14} aria-hidden />
            دانلود CSV
          </Button>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onRefresh}
          aria-label="نوسازی داشبورد"
          className="min-h-9 gap-1.5 rounded-lg px-3 text-xs font-bold text-muted-foreground hover:text-foreground"
        >
          <RefreshCw size={14} className={cn(status === "loading" && "animate-spin")} aria-hidden />
          {status === "loading" ? "در حال نوسازی…" : "نوسازی"}
        </Button>
      </div>
    </div>
  );
}
