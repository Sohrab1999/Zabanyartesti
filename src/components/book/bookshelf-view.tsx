"use client";

import { useState, useSyncExternalStore } from "react";
import {
  ArrowLeft, BookOpen, Check, Clock, GitCompareArrows, Layers, Printer, School, Search, Sparkles, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useBook } from "@/lib/book-context";
import { requestView } from "@/lib/nav-store";
import { Button } from "@/components/ui/button";
import { openBrochureDialog } from "./flashcard/print-brochure-helpers";
import type { BookMeta } from "@/data/books/types";
import type { ViewId } from "./app-header";
import { BADGE_TEXT, BookCard, EMPTY_DUE, getDueSnapshot, subscribeDueSnapshot } from "./bookshelf/book-card";
import { BOOKSHELF_CATEGORIES, filterBookshelf, type BookshelfCategory } from "./home/home-bookshelf-helpers";
import { BookshelfInstallBanner } from "./pwa/bookshelf-install-banner";

export function BookshelfView({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  const { books, bookId, setBook } = useBook();
  const availableCount = books.filter((b) => b.available).length;
  const dueByBook = useSyncExternalStore(subscribeDueSnapshot, getDueSnapshot, () => EMPTY_DUE);
  const totalDue = Object.values(dueByBook).reduce((sum, n) => sum + n, 0);
  const [category, setCategory] = useState<BookshelfCategory>("all");
  const [query, setQuery] = useState("");

  const activeBook = books.find((b) => b.id === bookId) ?? null;
  const filteredBooks = filterBookshelf(books, category, query);

  function openBook(id: BookMeta["id"]) {
    setBook(id);
    onNavigate("home");
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border bg-gradient-to-l from-emerald-50 via-background to-background p-6 dark:from-emerald-950/40 sm:p-8">
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25"><BookOpen size={22} /></span>
              قفسه کتاب
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              کتابت را انتخاب کن؛ پیشرفت واژگان، فلش‌کارت‌ها و نتایج آزمون هر پایه جداگانه و امن نگه داشته می‌شود.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {activeBook && (
              <button
                type="button"
                onClick={() => openBook(activeBook.id)}
                className="flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground shadow-sm shadow-primary/25 transition-transform hover:scale-[1.02] active:scale-95"
              >
                ادامه مطالعه: {activeBook.title} <ArrowLeft size={13} />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate("compare")}
              className="flex items-center gap-1.5 rounded-full bg-muted px-3.5 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="مقایسه پیشرفت بین پایه‌ها"
            >
              <GitCompareArrows size={14} aria-hidden /> مقایسه پایه‌ها
            </button>
            {totalDue > 0 && (
              <span className="rounded-full bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                {totalDue.toLocaleString("fa-IR")} مرور سررسید در کتابخانه
              </span>
            )}
            <span className={cn("rounded-full px-3 py-1.5 text-xs font-bold", BADGE_TEXT.emerald)}>{availableCount} کتاب فعال</span>
            {books.length - availableCount > 0 && (
              <span className="flex items-center gap-1 rounded-full bg-muted px-3 py-1.5 text-xs font-bold text-muted-foreground">
                <Clock size={12} /> {books.length - availableCount} در راه
              </span>
            )}
          </div>
        </div>
        <Sparkles className="absolute -left-6 -top-6 h-40 w-40 text-primary/5" aria-hidden />
      </section>

      <div className="flex flex-col gap-3 rounded-2xl border bg-card/70 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="فیلتر دسته‌بندی کتاب‌ها">
          {BOOKSHELF_CATEGORIES.map((cat) => (
            <button
              key={cat.id} type="button" role="tab" aria-selected={category === cat.id} onClick={() => setCategory(cat.id)}
              className={cn("rounded-xl px-3 py-1.5 text-xs font-bold transition-all", category === cat.id ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25" : "text-muted-foreground hover:bg-muted hover:text-foreground")}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-0 sm:w-64">
          <Search size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی نام کتاب یا پایه..." aria-label="جستجوی نام کتاب یا پایه"
            className="h-9 w-full rounded-xl border bg-background pr-8 pl-7 text-xs font-medium focus:border-primary focus:outline-none"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="پاک کردن جستجو" className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {filteredBooks.length > 0 ? (
        <section aria-label="فهرست کتاب‌ها" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((meta) => (
            <BookCard key={meta.id} meta={meta} active={meta.id === bookId} dueCount={dueByBook[meta.id] ?? 0} onOpen={openBook} />
          ))}
        </section>
      ) : (
        <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          هیچ کتابی با این فیلتر یا عبارت جستجو پیدا نشد.
        </div>
      )}

      <section aria-label="دعوت معلم‌ها" className="space-y-3">
        <BookshelfInstallBanner />

        <div className="overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-l from-amber-50 via-background to-background dark:from-amber-950/30">
          <div className="flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="min-w-0 flex-1 space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-black text-amber-700 dark:text-amber-300">دعوت معلم‌ها 👨‍🏫</span>
              <h2 className="text-xl font-black tracking-tight sm:text-2xl">معلم هستید؟ کلاس مجازی رایگان بسازید</h2>
              <ul className="space-y-1.5 text-sm leading-6 text-muted-foreground">
                <li className="flex items-center gap-1.5"><Check size={14} className="shrink-0 text-emerald-600" aria-hidden /> ساخت کلاس با کد ۶رقمی</li>
                <li className="flex items-center gap-1.5"><Check size={14} className="shrink-0 text-emerald-600" aria-hidden /> تکلیف و آزمون زنده</li>
                <li className="flex items-center gap-1.5"><Check size={14} className="shrink-0 text-emerald-600" aria-hidden /> داشبورد پیشرفت — بدون ثبت‌نام دانش‌آموز</li>
              </ul>
              <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                <Button onClick={() => { if (!bookId) setBook("vision-one"); requestView("class"); }} className="min-h-11 gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700" aria-label="ساخت کلاس مجازی رایگان">
                  <School size={16} aria-hidden /> ساخت کلاس 🏫
                </Button>
                <Button variant="outline" onClick={() => openBrochureDialog()} className="min-h-11 gap-1.5 border-amber-500/50 text-amber-700 hover:bg-amber-500/10 hover:text-amber-800 dark:text-amber-300 dark:hover:text-amber-200" aria-label="دریافت بروشور و پوستر کلاس">
                  <Printer size={16} aria-hidden /> دریافت بروشور و پوستر
                </Button>
              </div>
            </div>
            <div className="hidden shrink-0 lg:flex" aria-hidden><span className="text-7xl drop-shadow-sm">👨‍🏫</span></div>
          </div>
        </div>
      </section>

      <p className="flex items-center justify-center gap-1.5 pb-2 text-center text-xs text-muted-foreground">
        <Layers size={13} className="shrink-0" aria-hidden />
        {availableCount} کتاب فعال در کتابخانه — کتاب‌های پایه هفتم تا دوازدهم، ویژن وان، کالوکیشن و نسخهٔ متنی مجموعه داستان Steps to Understanding.
      </p>
    </div>
  );
}
