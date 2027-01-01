"use client";

/**
 * بخش «معنی در کتاب‌های دیگر» + هوک اشتراکی `useCrossBookLookup` (فاز ۱-۲ و ۱-۳).
 * کش LRU (سقف ۱۵۰)، بازیابی با Retry و نمایش هم‌زمان پایه‌های درسی و کتاب‌های مکمل (کالوکیشن و داستان).
 */

import { useEffect, useSyncExternalStore } from "react";
import { ArrowUpLeft, Loader2, RotateCw, SearchX, Sparkles, WifiOff } from "lucide-react";
import type { BookId } from "@/data/books/types";
import { useBook } from "@/lib/book-context";
import { isGradedBookId, type CrossBookHit } from "@/lib/cross-book-vocab";
import { requestCrossBookJump } from "@/lib/cross-book-jump";
import { CrossBookHitItem } from "./lookup/cross-book-hit-item";
import {
  ensureCrossBookLookup,
  getCrossBookEntry,
  getCrossBookStoreVersion,
  retryCrossBookLookup,
  subscribeCrossBookStore,
  type CrossBookSectionEntry,
  type CrossBookSectionStatus,
} from "./lookup/cross-book-store";

export type { CrossBookSectionEntry, CrossBookSectionStatus };

/** هوک اشتراکی برای ترفیع فوری اولین معنی بین‌کتابی به بالای پاپ‌آپ */
export function useCrossBookLookup(
  bookId: BookId | null | undefined,
  norm: string,
  enabled = true,
): CrossBookSectionEntry | undefined {
  useSyncExternalStore(
    subscribeCrossBookStore,
    getCrossBookStoreVersion,
    getCrossBookStoreVersion,
  );
  useEffect(() => {
    if (!enabled || !bookId || !norm) return;
    ensureCrossBookLookup(bookId, norm);
  }, [enabled, bookId, norm]);
  if (!enabled || !bookId || !norm) return undefined;
  return getCrossBookEntry(bookId, norm);
}

interface CrossBookSectionProps {
  norm: string;
  onClose: () => void;
}

export function CrossBookSection({ norm, onClose }: CrossBookSectionProps) {
  const { bookId, setBook } = useBook();
  const entry = useCrossBookLookup(bookId, norm, true);

  if (!bookId || !entry) return null;

  function jump(hit: CrossBookHit) {
    onClose();
    requestCrossBookJump(
      { targetBookId: hit.bookId, view: hit.view, word: hit.word, lessonLabel: hit.lessonLabel ?? undefined, originBookId: bookId },
      setBook,
    );
  }

  if (entry.status === "loading") {
    return (
      <div
        className="mt-2 flex h-9 items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3"
        role="status"
        aria-live="polite"
        aria-label="در حال جست‌وجو در کتاب‌های دیگر"
      >
        <Loader2 size={13} className="animate-spin text-primary" aria-hidden />
        <span className="text-[11px] font-bold text-primary">در کتاب‌های دیگر می‌گردم…</span>
      </div>
    );
  }

  if (entry.status === "empty") {
    return (
      <p role="status" className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground/80">
        <SearchX size={12} aria-hidden />
        در واژگان کتاب‌های دیگر هم یافت نشد.
      </p>
    );
  }

  if (entry.status === "unavailable") {
    return (
      <div
        role="note"
        className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/40 px-3 py-2"
      >
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
          <WifiOff size={12} aria-hidden />
          جست‌وجوی بین‌کتابی موقتاً در دسترس نیست.
        </span>
        <button
          type="button"
          onClick={() => retryCrossBookLookup(bookId, norm)}
          className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg border border-primary/40 bg-primary/10 px-2.5 text-[11px] font-black text-primary transition-colors hover:bg-primary/20"
        >
          <RotateCw size={11} aria-hidden />
          تلاش مجدد
        </button>
      </div>
    );
  }

  const gradedHits = entry.gradedHits.length > 0 ? entry.gradedHits : entry.hits.filter((h) => isGradedBookId(h.bookId));
  const supplementalHits = entry.supplementalHits.length > 0 ? entry.supplementalHits : entry.hits.filter((h) => !isGradedBookId(h.bookId));
  const multiple = entry.hits.length > 1;

  return (
    <div className="mt-2.5 rounded-xl border border-primary/25 bg-primary/5 p-2.5" aria-label="معنی در کتاب‌های دیگر">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <p className="flex items-center gap-1 text-[12px] font-black text-primary">
          <ArrowUpLeft size={13} aria-hidden />
          معنی در کتاب‌های دیگر ({entry.hits.length.toLocaleString("fa-IR")})
        </p>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
          <WifiOff size={11} aria-hidden />
          {gradedHits.length > 1 ? "آفلاین · نزدیک‌ترین پایه" : "آفلاین"}
        </span>
      </div>

      {gradedHits.length > 0 && (
        <ul className="mt-2 space-y-2">
          {gradedHits.map((h, i) => (
            <CrossBookHitItem
              key={`${h.bookId}-${h.word}`}
              hit={h}
              norm={norm}
              closest={multiple && i === 0 && isGradedBookId(h.bookId)}
              onJump={jump}
            />
          ))}
        </ul>
      )}

      {supplementalHits.length > 0 && (
        <div className={gradedHits.length > 0 ? "mt-2.5 border-t border-primary/15 pt-2" : "mt-2"}>
          <p className="mb-1.5 flex items-center gap-1 text-[11.5px] font-black text-foreground/85">
            <Sparkles size={12} className="text-primary" aria-hidden />
            کتاب‌های مکمل (کالوکیشن و داستان)
          </p>
          <ul className="space-y-2">
            {supplementalHits.map((h) => (
              <CrossBookHitItem
                key={`${h.bookId}-${h.word}`}
                hit={h}
                norm={norm}
                closest={false}
                onJump={jump}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
