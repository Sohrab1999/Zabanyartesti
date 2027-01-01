"use client";

import { ArrowLeft, RotateCcw } from "lucide-react";
import type { RankedNextAction } from "@/lib/next-action";
import { cn, faNum } from "@/lib/utils";
import type { ViewId } from "../../app-header";
import { ACTION_META, actionCopy, DOMAIN_STYLES } from "../../next-action/next-action-copy";
import { applyNextActionNavigation } from "../../next-action/use-next-action-queue";

/**
 * نوار تعاملی پیش‌نمایش صف (گزینه‌های #۲ و #۳) در مرکز فرماندهی امروز.
 * هر گزینه به‌عنوان میانبر لمسی `min-h-10` با عنوان واقعی (`shortLabel`) و زمان تقریبی عمل می‌کند.
 */
export function QueuePreviewBar({
  upcoming,
  hasSnoozed,
  onResetSnooze,
  onNavigate,
}: {
  upcoming: readonly RankedNextAction[];
  hasSnoozed: boolean;
  onResetSnooze: () => void;
  onNavigate: (v: ViewId) => void;
}) {
  const items = upcoming.slice(0, 2);
  if (items.length === 0 && !hasSnoozed) return null;

  return (
    <div className="space-y-2 border-t border-border/50 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="font-semibold">بعدی در صف امروز</span>
        {hasSnoozed && (
          <button
            type="button"
            onClick={onResetSnooze}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
          >
            <RotateCcw size={13} aria-hidden="true" />
            بازگشت به اولویت ۱
          </button>
        )}
      </div>

      {items.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {items.map((item) => {
            const meta = ACTION_META[item.id];
            const copy = actionCopy(item);
            const Icon = meta.icon;
            const style = DOMAIN_STYLES[meta.domain];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => applyNextActionNavigation(item, item.target, true, onNavigate)}
                className="group flex min-h-10 w-full min-w-0 max-w-full items-center gap-2.5 overflow-hidden rounded-xl border border-border/70 bg-background/80 px-3 py-2 text-right transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                <span
                  className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", style.chip)}
                  aria-hidden="true"
                >
                  <Icon size={14} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-foreground">
                    {copy.shortLabel}
                  </span>
                  <span className="block text-[11px] text-muted-foreground tabular-nums">
                    ~{faNum(item.estimatedMinutes)} دقیقه
                  </span>
                </span>
                <ArrowLeft
                  size={14}
                  className="shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-foreground"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
