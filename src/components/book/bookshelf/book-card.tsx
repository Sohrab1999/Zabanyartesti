"use client";

import { ArrowLeft, Clock } from "lucide-react";
import { getBookSrsCounts } from "@/lib/srs-store";
import { BOOKS } from "@/data/books/registry";
import type { BookMeta } from "@/data/books/types";
import { cn } from "@/lib/utils";

export const EMPTY_DUE: Record<string, number> = {};
let dueSnapshot: Record<string, number> | null = null;

export function subscribeDueSnapshot() {
  return () => {
    dueSnapshot = null;
  };
}

export function getDueSnapshot(): Record<string, number> {
  if (!dueSnapshot) {
    const out: Record<string, number> = {};
    for (const b of BOOKS) {
      if (b.available) out[b.id] = getBookSrsCounts(b.id).due;
    }
    dueSnapshot = out;
  }
  return dueSnapshot;
}

export const COVER_GRADIENT: Record<BookMeta["color"], string> = {
  emerald: "from-emerald-500 via-emerald-600 to-teal-700",
  amber: "from-amber-400 via-amber-500 to-orange-600",
  teal: "from-teal-500 via-teal-600 to-emerald-700",
  violet: "from-violet-500 via-violet-600 to-purple-700",
  orange: "from-orange-500 via-orange-600 to-amber-700",
  rose: "from-rose-500 via-rose-600 to-pink-700",
};

export const BADGE_TEXT: Record<BookMeta["color"], string> = {
  emerald: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  teal: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  violet: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  orange: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
  rose: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
};

export function BookCard({
  meta,
  active,
  onOpen,
  dueCount,
}: {
  meta: BookMeta;
  active: boolean;
  dueCount: number;
  onOpen: (id: BookMeta["id"]) => void;
}) {
  const available = meta.available;

  return (
    <button
      type="button"
      onClick={() => available && onOpen(meta.id)}
      disabled={!available}
      aria-label={available ? `ورود به ${meta.title}` : `${meta.title} — به‌زودی`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-card text-right transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        available
          ? "cursor-pointer shadow-sm hover:-translate-y-1.5 hover:shadow-xl hover:shadow-primary/10 active:translate-y-0"
          : "cursor-not-allowed border-dashed opacity-80",
        active && "ring-2 ring-primary",
      )}
    >
      <div
        className={cn(
          "relative flex h-36 items-center justify-center bg-gradient-to-br sm:h-40",
          available ? COVER_GRADIENT[meta.color] : "from-muted via-muted to-muted",
        )}
      >
        <span
          className={cn(
            "text-6xl drop-shadow-lg transition-transform duration-300 sm:text-7xl",
            available && "group-hover:-rotate-6 group-hover:scale-110",
            !available && "opacity-40 grayscale",
          )}
          aria-hidden
        >
          {meta.emoji}
        </span>

        <span
          className={cn(
            "absolute top-3 right-3 rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur",
            available ? "bg-white/25 text-white" : "bg-background/70 text-muted-foreground",
          )}
        >
          {meta.gradeLabel}
        </span>

        {available ? (
          active && (
            <span className="absolute top-3 left-3 rounded-full bg-white/25 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
              در حال مطالعه
            </span>
          )
        ) : (
          <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-background/70 px-2.5 py-1 text-[11px] font-bold text-muted-foreground backdrop-blur">
            <Clock size={11} />
            به‌زودی
          </span>
        )}

        {available && dueCount > 0 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
            {dueCount.toLocaleString("fa-IR")} مرور امروز
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 h-1.5 bg-black/10" aria-hidden />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="flex items-center gap-1.5 text-base font-black leading-snug">
          {meta.title}
          {available && (
            <ArrowLeft
              size={15}
              className="shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
              aria-hidden
            />
          )}
        </h3>
        <p className="text-xs leading-relaxed text-muted-foreground">{meta.tagline}</p>
        {!available && (
          <p className="mt-auto pt-1.5 text-[11px] text-muted-foreground/80">
            محتوای این کتاب هنوز بارگذاری نشده است
          </p>
        )}
      </div>
    </button>
  );
}
