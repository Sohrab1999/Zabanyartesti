"use client";

import { BookMarked, Check, ChevronsUpDown, Clock, Library } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useBook } from "@/lib/book-context";
import type { BookMeta } from "@/data/books/types";
import { groupBooksForSwitcher } from "./shell-nav-helpers";
import type { ViewId } from "./nav-config";

const BOOK_COLOR_TONE: Record<string, string> = {
  emerald: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  amber: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  teal: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
  violet: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  orange: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  rose: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
};

function bookToneClass(color?: string): string {
  return (color && BOOK_COLOR_TONE[color]) || "bg-primary/15 text-primary";
}

export function BookSwitcherDropdown({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  const { meta, bookId, books, setBook } = useBook();
  const hasBook = bookId !== null && meta !== null;
  const { schoolBooks, supplementaryBooks } = groupBooksForSwitcher(books);
  const triggerLabel = hasBook ? meta.gradeLabel.replace(" — مکالمه طبیعی", "") : "قفسه کتاب";

  function renderBookItem(b: BookMeta) {
    const isActive = b.id === bookId;
    return (
      <DropdownMenuItem
        key={b.id}
        disabled={!b.available}
        onClick={() => {
          if (!b.available) return;
          if (b.id !== bookId) setBook(b.id);
          onNavigate("home");
        }}
        className="gap-2.5 py-2"
      >
        <span
          className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", bookToneClass(b.color))}
          aria-hidden
        >
          <BookMarked size={14} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-bold leading-tight">{b.title}</span>
          <span className="block truncate text-[11px] text-muted-foreground">
            {b.available ? b.gradeLabel : "به‌زودی — در انتظار فایل"}
          </span>
        </span>
        {isActive ? (
          <Check size={15} className="shrink-0 text-primary" aria-hidden />
        ) : (
          !b.available && <Clock size={13} className="shrink-0 text-muted-foreground" aria-hidden />
        )}
      </DropdownMenuItem>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label="تغییر کتاب یا پایه تحصیلی"
          className="h-9 shrink-0 gap-1.5 rounded-lg border border-border/60 bg-muted/30 px-2 text-xs font-bold hover:bg-muted/60 sm:px-2.5"
        >
          <span
            className={cn(
              "flex h-5 w-5 shrink-0 items-center justify-center rounded-md",
              hasBook ? bookToneClass(meta.color) : "bg-primary/15 text-primary",
            )}
            aria-hidden
          >
            {hasBook ? <BookMarked size={12} /> : <Library size={12} />}
          </span>
          <span className="max-w-[84px] truncate whitespace-nowrap sm:max-w-[130px]">
            {triggerLabel}
          </span>
          <ChevronsUpDown size={13} className="shrink-0 text-muted-foreground" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-[75dvh] w-72 overflow-y-auto">
        <DropdownMenuLabel className="text-[11px] font-bold text-muted-foreground">
          کتاب‌های درسی (پایه ۷ تا ۱۲)
        </DropdownMenuLabel>
        {schoolBooks.map(renderBookItem)}

        {supplementaryBooks.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-[11px] font-bold text-muted-foreground">
              مجموعه‌های تکمیلی و واژگان
            </DropdownMenuLabel>
            {supplementaryBooks.map(renderBookItem)}
          </>
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onNavigate("shelf")} className="gap-2 py-2 font-bold text-primary">
          <Library size={14} aria-hidden />
          مشاهده قفسه کامل کتاب‌ها
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
