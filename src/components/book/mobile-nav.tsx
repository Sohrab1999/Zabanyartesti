"use client";

import { useEffect, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { useBook } from "@/lib/book-context";
import { countDueSrsCards } from "@/lib/next-action";
import { useSRSData } from "@/lib/srs-store";
import { useMistakes } from "@/lib/mistakes-store";
import { faNum } from "@/components/book/games/shared";
import { NAV, getBookAvailableTabs, getGroupedBookNav, type ViewId } from "./app-header";
import { MobileMoreDrawer } from "./shell/mobile-more-drawer";
import { RECENT_VIEWS_STORAGE_KEY, computeNavBadges, getRecentSecondaryViews, isSecondaryStudioView, recordRecentView } from "./shell/shell-nav-helpers";

const TABS: { id: ViewId; label: string }[] = [
  { id: "home", label: "خانه" },
  { id: "contents", label: "فهرست" },
  { id: "vocab", label: "واژگان" },
  { id: "quiz", label: "آزمون" },
  { id: "games", label: "بازی‌ها" },
];
const TAB_IDS = new Set(TABS.map((t) => t.id));

/** تشخیص خالص باز بودن کیبورد مجازی: نیازمند فوکوس روی فیلد ویرایش و افت واقعی ارتفاع > 140px */
export function isVirtualKeyboardVisible(layoutHeight: number, viewportHeight: number, isEditableFocused: boolean): boolean {
  return isEditableFocused && layoutHeight > 0 && viewportHeight > 0 && layoutHeight - viewportHeight > 140;
}

const isEditable = (el: Element | null) =>
  !!el && el instanceof HTMLElement && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);

export function MobileNav({ view, onNavigate }: { view: ViewId; onNavigate: (v: ViewId) => void }) {
  const [open, setOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const baselineHeightRef = useRef(0);
  const [recentIds, setRecentIds] = useState<ViewId[]>(() => {
    if (typeof window === "undefined") return [];
    try { const raw = localStorage.getItem(RECENT_VIEWS_STORAGE_KEY); return raw ? (JSON.parse(raw) as ViewId[]) : []; } catch { return []; }
  });
  const { bookId, data } = useBook();
  const srs = useSRSData();
  const mistakes = useMistakes();
  const badges = computeNavBadges(countDueSrsCards(srs, Date.now()), mistakes.count);

  useEffect(() => {
    baselineHeightRef.current = window.innerHeight;
    let rafId = 0;
    const sync = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const vv = window.visualViewport;
        setKeyboardOpen(vv ? isVirtualKeyboardVisible(Math.max(baselineHeightRef.current, window.innerHeight), vv.height, isEditable(document.activeElement)) : false);
      });
    };
    const onOrientation = () => { baselineHeightRef.current = window.innerHeight; sync(); };
    window.visualViewport?.addEventListener("resize", sync);
    window.addEventListener("orientationchange", onOrientation);
    document.addEventListener("focusin", sync);
    document.addEventListener("focusout", sync);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.visualViewport?.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", onOrientation);
      document.removeEventListener("focusin", sync);
      document.removeEventListener("focusout", sync);
    };
  }, []);

  function go(v: ViewId) {
    setOpen(false);
    if (isSecondaryStudioView(v)) {
      setRecentIds((prev) => {
        const next = recordRecentView(prev, v, 3);
        try { localStorage.setItem(RECENT_VIEWS_STORAGE_KEY, JSON.stringify(next)); } catch { /* noop */ }
        return next;
      });
    }
    onNavigate(v);
  }

  const normalizedView = view === "chapter" ? "contents" : view;
  const isSecondaryActive = !TAB_IDS.has(normalizedView) && normalizedView !== "shelf";
  const activeSecondaryItem = isSecondaryActive ? NAV.find((i) => i.id === normalizedView) : undefined;
  const recentItems = getRecentSecondaryViews(recentIds, getBookAvailableTabs(bookId, data?.stats));
  const groups = getGroupedBookNav(bookId, data?.stats)
    .map((g) => ({ ...g, items: g.items.filter((i) => i.supported && !TAB_IDS.has(i.id)) }))
    .filter((g) => g.items.length > 0);

  return (
    <nav aria-label="ناوبری پایین" className={cn("fixed inset-x-0 bottom-0 z-40 transition-transform duration-300 ease-out lg:hidden", keyboardOpen && "translate-y-full")}>
      <div className="border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg supports-[backdrop-filter]:bg-background/85">
        <div className="mx-auto grid max-w-md grid-cols-6">
          {TABS.map((tab) => {
            const item = NAV.find((i) => i.id === tab.id);
            if (!item) return null;
            const Icon = item.icon;
            const active = normalizedView === tab.id;
            return (
              <button key={tab.id} type="button" onClick={() => go(tab.id)} aria-current={active ? "page" : undefined} className={cn("flex min-h-[56px] flex-col items-center justify-center gap-1 px-0.5 pt-1 text-[11px] font-semibold transition-colors active:scale-95", active ? "text-primary" : "text-muted-foreground")}>
                <Icon size={20} aria-hidden />
                <span className="leading-none">{tab.label}</span>
                <span aria-hidden className={cn("h-0.5 w-5 rounded-sm transition-colors", active ? "bg-primary" : "bg-transparent")} />
              </button>
            );
          })}
          <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger asChild>
              <button type="button" aria-label="همهٔ بخش‌ها" aria-expanded={open} className={cn("relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-0.5 pt-1 text-[11px] font-semibold transition-colors active:scale-95", open || isSecondaryActive ? "text-primary" : "text-muted-foreground")}>
                <MoreHorizontal size={20} aria-hidden />
                {badges.totalSecondaryBadgeCount > 0 && <span className="absolute right-1.5 top-1 flex min-w-4 items-center justify-center rounded-md bg-amber-500 px-1 py-0.5 text-[11px] font-bold leading-none tabular-nums text-white">{faNum(badges.totalSecondaryBadgeCount)}</span>}
                <span className="max-w-[56px] truncate leading-none">{activeSecondaryItem ? activeSecondaryItem.label : "بیشتر"}</span>
                <span aria-hidden className={cn("h-0.5 w-5 rounded-sm transition-colors", open || isSecondaryActive ? "bg-primary" : "bg-transparent")} />
              </button>
            </DrawerTrigger>
            <DrawerContent className="max-h-[75dvh]">
              <MobileMoreDrawer normalizedView={normalizedView} recentItems={recentItems} groups={groups} badgesByView={badges.byView} onSelectView={go} onCloseDrawer={() => setOpen(false)} />
            </DrawerContent>
          </Drawer>
        </div>
      </div>
    </nav>
  );
}
