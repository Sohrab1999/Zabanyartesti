"use client";

import { CheckCircle2, Dices, Flame, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";
import type { VocabEntry } from "@/data/types";
import { normalizeWordKey, type SpeakingStatusFilter } from "./speaking-prefs";

const STATUS_TABS: { id: SpeakingStatusFilter; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "due", label: "مرور امروز (SRS)" },
  { id: "unpracticed", label: "تمرین‌نشده" },
  { id: "weak", label: "نیاز به تلاش" },
  { id: "mastered", label: "مسلط (۸۰٪+)" },
];

export function SayItWordGrid({
  pool, totalInLesson, currentWord, wordScores, statusFilter, onStatusFilterChange,
  searchQuery, onSearchQueryChange, dueCount = 0, weakCount = 0, onStartWeakPractice,
  onSelectWord, onPickRandom, disabled,
}: {
  pool: VocabEntry[];
  totalInLesson: number;
  currentWord?: string;
  wordScores: Record<string, number>;
  statusFilter: SpeakingStatusFilter;
  onStatusFilterChange: (f: SpeakingStatusFilter) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  dueCount?: number;
  weakCount?: number;
  onStartWeakPractice?: () => void;
  onSelectWord: (idx: number) => void;
  onPickRandom: () => void;
  disabled: boolean;
}) {
  return (
    <Card className="border bg-card/60">
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black text-foreground">
            فهرست واژه‌های درس{" "}
            <span className="font-normal tabular-nums text-muted-foreground">
              ({faNum(pool.length)} از {faNum(totalInLesson)} واژه)
            </span>
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {weakCount > 0 && onStartWeakPractice && (
              <Button
                type="button" variant="secondary" size="sm"
                className="min-h-10 gap-1.5 rounded-xl px-3.5 text-xs font-bold"
                onClick={onStartWeakPractice} disabled={disabled}
              >
                <Flame size={14} className="text-amber-600 dark:text-amber-400" aria-hidden />
                تمرین واژگان ضعیف ({faNum(weakCount)})
              </Button>
            )}
            <Button
              type="button" variant="outline" size="sm"
              className="min-h-10 gap-1.5 rounded-xl px-3.5 text-xs"
              onClick={onPickRandom} disabled={disabled || pool.length < 2}
            >
              <Dices size={14} aria-hidden /> واژه تصادفی
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="فیلتر وضعیت تمرین واژه">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id} type="button" onClick={() => onStatusFilterChange(tab.id)}
                aria-pressed={statusFilter === tab.id}
                className={cn(
                  "whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold tabular-nums transition-colors",
                  statusFilter === tab.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}{tab.id === "due" && dueCount > 0 ? ` (${faNum(dueCount)})` : ""}
              </button>
            ))}
          </div>

          <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
            <Search size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery} onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="جستجوی واژه یا معنی..." className="h-9 rounded-xl pr-8 text-xs"
            />
          </div>
        </div>

        {pool.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">
            با این فیلتر واژه‌ای یافت نشد — فیلتر را روی «همه» بگذار یا درس دیگری انتخاب کن.
          </p>
        ) : (
          <div
            className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6"
            aria-label="فهرست واژه‌های این درس"
          >
            {pool.map((w, i) => {
              const score = wordScores[normalizeWordKey(w.word)];
              const isSelected = currentWord === w.word;
              const isMastered = typeof score === "number" && score >= 80;
              return (
                <button
                  key={`${w.word}-${i}`} type="button" onClick={() => onSelectWord(i)}
                  aria-pressed={isSelected} disabled={disabled}
                  className={cn(
                    "relative flex min-h-12 flex-col items-center justify-center rounded-2xl border p-2 text-center transition-colors",
                    isSelected
                      ? "border-primary bg-primary/10 shadow-sm"
                      : isMastered
                        ? "border-emerald-500/35 bg-emerald-500/5 hover:border-emerald-500/60"
                        : "border-border bg-background hover:border-primary/40 hover:bg-muted/50",
                  )}
                >
                  {typeof score === "number" && (
                    <span className={cn("mb-0.5 inline-flex items-center gap-0.5 text-[11px] font-black tabular-nums", isMastered ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300")}>
                      {isMastered && <CheckCircle2 size={11} aria-hidden />}
                      {faNum(score)}٪
                    </span>
                  )}
                  <span dir="ltr" className="w-full truncate font-en text-[13px] font-bold text-foreground">{w.word}</span>
                  <span className="w-full truncate text-[11px] text-muted-foreground">{w.meaning}</span>
                </button>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
