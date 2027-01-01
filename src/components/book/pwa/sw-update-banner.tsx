"use client";

import { RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { applySwUpdate, usePwaState } from "@/lib/pwa-store";

export function SwUpdateBanner() {
  const { updateAvailable } = usePwaState();

  if (!updateAvailable) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-sw-update-banner
      className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/35 bg-primary/8 px-3.5 py-2 text-xs font-bold text-foreground"
    >
      <div className="flex items-center gap-2">
        <Sparkles size={15} className="shrink-0 text-primary" aria-hidden />
        <span>نسخهٔ جدید کتابخانه ویژن آماده است.</span>
      </div>
      <Button
        type="button"
        size="sm"
        onClick={() => applySwUpdate()}
        className="min-h-10 gap-1.5 rounded-lg px-3 text-xs font-bold"
      >
        <RefreshCw size={14} aria-hidden />
        به‌روزرسانی
      </Button>
    </div>
  );
}
