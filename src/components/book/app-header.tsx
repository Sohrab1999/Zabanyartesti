"use client";

import { BookOpen, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBook } from "@/lib/book-context";
import {
  NAV,
  NAV_GROUPS,
  getBookAvailableTabs,
  getGroupedBookNav,
  isTabSupportedForBook,
  type ViewId,
  type NavItem,
  type NavGroupId,
} from "./shell/nav-config";
import { BookSwitcherDropdown } from "./shell/book-switcher-dropdown";
import { HeaderActionsBar } from "./shell/header-actions-bar";

export {
  NAV,
  NAV_GROUPS,
  getBookAvailableTabs,
  getGroupedBookNav,
  isTabSupportedForBook,
  type ViewId,
  type NavItem,
  type NavGroupId,
};

export function AppHeader({
  view,
  onNavigate,
  className,
}: {
  view: ViewId;
  onNavigate: (v: ViewId) => void;
  className?: string;
}) {
  const { meta, bookId } = useBook();
  const hasBook = bookId !== null && meta !== null;
  const normalizedView = view === "chapter" ? "contents" : view;
  const activeTabLabel = NAV.find((item) => item.id === normalizedView)?.label ?? "جلد";
  const gradeShort = hasBook ? meta.gradeLabel.replace("پایه ", "") : "";
  const isInnerStudio = hasBook && normalizedView !== "home" && normalizedView !== "shelf";

  return (
    <header className={cn("sticky top-0 z-50 w-full overflow-x-clip border-b bg-background/85 backdrop-blur-lg supports-[backdrop-filter]:bg-background/70", className)}>
      <div className="mx-auto flex h-14 w-full min-w-0 max-w-[1600px] items-center justify-between gap-2 px-2.5 sm:gap-3 sm:px-4 lg:px-6 xl:max-w-[1440px] 2xl:max-w-[1600px]">
        {/* ناحیه ۱: هویت کتاب فعال + سوییچر کتاب */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate(hasBook ? "home" : "shelf")}
            className="group flex min-w-0 shrink items-center gap-2 rounded-lg py-1 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={hasBook ? `صفحه جلد ${meta.title}` : "قفسه کتاب"}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105 sm:h-9 sm:w-9">
              <BookOpen size={17} aria-hidden />
            </span>
            <span className="hidden min-w-0 flex-col items-start leading-snug sm:flex">
              <span className="max-w-[132px] truncate whitespace-nowrap text-[13px] font-bold text-foreground sm:max-w-[220px] sm:text-[14.5px] lg:max-w-[260px]">
                {hasBook ? meta.title : "کتابخانه ویژن"}
              </span>
              <span className="max-w-[132px] truncate whitespace-nowrap text-[11px] text-muted-foreground sm:max-w-[240px]">
                {hasBook ? (
                  <>
                    <span className="sm:hidden">{gradeShort} · {activeTabLabel}</span>
                    <span className="hidden sm:inline">{meta.gradeLabel} · {activeTabLabel}</span>
                  </>
                ) : (
                  "کتاب‌های زبان انگلیسی"
                )}
              </span>
            </span>
          </button>

          <BookSwitcherDropdown onNavigate={onNavigate} />

          {/* فقط در تبلت (بدون سایدبار دسکتاپ) برای بازگشت سریع به جلد */}
          {isInnerStudio && (
            <button
              type="button"
              onClick={() => onNavigate("home")}
              aria-label="بازگشت سریع به جلد کتاب"
              title="بازگشت به جلد کتاب"
              className="hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-primary/25 bg-primary/8 px-2.5 text-xs font-bold text-primary transition-colors hover:bg-primary/15 sm:inline-flex lg:hidden"
            >
              <Home size={13} aria-hidden />
              <span>بازگشت به جلد</span>
            </button>
          )}
        </div>

        {/* ناحیه ۲ و ۳: جست‌وجو، پروفایل، تم و منوی ابزارها */}
        <HeaderActionsBar />
      </div>
    </header>
  );
}
