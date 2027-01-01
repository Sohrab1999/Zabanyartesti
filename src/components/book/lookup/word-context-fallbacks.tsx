"use client";

import { BookOpenText, Globe2, RotateCw, WifiOff } from "lucide-react";
import { BOOKS } from "@/data/books/registry";

const OTHER_BOOKS_FA = Math.max(1, BOOKS.length - 1).toLocaleString("fa-IR");

export function WordContextEmpty({
  effectiveWave2,
  onExpandAllBooks,
}: {
  effectiveWave2: boolean;
  onExpandAllBooks: () => void;
}) {
  return (
    <div className="mt-2 space-y-2">
      <p role="status" className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground/85">
        <BookOpenText size={12} aria-hidden />
        {effectiveWave2
          ? "در متن‌های کتاب‌ها جمله‌ای با این واژه یافت نشد."
          : "در متن‌های کتاب فعلی جمله‌ای با این واژه یافت نشد."}
      </p>
      {!effectiveWave2 && (
        <button
          type="button"
          onClick={onExpandAllBooks}
          className="flex min-h-10 sm:min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-primary/35 bg-primary/5 px-3 text-[11px] font-black text-primary transition-colors hover:bg-primary/15"
        >
          <Globe2 size={13} aria-hidden />
          جست‌وجو در {OTHER_BOOKS_FA} کتاب دیگر
        </button>
      )}
    </div>
  );
}

export function WordContextUnavailable({
  onRetry,
  retryLabel = "تلاش مجدد",
}: {
  onRetry: () => void;
  retryLabel?: string;
}) {
  return (
    <div
      role="note"
      className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/40 px-3 py-2"
    >
      <span className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
        <WifiOff size={12} aria-hidden />
        نمایش جمله‌ها موقتاً در دسترس نیست.
      </span>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex min-h-10 sm:min-h-8 shrink-0 items-center gap-1 rounded-lg border border-primary/40 bg-primary/10 px-2.5 text-[11px] font-black text-primary transition-colors hover:bg-primary/20"
      >
        <RotateCw size={11} aria-hidden />
        {retryLabel}
      </button>
    </div>
  );
}
