"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Download, HardDrive, Loader2, Trash2, WifiOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { tinyTranslateClient, useTinyTranslateState } from "@/lib/dictionary/tiny-translate-client";
import { TINY_TRANSLATE_TOTAL_EST_BYTES, formatBytesFa } from "@/lib/dictionary/tiny-translate-protocol";

const STATUS_META = {
  idle: { label: "غیرفعال", cls: "border-border bg-muted/60 text-muted-foreground" },
  downloading: { label: "در حال دانلود…", cls: "border-primary/35 bg-primary/10 text-primary" },
  ready: { label: "آماده (آفلاین)", cls: "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
  error: { label: "خطا در بارگذاری", cls: "border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300" },
  unsupported: { label: "پشتیبانی‌نشده", cls: "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300" },
} as const;

export function OfflineTranslatorPopover() {
  const state = useTinyTranslateState();
  const [open, setOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    if (open) void tinyTranslateClient.refreshCacheStatus();
  }, [open]);

  const badge = STATUS_META[state.status];
  const hasCached = state.cachedBytes > 0 || state.cachedFiles > 0;
  const isBusy = state.status === "downloading";

  const handleClear = async () => {
    setClearing(true);
    try {
      await tinyTranslateClient.clearCache();
    } finally {
      setClearing(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-expanded={open}
          aria-label="تنظیمات مترجم آفلاین TinyTranslate"
          className={`inline-flex h-9 w-full shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:w-auto sm:gap-1.5 sm:px-2.5 ${
            state.status === "ready"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : open
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-border bg-card text-foreground hover:bg-muted/70"
          }`}
        >
          {isBusy ? (
            <Loader2 size={13} className="shrink-0 animate-spin text-primary" aria-hidden />
          ) : state.status === "ready" ? (
            <CheckCircle2 size={13} className="shrink-0" aria-hidden />
          ) : (
            <WifiOff size={13} className="shrink-0 text-primary" aria-hidden />
          )}
          <span>
            {isBusy ? `${state.progressPct.toLocaleString("fa-IR")}٪` : (<><span className="sm:hidden">آفلاین</span><span className="hidden sm:inline">مترجم آفلاین</span></>)}
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        collisionPadding={12}
        className="w-80 space-y-3 rounded-xl p-3.5 text-right text-xs"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-black text-foreground">تنظیمات مترجم آفلاین</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">موتور سبک TinyTranslate (انگلیسی ↔ فارسی)</p>
          </div>
          <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${badge.cls}`}>
            {badge.label}
          </span>
        </div>

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          بارگذاری کاملاً اختیاری است؛ پس از دانلود یک‌باره ({formatBytesFa(TINY_TRANSLATE_TOTAL_EST_BYTES)}) در حافظهٔ مرورگر ذخیره می‌شود و بدون اینترنت و بدون ارسال متن به سرور کار می‌کند.
        </p>

        {isBusy && (
          <div className="space-y-1.5 rounded-lg border border-primary/25 bg-primary/5 p-2.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-primary">
              <span className="truncate">{state.currentFileLabel ?? "در حال آماده‌سازی…"}</span>
              <span className="shrink-0 tabular-nums">{state.progressPct.toLocaleString("fa-IR")}٪</span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={state.progressPct}
              className="h-2 w-full overflow-hidden rounded-sm bg-muted"
            >
              <div
                className="h-full rounded-sm bg-primary transition-all duration-200"
                style={{ width: `${state.progressPct}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {formatBytesFa(state.downloadedBytes)} از {formatBytesFa(state.totalBytes)}
            </p>
          </div>
        )}

        {state.errorFa && (
          <div role="alert" className="flex items-start gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-[11px] font-medium text-rose-700 dark:text-rose-300">
            <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden />
            <span>{state.errorFa}</span>
          </div>
        )}

        <div className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/35 px-2.5 py-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
            <HardDrive size={13} className="text-primary" aria-hidden />
            <span>حجم اشغالی کش:</span>
          </span>
          <span className="font-bold text-foreground tabular-nums">{formatBytesFa(state.cachedBytes)}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {isBusy ? (
            <Button type="button" variant="outline" size="sm" onClick={() => tinyTranslateClient.cancelDownload()} className="min-h-8 flex-1 gap-1.5 rounded-md text-[11px] font-bold">
              <X size={13} aria-hidden /><span>لغو دانلود</span>
            </Button>
          ) : state.status !== "ready" && state.supported ? (
            <Button type="button" size="sm" onClick={() => void tinyTranslateClient.enableAndDownload()} className="min-h-8 flex-1 gap-1.5 rounded-md text-[11px] font-bold">
              <Download size={13} aria-hidden />
              <span>{hasCached ? "راه‌اندازی از حافظهٔ کش" : `فعال‌سازی (${formatBytesFa(TINY_TRANSLATE_TOTAL_EST_BYTES)})`}</span>
            </Button>
          ) : null}

          {(hasCached || state.status === "ready") && !isBusy && (
            <Button type="button" variant="outline" size="sm" disabled={clearing} onClick={() => void handleClear()} className="min-h-8 gap-1.5 rounded-md border-rose-500/35 px-2.5 text-[11px] font-bold text-rose-700 hover:bg-rose-500/10 dark:text-rose-300">
              {clearing ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <Trash2 size={13} aria-hidden />}
              <span>پاک‌سازی کش</span>
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
