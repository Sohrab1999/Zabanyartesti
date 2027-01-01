"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Keyboard, LayoutGrid, Library, PanelRightClose, PanelRightOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBook } from "@/lib/book-context";
import { countDueSrsCards } from "@/lib/next-action";
import { useSRSData } from "@/lib/srs-store";
import { useMistakes } from "@/lib/mistakes-store";
import { getGroupedBookNav, type ViewId } from "./shell/nav-config";
import { computeNavBadges } from "./shell/shell-nav-helpers";
import { SidebarNavList } from "./shell/sidebar-nav-list";
import { useSidebarPin } from "./shell/use-sidebar-pin";

const ICON_BTN_CLS =
  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted";

export function DesktopSidebar({ view, onNavigate }: { view: ViewId; onNavigate: (v: ViewId) => void }) {
  const { pinned, togglePinned } = useSidebarPin(true);
  const { bookId, data } = useBook();
  const srs = useSRSData();
  const mistakes = useMistakes();
  const groups = getGroupedBookNav(bookId, data?.stats);
  const badges = computeNavBadges(countDueSrsCards(srs, Date.now()), mistakes.count);

  const navRef = useRef<HTMLElement | null>(null);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const syncOverflow = () => setHasMoreBelow(el.scrollHeight - el.scrollTop - el.clientHeight > 6);
    const rafId = window.requestAnimationFrame(syncOverflow);
    el.addEventListener("scroll", syncOverflow, { passive: true });
    window.addEventListener("resize", syncOverflow, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncOverflow) : null;
    ro?.observe(el);
    return () => {
      window.cancelAnimationFrame(rafId);
      el.removeEventListener("scroll", syncOverflow);
      window.removeEventListener("resize", syncOverflow);
      ro?.disconnect();
    };
  }, [pinned, bookId]);

  return (
    <aside
      className={cn(
        "fixed inset-y-0 right-0 z-[60] hidden flex-col border-l border-border/70 bg-background/95 backdrop-blur-md transition-[width] duration-200 ease-out lg:flex",
        pinned ? "w-[220px] 2xl:w-[240px]" : "w-16",
      )}
      aria-label="ناوبری دسکتاپ"
      data-pinned={pinned ? "true" : "false"}
    >
      {/* هدر سایدبار با عنوان خوانا و بدون بریدگی */}
      <div className="flex h-14 w-full shrink-0 items-center justify-between gap-1 border-b border-border/70 px-2">
        {pinned ? (
          <>
            <button
              type="button"
              onClick={() => onNavigate("home")}
              aria-label="بخش‌های کتاب — بازگشت به جلد"
              title="بازگشت به جلد کتاب"
              className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg px-1.5 py-1.5 text-right transition-colors hover:bg-muted/70"
            >
              <LayoutGrid size={15} className="shrink-0 text-primary" aria-hidden />
              <span className="truncate whitespace-nowrap text-[13px] font-bold leading-snug text-foreground">
                بخش‌های کتاب
              </span>
            </button>
            <button type="button" onClick={() => onNavigate("shelf")} aria-label="قفسه کتاب‌ها" title="مشاهده قفسه همه کتاب‌ها" className={cn(ICON_BTN_CLS, "hover:text-primary")}>
              <Library size={15} aria-hidden />
            </button>
            <button type="button" onClick={togglePinned} aria-label="جمع کردن سایدبار (Ctrl+B)" title="جمع کردن سایدبار (Ctrl+B)" className={cn(ICON_BTN_CLS, "hover:text-foreground")}>
              <PanelRightClose size={15} aria-hidden />
            </button>
          </>
        ) : (
          <button type="button" onClick={togglePinned} aria-label="باز نگه داشتن سایدبار (Ctrl+B)" title="باز کردن سایدبار (Ctrl+B)" className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <PanelRightOpen size={17} aria-hidden />
          </button>
        )}
      </div>

      {/* فهرست ۵گانه + نشانهٔ هوشمند سرریز اسکرول برای گروه پنجم */}
      <div className="relative min-h-0 flex-1">
        <nav
          ref={navRef}
          className="h-full overflow-y-auto overflow-x-hidden py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <SidebarNavList groups={groups} view={view} pinned={pinned} badgesByView={badges.byView} onNavigate={onNavigate} />
        </nav>

        {pinned && hasMoreBelow && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center bg-gradient-to-t from-background via-background/95 to-transparent pb-1.5 pt-7">
            <button
              type="button"
              onClick={() => navRef.current?.scrollBy({ top: 150, behavior: "smooth" })}
              aria-label="اسکرول به بخش کلاس و کارنامه"
              className="pointer-events-auto inline-flex items-center gap-1 rounded-md border border-border/75 bg-background/95 px-2 py-0.5 text-[11px] font-medium text-muted-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-foreground"
            >
              <ChevronDown size={12} aria-hidden />
              <span>کلاس و کارنامه</span>
            </button>
          </div>
        )}
      </div>

      {/* راهنمای میان‌برهای صفحه‌کلید دسکتاپ */}
      <div className="shrink-0 overflow-hidden border-t border-border/70 px-2.5 py-2">
        {pinned ? (
          <div className="flex items-start gap-1.5 text-[11px] leading-4 text-muted-foreground">
            <Keyboard size={14} className="mt-0.5 shrink-0" aria-hidden />
            <div className="min-w-0 space-y-1">
              <p className="truncate"><kbd className="rounded border border-border/70 bg-muted px-1 font-sans text-[11px]">Alt+1..9</kbd> پرش بخش‌ها</p>
              <p className="truncate"><kbd className="rounded border border-border/70 bg-muted px-1 font-sans text-[11px]">Ctrl+B</kbd> سایدبار · <kbd className="rounded border border-border/70 bg-muted px-1 font-sans text-[11px]">/</kbd> جست‌وجو</p>
            </div>
          </div>
        ) : (
          <button type="button" onClick={togglePinned} title="باز کردن سایدبار و مشاهده میان‌برها (Ctrl+B)" className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
            <Keyboard size={14} aria-hidden />
          </button>
        )}
      </div>
    </aside>
  );
}
