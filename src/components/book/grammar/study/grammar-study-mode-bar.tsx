"use client";

import { BookOpenText, Eye, EyeOff, Layers, Zap } from "lucide-react";
import { faNum } from "@/lib/class-store";
import { cn } from "@/lib/utils";
import type { StudyViewMode } from "../grammar-state-model";

export interface GrammarStudyModeBarProps {
  mode: StudyViewMode;
  onChangeMode: (mode: StudyViewMode) => void;
  canGuide: boolean;
  sectionCount: number;
  hideTranslations: boolean;
  onToggleHideTranslations: () => void;
}

const MODE_ITEMS: readonly {
  id: StudyViewMode;
  label: string;
  Icon: typeof Layers;
}[] = [
  { id: "guided", label: "گام‌به‌گام", Icon: Layers },
  { id: "full", label: "نمای کامل", Icon: BookOpenText },
  { id: "cheatsheet", label: "مرور سریع", Icon: Zap },
];

/**
 * نوار کنترل‌های مطالعه کنار محتوا:
 * سوییچ سگمنت‌شدهٔ ۳ حالت (`گام‌به‌گام` / `نمای کامل` / `مرور سریع`) + پوشش هوشمند ترجمه.
 */
export function GrammarStudyModeBar({
  mode,
  onChangeMode,
  canGuide,
  sectionCount,
  hideTranslations,
  onToggleHideTranslations,
}: GrammarStudyModeBarProps) {
  return (
    <div
      data-study-mode-bar="true"
      className="flex flex-wrap items-center justify-between gap-2.5"
    >
      <div
        role="tablist"
        aria-label="حالت مطالعهٔ درسنامه"
        className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-border/70 bg-muted/40 p-1"
      >
        {MODE_ITEMS.map(({ id, label, Icon }) => {
          const isActive = mode === id;
          const showCount = id === "guided" && canGuide && sectionCount > 1;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-study-mode-tab={id}
              onClick={() => onChangeMode(id)}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8",
                isActive
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon size={14} className={isActive ? "text-primary" : undefined} aria-hidden />
              <span>{label}</span>
              {showCount && (
                <span className="hidden text-[11px] font-medium text-muted-foreground tabular-nums sm:inline">
                  ({faNum(sectionCount)})
                </span>
              )}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onToggleHideTranslations}
        aria-pressed={hideTranslations}
        data-study-translation-toggle="true"
        className={cn(
          "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9",
          hideTranslations
            ? "border-primary/40 bg-primary/10 text-primary"
            : "border-border/70 bg-card text-muted-foreground hover:text-foreground",
        )}
      >
        {hideTranslations ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
        <span>{hideTranslations ? "ترجمه‌ها: مخفی با لمس" : "پوشش هوشمند ترجمه"}</span>
      </button>
    </div>
  );
}
