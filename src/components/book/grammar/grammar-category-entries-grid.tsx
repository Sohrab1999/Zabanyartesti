"use client";

import { Eye } from "lucide-react";
import { faNum } from "@/lib/class-store";
import { cn } from "@/lib/utils";
import { ClickableEnText } from "../word-lookup";
import type { GlossaryCategory } from "./grammar-category-table-parser";

export function GrammarCategoryEntriesGrid({
  category,
  hideTranslations,
  revealedKeys,
  onToggleReveal,
}: {
  category: GlossaryCategory;
  hideTranslations: boolean;
  revealedKeys: Record<string, boolean>;
  onToggleReveal: (key: string) => void;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/60 bg-muted/35 px-4 py-2.5">
        <p className="text-[13.5px] font-bold leading-6 text-foreground">
          <span className="ml-1 font-bold text-primary tabular-nums">{category.indexLabel})</span>
          {category.title}
        </p>
        <span className="text-xs font-medium text-muted-foreground tabular-nums whitespace-nowrap">
          {faNum(category.entries.length)} مورد
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-5 gap-y-1 p-4 sm:grid-cols-3 lg:grid-cols-4">
        {category.entries.map((entry, idx) => {
          const revealKey = `${category.id}-${idx}`;
          const isRevealed = !hideTranslations || Boolean(revealedKeys[revealKey]);
          return (
            <div
              key={revealKey}
              className="flex flex-col items-start border-b border-border/45 py-2 transition-colors hover:bg-muted/25"
            >
              <ClickableEnText
                text={entry.en}
                highlightTargets
                className="font-en inline-block text-left text-[14px] font-semibold leading-6 text-foreground [&_.lookup-word]:px-0 [&_.lookup-word]:mx-0"
              />
              {entry.fa &&
                (hideTranslations ? (
                  <button
                    type="button"
                    onClick={() => onToggleReveal(revealKey)}
                    aria-pressed={isRevealed}
                    className="mt-1 flex min-h-8 items-center justify-between gap-1 rounded text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                  >
                    <span
                      className={cn(
                        "text-[13px] leading-5 text-muted-foreground transition-all",
                        !isRevealed && "select-none opacity-65 blur-[4px]",
                      )}
                    >
                      {entry.fa}
                    </span>
                    {!isRevealed && (
                      <Eye size={12} className="shrink-0 text-primary" aria-hidden />
                    )}
                  </button>
                ) : (
                  <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{entry.fa}</p>
                ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
