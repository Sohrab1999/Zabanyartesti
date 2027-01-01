"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Eye, EyeOff, MessageSquareQuote, XCircle } from "lucide-react";
import type { GrammarExample } from "@/data/types";
import { parseGrammarExample } from "@/lib/grammar-presentation/rich-text-parser";
import { cn } from "@/lib/utils";
import { SpeakButton } from "../../speak-button";
import { ClickableEnText } from "../../word-lookup";

/**
 * کارت مثال‌های صوتی درسنامه با تشخیص خودکار جملات تقابلی (`✗ نادرست / ✓ درست`)،
 * پوشش هوشمند ترجمه و دکمهٔ محلی نمایش/مخفی همهٔ ترجمه‌ها.
 */
export function GrammarExamplesCard({
  title,
  items,
  hideTranslations = false,
}: {
  title?: string;
  items: readonly GrammarExample[];
  hideTranslations?: boolean;
}) {
  const parsedItems = useMemo(() => items.map(parseGrammarExample), [items]);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [allOpen, setAllOpen] = useState(false);

  function toggleOne(idx: number) {
    if (!hideTranslations) return;
    setRevealed((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  function toggleAll() {
    const next = !allOpen;
    setAllOpen(next);
    const map: Record<number, boolean> = {};
    parsedItems.forEach((_, i) => {
      map[i] = next;
    });
    setRevealed(map);
  }

  return (
    <section className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {title && (
          <h4 className="flex items-center gap-1.5 text-[14.5px] font-bold text-foreground">
            <MessageSquareQuote size={15} className="shrink-0 text-primary" aria-hidden />
            <span>{title}</span>
          </h4>
        )}
        {hideTranslations && parsedItems.length > 1 && (
          <button
            type="button"
            onClick={toggleAll}
            aria-pressed={allOpen}
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border/80 bg-card px-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            {allOpen ? <EyeOff size={13} aria-hidden /> : <Eye size={13} aria-hidden />}
            <span>{allOpen ? "مخفی کردن ترجمه‌ها" : "نمایش همهٔ ترجمه‌ها"}</span>
          </button>
        )}
      </div>

      <div className="divide-y divide-border/60 rounded-xl border border-border/80 bg-card/40">
        {parsedItems.map((ex, i) => {
          const isRevealed = !hideTranslations || allOpen || Boolean(revealed[i]);
          return (
            <div key={i} className="space-y-2 p-3.5 sm:p-4">
              {ex.isContrastive && ex.wrongEn && (
                <div
                  data-contrastive-example="true"
                  className="flex flex-wrap items-baseline gap-2 rounded-lg bg-rose-500/[0.06] px-3 py-2 dark:bg-rose-400/[0.08]"
                >
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-300">
                    <XCircle size={13} aria-hidden />
                    <span>نادرست:</span>
                  </span>
                  <bdi
                    dir="ltr"
                    className="font-en text-[14px] font-medium text-muted-foreground line-through decoration-rose-500/60"
                  >
                    {ex.wrongEn}
                  </bdi>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start sm:gap-x-3 sm:gap-y-2">
                <div className="order-1 min-w-0 space-y-1 sm:order-2">
                  {ex.isContrastive && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 size={13} aria-hidden />
                      <span>ساختار درست</span>
                    </span>
                  )}
                  <ClickableEnText
                    text={ex.rightEn}
                    highlightTargets
                    className="font-en block text-left text-[15px] font-semibold leading-7 text-foreground [&_.lookup-word]:px-0 [&_.lookup-word]:mx-0"
                  />
                </div>

                {ex.translationFa && (
                  <div
                    onClick={() => toggleOne(i)}
                    role={hideTranslations ? "button" : undefined}
                    tabIndex={hideTranslations ? 0 : undefined}
                    aria-expanded={hideTranslations ? isRevealed : undefined}
                    onKeyDown={(e) => {
                      if (hideTranslations && (e.key === "Enter" || e.key === " ")) {
                        e.preventDefault();
                        toggleOne(i);
                      }
                    }}
                    className={cn(
                      "order-2 border-t border-border/40 pt-2 sm:order-3 sm:col-span-2",
                      hideTranslations &&
                        "cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                    )}
                  >
                    <p
                      className={cn(
                        "max-w-[66ch] text-right text-[13.5px] leading-7 text-muted-foreground transition-all",
                        !isRevealed && "select-none opacity-65 blur-[4px]",
                      )}
                    >
                      {ex.translationFa}
                    </p>
                    {hideTranslations && !isRevealed && (
                      <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                        <Eye size={12} aria-hidden />
                        <span>نمایش ترجمهٔ مثال</span>
                      </span>
                    )}
                  </div>
                )}

                <div className="order-3 flex items-center justify-end sm:order-1 sm:justify-start">
                  <SpeakButton text={ex.rightEn} showSlow />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
