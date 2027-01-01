"use client";

import { useState } from "react";
import { AlertTriangle, ChevronLeft, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { flushOfflineQueue, useOfflineQueueStatus } from "@/lib/offline-queue";
import { cn } from "@/lib/utils";
import { OfflineQueueSheet } from "./offline-queue-sheet";

export function OfflineStatusBar() {
  const status = useOfflineQueueStatus();
  const [sheetOpen, setSheetOpen] = useState(false);

  const visible = !status.online || status.pending > 0 || status.failedCount > 0 || status.syncing;
  if (!visible && !sheetOpen) return null;

  const isOffline = !status.online;
  const isErrorOnly = status.online && status.pending === 0 && !status.syncing && status.failedCount > 0;
  const pendingFa = status.pending.toLocaleString("fa-IR");
  const failedFa = status.failedCount.toLocaleString("fa-IR");

  const toneClass = isOffline
    ? "border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200"
    : isErrorOnly
      ? "border-rose-500/35 bg-rose-500/10 text-rose-900 dark:text-rose-200"
      : "border-emerald-500/35 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200";

  const headline = isOffline
    ? status.pending > 0
      ? `حالت آفلاین — ${pendingFa} مورد روی دستگاه ذخیره شد`
      : "حالت آفلاین — تغییراتت روی همین دستگاه ذخیره می‌شود"
    : status.syncing
      ? `در حال همگام‌سازی ${pendingFa} مورد آفلاین...`
      : status.pending > 0
        ? `${pendingFa} مورد آمادهٔ همگام‌سازی با سرور`
        : `${failedFa} مورد هنگام همگام‌سازی با خطا روبه‌رو شد`;

  return (
    <>
      {visible && (
        <div
          role="status"
          aria-live="polite"
          data-offline-status-bar
          className={cn(
            "mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold",
            toneClass,
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            {isOffline ? (
              <WifiOff size={16} className="shrink-0" aria-hidden />
            ) : isErrorOnly ? (
              <AlertTriangle size={16} className="shrink-0" aria-hidden />
            ) : (
              <RefreshCw
                size={15}
                className={cn("shrink-0", status.syncing && "animate-spin")}
                aria-hidden
              />
            )}
            <span className="leading-5">{headline}</span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {status.online && status.pending > 0 && !status.syncing && (
              <Button
                type="button"
                size="sm"
                onClick={() => void flushOfflineQueue()}
                className="min-h-10 gap-1.5 rounded-lg px-3 text-xs font-bold"
              >
                <RefreshCw size={13} aria-hidden />
                همگام‌سازی الان
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSheetOpen(true)}
              className="min-h-10 gap-1 rounded-lg border-current/25 bg-background/70 px-3 text-xs font-bold text-current hover:bg-background"
            >
              {isErrorOnly ? "بررسی خطاها" : "مشاهدهٔ صف"}
              <ChevronLeft size={14} aria-hidden />
            </Button>
          </div>
        </div>
      )}

      <OfflineQueueSheet open={sheetOpen} onOpenChange={setSheetOpen} />
    </>
  );
}
