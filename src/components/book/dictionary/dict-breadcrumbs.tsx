"use client";

import { ChevronLeft, History, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DictBreadcrumbsProps {
  trail: readonly string[];
  onSelectIndex: (index: number) => void;
  onClear: () => void;
}

/** مسیر مرور زنجیره‌ای واژه‌ها در دیکشنری جامع (مثلاً come › arrive › reach) */
export function DictBreadcrumbs({ trail, onSelectIndex, onClear }: DictBreadcrumbsProps) {
  if (trail.length < 2) return null;

  return (
    <nav
      aria-label="مسیر مرور واژه‌ها"
      className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/30 px-3 py-1.5 text-xs"
    >
      <span className="flex shrink-0 items-center gap-1 text-[11px] font-bold text-muted-foreground">
        <History size={13} className="text-primary" aria-hidden />
        <span className="hidden sm:inline">مسیر مرور:</span>
      </span>

      <ol dir="ltr" className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto font-en">
        {trail.map((word, idx) => {
          const isCurrent = idx === trail.length - 1;
          return (
            <li key={`${word}-${idx}`} className="flex shrink-0 items-center gap-1">
              {idx > 0 && <ChevronLeft size={12} className="rotate-180 text-muted-foreground/60" aria-hidden />}
              <button
                type="button"
                aria-current={isCurrent ? "page" : undefined}
                disabled={isCurrent}
                onClick={() => onSelectIndex(idx)}
                className={cn(
                  "min-h-7 rounded-md px-2 py-0.5 text-xs transition-colors",
                  isCurrent
                    ? "bg-primary/12 font-black text-primary"
                    : "font-semibold text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {word}
              </button>
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        onClick={onClear}
        aria-label="پاک کردن مسیر مرور"
        title="پاک کردن مسیر مرور"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <X size={13} aria-hidden />
      </button>
    </nav>
  );
}
