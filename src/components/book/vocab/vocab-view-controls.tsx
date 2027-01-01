"use client";

import { Eye, EyeOff, Image as ImageIcon, LayoutGrid, RotateCw, Rows3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { VocabViewMode } from "@/lib/vocab-prefs-store";

interface VocabViewControlsProps {
  mode: VocabViewMode;
  blindRecall: boolean;
  flipAllTarget: boolean;
  showImages: boolean;
  onToggleBlindRecall: () => void;
  onToggleFlipAll: () => void;
  onToggleShowImages: () => void;
  onChangeMode: (mode: VocabViewMode) => void;
}

/** نوار کنترل‌های نمایش و خودآزمایی سریع (Blind Recall + برگرداندن همه + تصاویر + حالت کارت/جدول) */
export function VocabViewControls({
  mode, blindRecall, flipAllTarget, showImages,
  onToggleBlindRecall, onToggleFlipAll, onToggleShowImages, onChangeMode,
}: VocabViewControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <button
        type="button" onClick={onToggleBlindRecall} aria-pressed={blindRecall}
        title="مخفی‌سازی معانی برای خودآزمایی سریع"
        className={cn(
          "flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9",
          blindRecall ? "border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300" : "text-muted-foreground hover:bg-muted",
        )}
      >
        {blindRecall ? <EyeOff size={13} aria-hidden /> : <Eye size={13} aria-hidden />}
        <span>خودآزمایی</span>
      </button>

      {mode === "cards" && (
        <button
          type="button" onClick={onToggleFlipAll} aria-pressed={flipAllTarget}
          title={flipAllTarget ? "بستن همه کارت‌ها" : "برگرداندن همه کارت‌ها"}
          className="flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9"
        >
          <RotateCw size={13} aria-hidden />
          <span>{flipAllTarget ? "بستن همه" : "برگرداندن همه"}</span>
        </button>
      )}

      <button
        type="button" onClick={onToggleShowImages} aria-pressed={showImages}
        title={showImages ? "مخفی‌سازی تصاویر واژگان" : "نمایش تصاویر واژگان"}
        className={cn(
          "flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9",
          showImages ? "border-primary/40 bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted",
        )}
      >
        {showImages ? <ImageIcon size={13} aria-hidden /> : <EyeOff size={13} aria-hidden />}
        <span>تصاویر</span>
      </button>

      <div className="flex shrink-0 rounded-lg border bg-card p-0.5">
        <Button size="icon" variant={mode === "cards" ? "secondary" : "ghost"} className="h-9 w-9 rounded-md" onClick={() => onChangeMode("cards")} aria-label="نمای کارت">
          <LayoutGrid size={15} />
        </Button>
        <Button size="icon" variant={mode === "table" ? "secondary" : "ghost"} className="h-9 w-9 rounded-md" onClick={() => onChangeMode("table")} aria-label="نمای جدول">
          <Rows3 size={15} />
        </Button>
      </div>
    </div>
  );
}
