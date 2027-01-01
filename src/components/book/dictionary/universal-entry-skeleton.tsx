"use client";

import { BookOpen, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { BookData, DictEntry } from "@/data/types";
import { DailyWordSpotlightCard } from "./daily-word-spotlight-card";

const PERSIAN_RE = /[\u0600-\u06FF]/;

/** اسکلتون بارگذاری فوری مدخل جامع برای جلوگیری از پرش چیدمان هنگام واکشی واژه جدید (فاز ۳-۲) */
export function UniversalEntrySkeleton({ query }: { query?: string }) {
  return (
    <Card aria-busy="true" aria-label="در حال بارگذاری مدخل دیکشنری" className="border-primary/20 bg-card shadow-sm">
      <CardContent className="space-y-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-2.5">
            {query && <p className="text-xs font-bold text-primary">در حال جست‌وجوی «{query}»…</p>}
            <div className="h-7 w-40 animate-pulse rounded-md bg-muted" />
            <div className="flex gap-2"><div className="h-4 w-20 animate-pulse rounded bg-muted/80" /><div className="h-4 w-20 animate-pulse rounded bg-muted/80" /></div>
            <div className="flex flex-wrap gap-2 pt-1"><div className="h-8 w-24 animate-pulse rounded-lg bg-muted" /><div className="h-8 w-24 animate-pulse rounded-lg bg-muted" /></div>
          </div>
          <div className="h-20 w-20 shrink-0 animate-pulse rounded-xl bg-muted" />
        </div>
        <div className="space-y-2 border-t pt-3.5">
          <div className="h-4 w-48 animate-pulse rounded bg-muted" />
          <div className="h-3.5 w-full animate-pulse rounded bg-muted/70" />
          <div className="h-3.5 w-5/6 animate-pulse rounded bg-muted/70" />
        </div>
      </CardContent>
    </Card>
  );
}

/** حالت خالی ستون مدخل: کارت «واژه و هم‌آیند روز کتاب فعال» + راهنمای دسکتاپ */
export function UniversalEntryIdleHint({
  sampleWords,
  bookId,
  bookData,
  resolvedEntries = [],
  onSelectWord,
}: {
  sampleWords: readonly string[];
  bookId?: string | null;
  bookData?: BookData;
  resolvedEntries?: readonly DictEntry[];
  onSelectWord: (word: string) => void;
}) {
  return (
    <div className="space-y-3">
      {bookId && (
        <DailyWordSpotlightCard
          bookId={bookId}
          bookData={bookData}
          resolvedEntries={resolvedEntries}
          onSelectWord={onSelectWord}
        />
      )}
      <Card className="hidden border-dashed border-border bg-card/70 xl:block">
        <CardContent className="space-y-3.5 p-5 text-right">
          <div className="flex items-center gap-2 text-sm font-black text-foreground">
            <BookOpen size={17} className="shrink-0 text-primary" aria-hidden />
            <span>پروندهٔ جامع واژه</span>
          </div>
          <p className="text-xs leading-6 text-muted-foreground">
            روی هر واژه از فهرست کتاب کلیک کنید یا از نوار جست‌وجو یک واژهٔ انگلیسی یا فارسی بنویسید تا معنی، تلفظ UK/US، مترادف‌ها، جملات واقعی و گزینهٔ لایتنر در این ستون نمایش داده شود.
          </p>
          {sampleWords.length > 0 && (
            <div className="space-y-2 border-t pt-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                <Search size={12} className="text-primary" aria-hidden /><span>پیشنهاد سریع از همین کتاب:</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {sampleWords.slice(0, 6).map((w) => (
                  <button key={w} type="button" onClick={() => onSelectWord(w)} dir={PERSIAN_RE.test(w) ? "rtl" : "ltr"} className="min-h-8 rounded-md border bg-background px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary">{w}</button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
