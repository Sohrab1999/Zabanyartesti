"use client";

import { BookOpen, X } from "lucide-react";
import type { VocabEntry } from "@/data/types";
import { cn } from "@/lib/utils";

interface SelectedWordChipsProps {
  selectedWords: readonly string[];
  onRemove: (word: string) => void;
}

export function SelectedWordChips({ selectedWords, onRemove }: SelectedWordChipsProps) {
  if (selectedWords.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 border-y border-border/60 py-2" aria-label="واژه‌های انتخاب‌شده">
      {selectedWords.map((word) => (
        <button
          key={word}
          type="button"
          onClick={() => onRemove(word)}
          aria-label={`حذف واژه ${word}`}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-primary/35 bg-primary/10 px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/15"
        >
          <span dir="ltr" className="font-en">{word}</span>
          <X size={12} aria-hidden />
        </button>
      ))}
    </div>
  );
}

interface WordSelectorGridProps {
  visibleWords: readonly VocabEntry[];
  selectedWords: readonly string[];
  maxWords: number;
  onlyStarred: boolean;
  starredCount: number;
  onToggleWord: (word: string) => void;
  onResetFilters: () => void;
}

export function WordSelectorGrid({
  visibleWords,
  selectedWords,
  maxWords,
  onlyStarred,
  starredCount,
  onToggleWord,
  onResetFilters,
}: WordSelectorGridProps) {
  if (visibleWords.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border/80 bg-muted/25 px-4 py-6 text-center">
        <BookOpen size={18} className="text-muted-foreground" aria-hidden />
        <p className="text-xs leading-6 text-muted-foreground">
          {onlyStarred && starredCount === 0
            ? "هنوز واژه‌ای در این کتاب نشان‌دار نکرده‌ای — از بخش واژگان روی ستاره کلیک کن."
            : "واژه‌ای مطابق این جستجو پیدا نشد."}
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold text-primary transition-colors hover:border-primary/40"
        >
          {onlyStarred ? "نمایش واژه‌های درس" : "پاک‌کردن جستجو"}
        </button>
      </div>
    );
  }

  return (
    <div className="grid max-h-52 grid-cols-2 gap-1.5 overflow-y-auto pe-1 sm:grid-cols-3" role="group" aria-label="فهرست واژه‌ها">
      {visibleWords.map((entry) => {
        const on = selectedWords.includes(entry.word);
        return (
          <button
            key={`${entry.lesson}-${entry.word}`}
            type="button"
            onClick={() => onToggleWord(entry.word)}
            disabled={!on && selectedWords.length >= maxWords}
            aria-pressed={on}
            title={entry.meaning}
            className={cn(
              "flex min-h-11 flex-col items-start justify-center gap-0.5 rounded-xl border px-2.5 py-1.5 text-right transition-colors disabled:opacity-40",
              on ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/40",
            )}
          >
            <span dir="ltr" className="w-full truncate font-en text-xs font-bold text-foreground">{entry.word}</span>
            <span className="w-full truncate text-[11.5px] text-muted-foreground">{entry.meaning}</span>
          </button>
        );
      })}
    </div>
  );
}
