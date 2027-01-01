"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { setReaderFullscreen, useReaderFullscreen } from "@/components/book/texts/reader-fullscreen-store";
import { AppHeader } from "@/components/book/app-header";
import { DesktopSidebar } from "@/components/book/desktop-sidebar";
import { MobileNav } from "@/components/book/mobile-nav";
import { AppFooter } from "@/components/book/app-footer";
import { BookProvider } from "@/lib/book-context";
import { AccountProvider } from "@/components/book/account-provider";
import { useBookShellState } from "@/components/book/shell/use-book-shell-state";
import { useSidebarPin } from "@/components/book/shell/use-sidebar-pin";
import { BookTabRouter } from "@/components/book/shell/book-tab-router";
import { BookGlobalModals } from "@/components/book/shell/book-global-modals";
import { ReturnOriginBanner } from "@/components/book/shell/return-origin-banner";
import { OfflineStatusBar } from "@/components/book/pwa/offline-status-bar";
import { SwUpdateBanner } from "@/components/book/pwa/sw-update-banner";

function App() {
  const {
    bookId,
    effectiveView,
    chapterId,
    hasData,
    showBookViews,
    navigate,
    openChapter,
  } = useBookShellState();
  const { pinned } = useSidebarPin(false);
  const isReaderFullscreen = useReaderFullscreen();
  const hideChromeForReader = isReaderFullscreen && effectiveView === "texts";

  useEffect(() => {
    if (effectiveView !== "texts" && isReaderFullscreen) {
      setReaderFullscreen(false);
    }
  }, [effectiveView, isReaderFullscreen]);

  return (
    <div
      className={cn(
        "flex min-h-screen flex-col transition-[padding] duration-200 ease-out",
        hasData && (pinned ? "lg:pr-[220px] 2xl:pr-[240px]" : "lg:pr-16"),
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-primary-foreground focus:shadow-lg"
      >
        پرش به محتوای اصلی
      </a>

      {hasData && <DesktopSidebar view={effectiveView} onNavigate={navigate} />}

      <AppHeader
        view={effectiveView}
        onNavigate={navigate}
        className={cn(hideChromeForReader && "max-lg:hidden")}
      />

      {hasData && !hideChromeForReader && <MobileNav view={effectiveView} onNavigate={navigate} />}

      <main
        id="main-content"
        tabIndex={-1}
        className={cn(
          "mx-auto w-full max-w-6xl flex-1 px-3 py-6 focus:outline-none sm:px-4 lg:px-6 xl:max-w-[1440px] 2xl:max-w-[1600px]",
          hideChromeForReader && "max-lg:px-1.5 max-lg:py-1.5",
        )}
      >
        <SwUpdateBanner />
        <OfflineStatusBar />
        <ReturnOriginBanner currentView={effectiveView} />
        <BookTabRouter
          bookId={bookId}
          hasData={hasData}
          showBookViews={showBookViews}
          effectiveView={effectiveView}
          chapterId={chapterId}
          navigate={navigate}
          openChapter={openChapter}
        />
      </main>

      <AppFooter className={cn(hideChromeForReader && "max-lg:hidden")} />

      {hasData && !hideChromeForReader && (
        <div
          aria-hidden
          className="h-[calc(57px+env(safe-area-inset-bottom))] shrink-0 lg:hidden"
        />
      )}

      <BookGlobalModals />
    </div>
  );
}

export default function Page() {
  return (
    <AccountProvider>
      <BookProvider>
        <App />
      </BookProvider>
    </AccountProvider>
  );
}
