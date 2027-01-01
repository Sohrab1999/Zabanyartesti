"use client";

/**
 * نوار بازگشت یک‌کلیکه به کتاب و نمای مبدا پس از پرش بین‌کتابی (`ReturnOriginBanner` — فاز ۳-۲).
 * بدون برچسب‌های قرصی، با حداقل فونت ۱۱.۵px فارسی و آیکون‌های استاندارد `lucide-react`.
 */

import { ArrowRight, BookMarked, X } from "lucide-react";
import { getBookMeta } from "@/data/books/registry";
import { useBook } from "@/lib/book-context";
import {
  dismissReturnOrigin,
  returnToJumpOrigin,
  useCrossBookReturnOrigin,
} from "@/lib/cross-book-jump";
import type { NavView } from "@/lib/nav-store";

const VIEW_LABELS: Partial<Record<NavView, string>> = {
  home: "خانه",
  contents: "فهرست فصل‌ها",
  chapter: "درس",
  vocab: "واژگان",
  grammar: "گرامر",
  texts: "متن‌ها و مکالمه‌ها",
  dict: "دیکشنری جامع",
  verbs: "افعال بی‌قاعده",
  flashcards: "فلش‌کارت",
  review: "مرور",
  notebook: "دفتر خطاها",
};

export function ReturnOriginBanner({ currentView }: { currentView: NavView }) {
  const { bookId, setBook } = useBook();
  const origin = useCrossBookReturnOrigin();

  if (!origin) return null;
  if (bookId === origin.originBookId && currentView === origin.originView) return null;

  const originMeta = getBookMeta(origin.originBookId);
  const originBookLabel = originMeta?.title ?? "کتاب قبلی";
  const originViewLabel = VIEW_LABELS[origin.originView];
  const isCrossBook = origin.originBookId !== origin.targetBookId;

  return (
    <div
      role="region"
      aria-label="بازگشت به مسیر قبلی"
      className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-right shadow-2xs"
    >
      <div className="flex min-w-0 items-center gap-2">
        <BookMarked size={15} className="shrink-0 text-primary" aria-hidden />
        <p className="truncate text-[12px] font-bold text-foreground">
          {isCrossBook ? (
            <>
              از <span className="font-black text-primary">{originBookLabel}</span>
              {originViewLabel ? ` (${originViewLabel})` : ""} به این منبع آمدی
            </>
          ) : (
            <>
              از بخش <span className="font-black text-primary">{originViewLabel ?? "قبلی"}</span> به این منبع آمدی
            </>
          )}
          {origin.word && (
            <span dir="ltr" className="font-en mr-1.5 inline-block rounded-md bg-card/80 px-1.5 py-0.5 text-[11.5px] font-black text-primary">
              {origin.word}
            </span>
          )}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => returnToJumpOrigin(setBook)}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-[11.5px] font-black text-primary-foreground shadow-2xs transition-colors hover:bg-primary/90 active:scale-[0.98]"
        >
          <ArrowRight size={13} aria-hidden />
          <span>بازگشت به {originBookLabel}</span>
        </button>
        <button
          type="button"
          onClick={dismissReturnOrigin}
          aria-label="بستن نوار بازگشت"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/60 bg-card/80 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X size={14} aria-hidden />
        </button>
      </div>
    </div>
  );
}
