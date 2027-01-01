"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Layers, LayoutGrid, Table2 } from "lucide-react";
import { faNum } from "@/lib/class-store";
import { scheduleScrollToReadingStart } from "@/lib/scroll-to-reading-start";
import { cn } from "@/lib/utils";
import { GrammarCategoryEntriesGrid } from "./grammar-category-entries-grid";
import type { GlossaryCategory } from "./grammar-category-table-parser";

export function GrammarCategoryGlossary({
  title,
  categories,
  hideTranslations = false,
}: {
  title?: string;
  categories: readonly GlossaryCategory[];
  hideTranslations?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  const safeIndex = Math.min(activeIndex, Math.max(categories.length - 1, 0));
  const activeCategory = categories[safeIndex];
  const totalCount = categories.reduce((sum, cat) => sum + cat.entries.length, 0);

  function toggleReveal(key: string) {
    if (!hideTranslations) return;
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function selectCategory(idx: number) {
    setActiveIndex(idx);
    setShowAll(false);
    scheduleScrollToReadingStart(() => sectionRef.current, { onlyIfOutOfView: true });
  }

  return (
    <section ref={sectionRef} className="scroll-mt-24 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          {title && (
            <h4 className="flex items-center gap-1.5 text-[14.5px] font-bold text-foreground">
              <Table2 size={15} className="shrink-0 text-primary" aria-hidden />
              <span>{title}</span>
            </h4>
          )}
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {faNum(categories.length)} دسته · {faNum(totalCount)} مورد
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          aria-pressed={showAll}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border/80 bg-card px-3 py-1 text-xs font-semibold text-foreground whitespace-nowrap transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9"
        >
          {showAll ? <Layers size={13} aria-hidden /> : <LayoutGrid size={13} aria-hidden />}
          <span>{showAll ? "نمای تک‌دسته" : `نمایش همه (${faNum(categories.length)})`}</span>
        </button>
      </div>

      <div
        role="tablist"
        aria-label={title ?? "انتخاب دسته"}
        className="flex flex-wrap items-center gap-1.5 rounded-xl bg-muted/45 p-1.5"
      >
        {categories.map((cat, idx) => {
          const isSelected = !showAll && idx === safeIndex;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => selectCategory(idx)}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9",
                isSelected
                  ? "bg-background text-primary shadow-xs ring-1 ring-border/70"
                  : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
              )}
            >
              <span className="text-[11.5px] opacity-75 tabular-nums">{cat.indexLabel}.</span>
              <span>{cat.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-border/80 bg-card/40">
        {showAll ? (
          <div className="divide-y divide-border/70">
            {categories.map((cat) => (
              <GrammarCategoryEntriesGrid
                key={cat.id}
                category={cat}
                hideTranslations={hideTranslations}
                revealedKeys={revealedKeys}
                onToggleReveal={toggleReveal}
              />
            ))}
          </div>
        ) : (
          activeCategory && (
            <>
              <GrammarCategoryEntriesGrid
                category={activeCategory}
                hideTranslations={hideTranslations}
                revealedKeys={revealedKeys}
                onToggleReveal={toggleReveal}
              />
              <div className="flex items-center justify-between gap-2 border-t border-border/60 bg-muted/20 px-3.5 py-2">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => selectCategory(Math.max(0, safeIndex - 1))}
                  className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-foreground whitespace-nowrap transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9"
                >
                  <ChevronRight size={14} aria-hidden />
                  <span>دسته قبلی</span>
                </button>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  دسته {faNum(safeIndex + 1)} از {faNum(categories.length)}
                </span>
                <button
                  type="button"
                  disabled={safeIndex >= categories.length - 1}
                  onClick={() => selectCategory(Math.min(categories.length - 1, safeIndex + 1))}
                  className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-foreground whitespace-nowrap transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9"
                >
                  <span>دسته بعدی</span>
                  <ChevronLeft size={14} aria-hidden />
                </button>
              </div>
            </>
          )
        )}
      </div>
    </section>
  );
}
