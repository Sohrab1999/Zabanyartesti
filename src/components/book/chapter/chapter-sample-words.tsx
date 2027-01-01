"use client";

import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { VocabEntry } from "@/data/types";
import { cn, faNum } from "@/lib/utils";
import { SpeakButton } from "../speak-button";

export function ChapterSampleWords({
  words,
  learned,
  onOpenVocab,
}: {
  words: readonly VocabEntry[];
  learned: ReadonlySet<string>;
  onOpenVocab: () => void;
}) {
  const sample = words.slice(0, 8);
  if (sample.length === 0) return null;

  return (
    <section className="rounded-2xl border bg-card p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-foreground">نمونه واژه‌های این درس (با تلفظ صوتی)</h3>
        <Button type="button" variant="outline" size="sm" className="min-h-9 text-xs font-semibold tabular-nums" onClick={onOpenVocab}>
          همه واژه‌ها ({faNum(words.length)})
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {sample.map((w) => {
          const isLearned = learned.has(w.word);
          return (
            <div
              key={w.word}
              className={cn(
                "flex flex-col justify-between rounded-xl border bg-card p-3 transition-colors hover:border-primary/40",
                isLearned && "border-emerald-500/40 bg-emerald-500/5",
              )}
            >
              <div className="flex items-center justify-between gap-1">
                {isLearned ? (
                  <CheckCircle2 size={13} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="یادگرفته‌شده" />
                ) : (
                  <span className="text-[11px] text-muted-foreground/70">واژه</span>
                )}
                <SpeakButton text={w.word} size="sm" />
              </div>
              <button
                type="button"
                onClick={onOpenVocab}
                className="mt-1.5 w-full rounded-lg text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span dir="ltr" className="font-en block truncate text-[13px] font-bold text-primary hover:underline">{w.word}</span>
                <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{w.meaning}</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
