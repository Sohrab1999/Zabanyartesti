"use client";

import { useMemo, useState } from "react";
import { Bookmark, BookOpen, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { ViewId } from "../app-header";
import { SpeakButton } from "../speak-button";
import { ClickableEnText } from "../word-lookup";
import { removeSavedSentence, useSavedSentences } from "../texts/saved-sentences-store";

interface SavedSentencesPanelProps {
  onNavigate?: (v: ViewId) => void;
}

export function SavedSentencesPanel({ onNavigate }: SavedSentencesPanelProps) {
  const items = useSavedSentences();
  const [query, setQuery] = useState("");
  const [onlyCurrentBook, setOnlyCurrentBook] = useState(false);

  const booksCount = useMemo(() => new Set(items.map((i) => i.bookId).filter(Boolean)).size, [items]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (onlyCurrentBook && !item.bookId) return false;
      if (!q) return true;
      return (
        item.en.toLowerCase().includes(q) ||
        item.fa.toLowerCase().includes(q) ||
        item.readingTitleFa.toLowerCase().includes(q) ||
        item.bookTitle.toLowerCase().includes(q)
      );
    });
  }, [items, query, onlyCurrentBook]);

  if (items.length === 0) {
    return (
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <Bookmark size={36} className="text-primary/70" aria-hidden />
          <p className="text-[15px] font-black text-foreground">هنوز جمله‌ای ذخیره نشده است</p>
          <p className="max-w-md text-[13px] leading-7 text-muted-foreground">
            در بخش متن‌ها، روی «مطالعهٔ جمله» کنار هر بند یا مینی‌پلیر بزن و جملات مهم را با یک کلیک اینجا نگه دار.
          </p>
          {onNavigate && (
            <Button onClick={() => onNavigate("texts")} className="mt-1 min-h-11 gap-2 rounded-xl px-6">
              <BookOpen size={15} aria-hidden /> رفتن به متن‌ها و داستان‌ها
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو در جملهٔ انگلیسی، ترجمه یا نام کتاب…"
            aria-label="جست‌وجو در جملات ذخیره‌شده"
            className="min-h-10 w-full rounded-xl border bg-card pe-9 ps-9 text-[13px] text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          />
          {query && (
            <button
              type="button" onClick={() => setQuery("")} aria-label="پاک کردن جست‌وجو"
              className="absolute left-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
            >
              <X size={14} aria-hidden />
            </button>
          )}
        </div>
        <p className="text-[12px] font-bold tabular-nums text-muted-foreground">
          {faNum(filtered.length)} از {faNum(items.length)} جمله · {faNum(booksCount)} کتاب
        </p>
        {onlyCurrentBook && (
          <button type="button" onClick={() => setOnlyCurrentBook(false)} className="text-xs font-bold text-primary underline">
            نمایش همه
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 p-8 text-center">
            <p className="text-sm font-bold">جمله‌ای با این عبارت پیدا نشد.</p>
            <Button size="sm" variant="outline" onClick={() => setQuery("")}>نمایش همهٔ جملات</Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2" aria-label="فهرست جملات ذخیره‌شده">
          {filtered.map((item) => (
            <li key={item.id} className={cn("flex flex-col justify-between gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-primary/40")}>
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11.5px] font-bold text-primary tabular-nums">
                    {item.bookTitle || item.bookId} · {item.readingTitleFa} · بند {faNum(item.paragraphIndex + 1)}
                  </p>
                  <div className="flex shrink-0 items-center gap-1">
                    <SpeakButton text={item.en} showSlow />
                    <button
                      type="button" onClick={() => removeSavedSentence(item.id)}
                      aria-label="حذف این جمله از ذخیره‌شده‌ها"
                      title="حذف جمله"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600"
                    >
                      <Trash2 size={14} aria-hidden />
                    </button>
                  </div>
                </div>
                <ClickableEnText
                  text={item.en}
                  className="font-en block text-left text-[15px] font-semibold leading-7 text-foreground"
                />
                {item.fa && (
                  <p className="border-t pt-2 text-[12.5px] leading-6 text-muted-foreground">
                    {item.fa}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
