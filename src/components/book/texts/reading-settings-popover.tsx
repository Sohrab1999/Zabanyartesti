"use client";

import { useState } from "react";
import {
  AlignJustify,
  Columns2,
  Eye,
  EyeOff,
  Highlighter,
  PanelBottomOpen,
  SlidersHorizontal,
  Target,
  Type,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { ReadingLayoutMode, TextsFontScale, TranslationMode } from "./texts-prefs";

interface ReadingSettingsPopoverProps {
  translationMode: TranslationMode;
  onChangeTranslationMode?: (mode: TranslationMode) => void;
  onToggleFa?: (v: boolean) => void;
  readingLayout?: ReadingLayoutMode;
  onChangeReadingLayout?: (layout: ReadingLayoutMode) => void;
  highlightTargetWords: boolean;
  onToggleHighlightTargets?: (v: boolean) => void;
  fontScale: TextsFontScale;
  onToggleFontScale?: () => void;
}

const TRANSLATION_MODES: readonly { id: TranslationMode; label: string; Icon: typeof Eye }[] = [
  { id: "blur", label: "پوشش هوشمند", Icon: Target },
  { id: "drawer", label: "کشوی ترجمه", Icon: PanelBottomOpen },
  { id: "visible", label: "نمایش کامل", Icon: Eye },
  { id: "hidden", label: "بدون ترجمه", Icon: EyeOff },
];

const LAYOUT_MODES: readonly { id: ReadingLayoutMode; label: string; Icon: typeof AlignJustify }[] = [
  { id: "stacked", label: "زیرهم", Icon: AlignJustify },
  { id: "side-by-side", label: "دو‌ستونه", Icon: Columns2 },
  { id: "english-only", label: "فقط انگلیسی", Icon: EyeOff },
];

export function ReadingSettingsPopover({
  translationMode,
  onChangeTranslationMode,
  onToggleFa,
  readingLayout = "stacked",
  onChangeReadingLayout,
  highlightTargetWords,
  onToggleHighlightTargets,
  fontScale,
  onToggleFontScale,
}: ReadingSettingsPopoverProps) {
  const [open, setOpen] = useState(false);

  const handleMode = (mode: TranslationMode) => {
    onChangeTranslationMode?.(mode);
    onToggleFa?.(mode !== "hidden");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-expanded={open}
          aria-label="تنظیمات مطالعه"
          className={cn(
            "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-[11.5px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-9 sm:min-h-0",
            open
              ? "border-primary/50 bg-primary/10 text-primary"
              : "bg-card text-foreground hover:bg-muted/70",
          )}
        >
          <SlidersHorizontal size={14} className="shrink-0 text-primary" aria-hidden />
          <span>تنظیمات مطالعه</span>
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-72 space-y-4 rounded-xl p-3.5 text-right sm:w-80">
        <div className="space-y-2">
          <p className="text-[11.5px] font-bold text-muted-foreground">ترجمهٔ فارسی</p>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted/60 p-1" role="group" aria-label="حالت نمایش ترجمه فارسی">
            {TRANSLATION_MODES.map(({ id, label, Icon }) => {
              const active = translationMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleMode(id)}
                  aria-pressed={active}
                  className={cn(
                    "flex min-h-9 flex-col items-center justify-center gap-1 rounded-md px-1.5 py-1.5 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                    active ? "bg-card text-primary shadow-xs" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon size={13} aria-hidden />
                  <span className="whitespace-nowrap">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {onChangeReadingLayout && (
          <div className="space-y-2">
            <p className="text-[11.5px] font-bold text-muted-foreground">چیدمان متن</p>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted/60 p-1" role="group" aria-label="چیدمان نمایش ریدینگ">
              {LAYOUT_MODES.map(({ id, label, Icon }) => {
                const active = readingLayout === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeReadingLayout(id)}
                    aria-pressed={active}
                    className={cn(
                      "flex min-h-9 flex-col items-center justify-center gap-1 rounded-md px-1.5 py-1.5 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                      active ? "bg-card text-primary shadow-xs" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon size={13} aria-hidden />
                    <span className="whitespace-nowrap">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1.5 border-t pt-3">
          {onToggleHighlightTargets && (
            <button
              type="button"
              onClick={() => onToggleHighlightTargets(!highlightTargetWords)}
              aria-pressed={highlightTargetWords}
              className={cn(
                "flex min-h-10 items-center justify-between rounded-lg border px-3 text-[12px] font-bold transition-colors",
                highlightTargetWords
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="inline-flex items-center gap-2">
                <Highlighter size={14} aria-hidden /> هایلایت واژگان کلیدی
              </span>
              <span className="text-[11px]">{highlightTargetWords ? "روشن" : "خاموش"}</span>
            </button>
          )}
          {onToggleFontScale && (
            <button
              type="button"
              onClick={onToggleFontScale}
              aria-pressed={fontScale === "large"}
              className={cn(
                "flex min-h-10 items-center justify-between rounded-lg border px-3 text-[12px] font-bold transition-colors",
                fontScale === "large"
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="inline-flex items-center gap-2">
                <Type size={14} aria-hidden /> اندازهٔ قلم مطالعه
              </span>
              <span className="tabular-nums text-[11px]">{fontScale === "large" ? "بزرگ (A+)" : "استاندارد (A)"}</span>
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
