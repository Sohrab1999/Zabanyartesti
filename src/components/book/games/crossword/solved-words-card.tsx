"use client";

// ─── کارت بازشوندهٔ «مرور واژگان این جدول» با تلفظ صوتی استاندارد (GROW-005 / TASK-015) ───

import { useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import { VocabIllustration } from "@/components/book/atlas/vocab-illustration";
import { SpeakButton } from "@/components/book/speak-button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import type { SolvedWordReviewItem } from "./done-summary";

interface SolvedWordsCardProps {
  items: readonly SolvedWordReviewItem[];
}

export function SolvedWordsCard({ items }: SolvedWordsCardProps) {
  const [open, setOpen] = useState(false);

  if (items.length === 0) return null;

  return (
    <Card data-cw-words-review className="border-border/80">
      <CardContent className="p-4">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          data-cw-words-review-toggle
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-1 text-right transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="flex items-center gap-2 text-sm font-black text-foreground">
            <BookOpen size={17} className="shrink-0 text-primary" aria-hidden />
            <span>مرور واژگان این جدول</span>
            <span className="text-xs font-semibold text-muted-foreground tabular-nums">
              ({faNum(items.length)} واژه)
            </span>
          </span>
          <ChevronDown
            size={16}
            aria-hidden
            className={cn(
              "shrink-0 text-muted-foreground transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </button>

        {open && (
          <ul
            aria-label="فهرست واژگان حل‌شده در این جدول"
            className="mt-3 divide-y divide-border/60 rounded-xl border border-border/60 bg-muted/25"
          >
            {items.map((item) => (
              <li
                key={item.id}
                data-cw-review-item
                className="flex items-center justify-between gap-3 px-3 py-2.5 text-right"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <VocabIllustration word={item.word} meaningFa={item.meaning} size="xs" />
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-bold leading-5 text-foreground sm:text-sm">
                      {item.meaning}
                    </p>
                    <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                      <span>
                        {faNum(item.num)} {item.dir === "across" ? "افقی" : "عمودی"}
                      </span>
                      {item.wasHinted && (
                        <>
                          <span aria-hidden>·</span>
                          <span className="text-amber-700 dark:text-amber-400">با راهنما</span>
                        </>
                      )}
                      {item.wasMissed && (
                        <>
                          <span aria-hidden>·</span>
                          <span className="text-destructive">نیاز به مرور</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5" dir="ltr">
                  <SpeakButton text={item.word} size="md" label={`تلفظ واژهٔ ${item.word}`} />
                  <bdi dir="ltr" className="font-en text-sm font-black tracking-wide text-primary">
                    {item.word}
                  </bdi>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
