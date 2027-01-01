"use client";

import {
  AlertTriangle, BookOpen, CheckCircle2, ClipboardCheck, CloudOff, Layers,
  Lightbulb, RefreshCw, Star, StickyNote, Trash2, Wifi, WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useBook } from "@/lib/book-context";
import {
  clearFailedOfflineItems, flushOfflineQueue, retryFailedOfflineItems,
  useOfflineQueueStatus,
} from "@/lib/offline-queue";
import type { QueueItemCategory } from "@/lib/offline-queue-types";
import { OfflineBookCard } from "./offline-book-card";

function CategoryIcon({ category }: { category: QueueItemCategory }) {
  const cls = "shrink-0 text-primary";
  if (category === "attempt") return <ClipboardCheck size={15} className={cls} aria-hidden />;
  if (category === "progress") return <BookOpen size={15} className={cls} aria-hidden />;
  if (category === "srs") return <Layers size={15} className={cls} aria-hidden />;
  if (category === "note") return <StickyNote size={15} className={cls} aria-hidden />;
  if (category === "survey") return <Star size={15} className={cls} aria-hidden />;
  if (category === "suggestion") return <Lightbulb size={15} className={cls} aria-hidden />;
  return <CloudOff size={15} className={cls} aria-hidden />;
}

function formatClockFa(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

interface OfflineQueueSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OfflineQueueSheet({ open, onOpenChange }: OfflineQueueSheetProps) {
  const status = useOfflineQueueStatus();
  const { books } = useBook();
  const bookTitle = (id: string | null) =>
    id ? (books.find((b) => b.id === id)?.title ?? id) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] max-w-md gap-4 overflow-y-auto rounded-2xl p-5 sm:p-6" dir="rtl">
        <DialogHeader className="pl-10 text-right">
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            {status.online ? (
              <Wifi size={18} className="text-emerald-600 dark:text-emerald-400" aria-hidden />
            ) : (
              <WifiOff size={18} className="text-amber-600 dark:text-amber-400" aria-hidden />
            )}
            وضعیت اتصال و صف همگام‌سازی
          </DialogTitle>
          <DialogDescription className="text-right text-xs leading-6">
            {status.online
              ? status.lastSyncedAt
                ? `اتصال برقرار است · آخرین همگام‌سازی موفق: ${formatClockFa(status.lastSyncedAt)}`
                : "اتصال اینترنت برقرار است."
              : "اینترنت قطع است؛ نتایج آزمون‌ها و پیشرفتت امن روی همین دستگاه نگه داشته می‌شود."}
          </DialogDescription>
        </DialogHeader>

        <OfflineBookCard />

        {status.pending > 0 && (
          <section className="space-y-2.5" aria-label="موارد در صف همگام‌سازی">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-foreground">
                در صف ارسال ({status.pending.toLocaleString("fa-IR")} مورد)
              </h3>
              {status.online && (
                <Button
                  size="sm"
                  disabled={status.syncing}
                  onClick={() => void flushOfflineQueue()}
                  className="min-h-10 gap-1.5 rounded-lg text-xs font-bold"
                >
                  <RefreshCw size={14} className={status.syncing ? "animate-spin" : ""} aria-hidden />
                  {status.syncing ? "در حال همگام‌سازی..." : "همگام‌سازی الان"}
                </Button>
              )}
            </div>
            <ul className="space-y-1.5">
              {status.itemsSummary.map((item) => {
                const title = bookTitle(item.bookId);
                return (
                  <li key={item.id} className="flex items-center justify-between gap-2 rounded-xl border bg-card/70 px-3 py-2.5 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <CategoryIcon category={item.category} />
                      <div className="min-w-0">
                        <p className="truncate font-bold text-foreground">{item.label}</p>
                        {title && <p className="truncate text-[11px] text-muted-foreground">{title}</p>}
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">{formatClockFa(item.at)}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {status.failedCount > 0 && (
          <section className="space-y-2.5 rounded-xl border border-rose-500/35 bg-rose-500/8 p-3.5" aria-label="موارد نیازمند بررسی">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-300">
              <AlertTriangle size={15} aria-hidden />
              {status.failedCount.toLocaleString("fa-IR")} مورد همگام نشد
            </div>
            <ul className="space-y-1.5">
              {status.failedSummary.map((item) => (
                <li key={item.id} className="rounded-lg border border-rose-500/20 bg-background/80 px-3 py-2 text-xs">
                  <p className="font-bold text-foreground">{item.label}</p>
                  <p className="mt-0.5 text-[11px] text-rose-700 dark:text-rose-300">{item.reason}</p>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button size="sm" disabled={!status.online || status.syncing} onClick={() => void retryFailedOfflineItems()} className="min-h-10 flex-1 gap-1.5 rounded-lg text-xs font-bold">
                <RefreshCw size={14} aria-hidden /> تلاش دوباره
              </Button>
              <Button size="sm" variant="outline" onClick={clearFailedOfflineItems} className="min-h-10 gap-1.5 rounded-lg text-xs font-bold">
                <Trash2 size={14} aria-hidden /> پاک‌کردن خطاها
              </Button>
            </div>
          </section>
        )}

        {status.pending === 0 && status.failedCount === 0 && (
          <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs font-bold text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 size={17} className="shrink-0" aria-hidden />
            همهٔ پیشرفت‌ها و آزمون‌هایت با سرور همگام است.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
