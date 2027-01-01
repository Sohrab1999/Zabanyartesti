"use client";

import { CheckCircle2, Download, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useBook } from "@/lib/book-context";
import { cacheBookForOffline } from "@/lib/pwa-offline-books";
import { usePwaState } from "@/lib/pwa-store";

export function OfflineBookCard() {
  const { bookId, meta } = useBook();
  const { online, cachedBooks, cachingBookId } = usePwaState();

  if (!bookId || !meta) return null;

  const isCached = cachedBooks.includes(bookId);
  const isCaching = cachingBookId === bookId;

  async function handleCacheBook() {
    if (!bookId || !meta) return;
    if (!online) {
      toast.info("برای ذخیره‌سازی کتاب، ابتدا به اینترنت وصل شو");
      return;
    }
    const res = await cacheBookForOffline(bookId);
    if (res.ok) {
      toast.success(`«${meta.title}» برای مطالعهٔ آفلاین آماده شد ✓`);
    } else {
      toast.error("ذخیره‌سازی آفلاین کامل نشد — دوباره تلاش کن");
    }
  }

  return (
    <div
      data-offline-book-card
      className={
        isCached
          ? "flex flex-col gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/8 px-3 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
          : "flex flex-col gap-2.5 rounded-xl border bg-card/70 px-3 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
      }
    >
      <div className="min-w-0 flex-1">
        <p className="flex items-start gap-1.5 font-bold leading-snug text-foreground">
          {isCached ? (
            <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
          ) : (
            <Download size={15} className="mt-0.5 shrink-0 text-primary" aria-hidden />
          )}
          <span>
            {isCached ? `«${meta.title}» آماده برای مطالعهٔ آفلاین ✓` : `ذخیرهٔ «${meta.title}» برای آفلاین`}
          </span>
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
          {isCached
            ? "صفحه و بانک سؤال این کتاب روی دستگاه کش شده است."
            : "صفحه و بانک سؤال این کتاب را برای دسترسی بدون اینترنت ذخیره کن."}
        </p>
      </div>

      <Button
        type="button"
        size="sm"
        variant={isCached ? "outline" : "default"}
        disabled={isCaching || !online}
        onClick={() => void handleCacheBook()}
        className={
          isCached
            ? "min-h-10 w-full shrink-0 gap-1.5 rounded-lg border-border bg-background/90 text-xs font-bold text-foreground hover:bg-background sm:w-auto"
            : "min-h-10 w-full shrink-0 gap-1.5 rounded-lg text-xs font-bold sm:w-auto"
        }
      >
        {isCaching ? (
          <RefreshCw size={14} className="animate-spin" aria-hidden />
        ) : isCached ? (
          <RefreshCw size={14} aria-hidden />
        ) : (
          <Download size={14} aria-hidden />
        )}
        {isCaching ? "در حال ذخیره..." : isCached ? "به‌روزرسانی کش" : "آماده‌سازی آفلاین"}
      </Button>
    </div>
  );
}
