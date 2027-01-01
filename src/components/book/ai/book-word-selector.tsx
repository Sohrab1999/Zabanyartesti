"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Dices, Search, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { VocabEntry } from "@/data/types";
import { useBook } from "@/lib/book-context";
import { useStarredWords } from "@/lib/star-store";
import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";
import { filterBookSelectorWords } from "./tutor-helpers";
import { SelectedWordChips, WordSelectorGrid } from "./word-selector-grid";

export interface BookWordSelectorProps {
  title: string;
  titleIcon?: ReactNode;
  lessons: readonly { lesson: number; label: string }[];
  lesson: number;
  onLessonChange: (lesson: number) => void;
  lessonWords: readonly VocabEntry[];
  allWords: readonly VocabEntry[];
  selectedWords: readonly string[];
  onToggleWord: (word: string) => void;
  onClearWords: () => void;
  onSmartPick: (pool?: readonly VocabEntry[]) => void;
  smartPickLabel: string;
  query: string;
  onQueryChange: (q: string) => void;
  maxWords: number;
  rangeHint?: string;
}

export function BookWordSelector({
  title, titleIcon, lessons, lesson, onLessonChange, lessonWords, allWords,
  selectedWords, onToggleWord, onClearWords, onSmartPick, smartPickLabel,
  query, onQueryChange, maxWords, rangeHint,
}: BookWordSelectorProps) {
  const { bookId } = useBook();
  const { starred, count: starredCount } = useStarredWords();
  const [scopedBook, setScopedBook] = useState<string | null>(bookId);
  const [onlyStarredRaw, setOnlyStarred] = useState(false);

  if (scopedBook !== bookId) {
    setScopedBook(bookId);
    setOnlyStarred(false);
  }

  const onlyStarred = scopedBook === bookId ? onlyStarredRaw : false;

  const visibleWords = useMemo(
    () => filterBookSelectorWords(lessonWords, allWords, onlyStarred, starred, query),
    [lessonWords, allWords, onlyStarred, starred, query],
  );

  const smartPool = useMemo(
    () => (onlyStarred && visibleWords.length > 0 ? visibleWords : lessonWords),
    [onlyStarred, visibleWords, lessonWords],
  );

  return (
    <Card className="border-border/80 bg-card/70">
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="flex items-center gap-1.5 text-[13px] font-black text-foreground">
              {titleIcon}
              <span>{title}</span>
            </p>
            <span className="text-xs font-medium tabular-nums text-muted-foreground">
              · {faNum(selectedWords.length)} از {faNum(maxWords)}
              {rangeHint ? ` (${rangeHint})` : ""}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button" variant="outline" size="sm"
              className="min-h-9 gap-1.5 rounded-lg px-3 text-xs font-bold"
              onClick={() => onSmartPick(smartPool)}
            >
              <Dices size={14} aria-hidden />
              <span>{smartPickLabel}</span>
            </Button>
            {selectedWords.length > 0 && (
              <button
                type="button" onClick={onClearWords}
                className="min-h-9 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="پاک کردن واژه‌های انتخاب‌شده"
              >
                پاک‌کردن همه
              </button>
            )}
          </div>
        </div>

        <SelectedWordChips selectedWords={selectedWords} onRemove={onToggleWord} />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-1 items-center gap-1.5 overflow-x-auto pb-0.5" role="group" aria-label="فیلتر منبع واژگان">
            <button
              type="button"
              onClick={() => setOnlyStarred((v) => !v)}
              aria-pressed={onlyStarred}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-bold tabular-nums transition-colors sm:h-9 sm:min-h-0",
                onlyStarred
                  ? "border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              <Star size={13} aria-hidden />
              <span>واژه‌های نشان‌دار من</span>
              {starredCount > 0 && <span>({faNum(starredCount)})</span>}
            </button>

            {lessons.map((l) => {
              const active = !onlyStarred && lesson === l.lesson;
              return (
                <button
                  key={l.lesson}
                  type="button"
                  onClick={() => { setOnlyStarred(false); onLessonChange(l.lesson); }}
                  aria-pressed={active}
                  className={cn(
                    "min-h-10 shrink-0 whitespace-nowrap rounded-lg border px-3 text-xs font-bold transition-colors sm:h-9 sm:min-h-0",
                    active
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  {l.label}
                </button>
              );
            })}
          </div>

          <div className="relative min-w-[180px] flex-1 sm:w-56 sm:flex-none">
            <Search size={14} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              value={query} onChange={(e) => onQueryChange(e.target.value)}
              placeholder="جستجوی واژه یا معنی..." aria-label="جستجوی واژه یا معنی"
              className="min-h-10 rounded-lg bg-card pe-8 ps-9 text-xs sm:h-9 sm:min-h-0"
            />
            {query && (
              <button
                type="button" onClick={() => onQueryChange("")} aria-label="پاک کردن جستجو"
                className="absolute end-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X size={13} aria-hidden />
              </button>
            )}
          </div>
        </div>

        <WordSelectorGrid
          visibleWords={visibleWords}
          selectedWords={selectedWords}
          maxWords={maxWords}
          onlyStarred={onlyStarred}
          starredCount={starredCount}
          onToggleWord={onToggleWord}
          onResetFilters={() => { setOnlyStarred(false); onQueryChange(""); }}
        />
      </CardContent>
    </Card>
  );
}
