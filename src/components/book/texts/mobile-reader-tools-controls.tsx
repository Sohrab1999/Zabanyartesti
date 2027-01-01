"use client";

import {
  AlignJustify, BookOpenText, Columns2, Eye, EyeOff, Highlighter,
  Layers, Moon, PanelBottomOpen, PenLine, ScrollText, Sun, Target, Type,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReadingLayoutMode, TextsFontScale, TranslationMode } from "./texts-prefs";
import type { ReaderTheme, ReaderThemeTokens, ReaderViewMode } from "./story-media";

export interface MobileReaderSettings {
  translationMode: TranslationMode;
  onChangeTranslationMode: (mode: TranslationMode) => void;
  highlightTargetWords: boolean;
  onToggleHighlightTargets: (v: boolean) => void;
  fontScale: TextsFontScale;
  onToggleFontScale: () => void;
}

interface MobileReaderToolsControlsProps {
  theme: ReaderTheme;
  tokens: ReaderThemeTokens;
  viewMode: ReaderViewMode;
  readingLayout: ReadingLayoutMode;
  glossaryOpen: boolean;
  glossaryLabel?: string;
  clozeMode: boolean;
  settings?: MobileReaderSettings;
  onThemeChange: (t: ReaderTheme) => void;
  onViewModeChange: (m: ReaderViewMode) => void;
  onReadingLayoutChange: (l: ReadingLayoutMode) => void;
  onToggleCloze: () => void;
  onToggleGlossary: () => void;
  onActionAndClose: (fn: () => void) => void;
}

const THEME_OPTIONS: readonly { id: ReaderTheme; label: string; Icon: typeof Sun }[] = [
  { id: "paper", label: "کاغذی", Icon: ScrollText },
  { id: "studio", label: "روشن", Icon: Sun },
  { id: "night", label: "شبانه", Icon: Moon },
];

const LAYOUT_OPTIONS: readonly { id: ReadingLayoutMode; label: string; Icon: typeof AlignJustify }[] = [
  { id: "stacked", label: "زیرهم", Icon: AlignJustify },
  { id: "side-by-side", label: "دو‌ستونه", Icon: Columns2 },
  { id: "english-only", label: "انگلیسی", Icon: EyeOff },
];

const TRANSLATION_MODES: readonly { id: TranslationMode; label: string; Icon: typeof Eye }[] = [
  { id: "blur", label: "پوشش هوشمند", Icon: Target },
  { id: "drawer", label: "کشوی ترجمه", Icon: PanelBottomOpen },
  { id: "visible", label: "نمایش کامل", Icon: Eye },
  { id: "hidden", label: "بدون ترجمه", Icon: EyeOff },
];

export function MobileReaderToolsControls({
  theme, tokens, viewMode, readingLayout, glossaryOpen, glossaryLabel, clozeMode, settings,
  onThemeChange, onViewModeChange, onReadingLayoutChange, onToggleCloze, onToggleGlossary, onActionAndClose,
}: MobileReaderToolsControlsProps) {
  const pillCls = (active: boolean) =>
    cn(
      "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[11.5px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
      active ? tokens.activeControl : tokens.mutedText,
    );

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <p className={cn("text-[11px] font-bold", tokens.mutedText)}>حالت نمایش متن</p>
        <div className={cn("grid grid-cols-2 gap-1 rounded-xl p-1", tokens.subtlePanel)} role="group" aria-label="حالت نمایش متن">
          <button type="button" aria-pressed={viewMode === "magazine"} onClick={() => onViewModeChange("magazine")} className={pillCls(viewMode === "magazine")}>
            <BookOpenText size={14} aria-hidden /> نمای مجله‌ای
          </button>
          <button type="button" aria-pressed={viewMode === "focus"} onClick={() => onViewModeChange("focus")} className={pillCls(viewMode === "focus")}>
            <Layers size={14} aria-hidden /> گام‌به‌گام
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <p className={cn("text-[11px] font-bold", tokens.mutedText)}>پوسته مطالعه</p>
        <div className={cn("grid grid-cols-3 gap-1 rounded-xl p-1", tokens.subtlePanel)} role="group" aria-label="پوسته مطالعه">
          {THEME_OPTIONS.map(({ id, label, Icon }) => (
            <button key={id} type="button" aria-pressed={theme === id} onClick={() => onThemeChange(id)} className={pillCls(theme === id)}>
              <Icon size={13} aria-hidden /> {label}
            </button>
          ))}
        </div>
      </div>

      {viewMode === "magazine" && (
        <div className="space-y-1.5">
          <p className={cn("text-[11px] font-bold", tokens.mutedText)}>چیدمان متن</p>
          <div className={cn("grid grid-cols-3 gap-1 rounded-xl p-1", tokens.subtlePanel)} role="group" aria-label="چیدمان متن">
            {LAYOUT_OPTIONS.map(({ id, label, Icon }) => (
              <button key={id} type="button" aria-pressed={readingLayout === id} onClick={() => onReadingLayoutChange(id)} className={pillCls(readingLayout === id)}>
                <Icon size={13} aria-hidden /> {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={cn("grid gap-2", glossaryLabel ? "grid-cols-2" : "grid-cols-1")}>
        <button
          type="button" aria-pressed={clozeMode} onClick={() => onActionAndClose(onToggleCloze)}
          className={cn("inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors", tokens.divider, clozeMode ? tokens.activeControl : tokens.accentText)}
        >
          <PenLine size={14} aria-hidden /> جای‌خالی
        </button>
        {glossaryLabel && (
          <button
            type="button" aria-expanded={glossaryOpen} onClick={() => onActionAndClose(onToggleGlossary)}
            className={cn("inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors", tokens.divider, glossaryOpen ? tokens.activeControl : tokens.accentText)}
          >
            {glossaryLabel}
          </button>
        )}
      </div>

      {settings && (
        <div className={cn("space-y-3 border-t pt-3.5", tokens.divider)}>
          <div className="space-y-1.5">
            <p className={cn("text-[11px] font-bold", tokens.mutedText)}>ترجمهٔ فارسی</p>
            <div className={cn("grid grid-cols-2 gap-1 rounded-xl p-1", tokens.subtlePanel)} role="group" aria-label="حالت نمایش ترجمه فارسی">
              {TRANSLATION_MODES.map(({ id, label, Icon }) => (
                <button key={id} type="button" aria-pressed={settings.translationMode === id} onClick={() => settings.onChangeTranslationMode(id)} className={pillCls(settings.translationMode === id)}>
                  <Icon size={13} aria-hidden /> <span className="whitespace-nowrap">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <button
              type="button" aria-pressed={settings.highlightTargetWords} onClick={() => settings.onToggleHighlightTargets(!settings.highlightTargetWords)}
              className={cn("flex min-h-10 w-full items-center justify-between rounded-xl border px-3 text-xs font-bold transition-colors", tokens.divider, settings.highlightTargetWords ? "border-primary/40 bg-primary/10 text-primary" : tokens.mutedText)}
            >
              <span className="inline-flex items-center gap-2"><Highlighter size={14} aria-hidden /> هایلایت واژگان کلیدی</span>
              <span className="text-[11px]">{settings.highlightTargetWords ? "روشن" : "خاموش"}</span>
            </button>
            <button
              type="button" aria-pressed={settings.fontScale === "large"} onClick={settings.onToggleFontScale}
              className={cn("flex min-h-10 w-full items-center justify-between rounded-xl border px-3 text-xs font-bold transition-colors", tokens.divider, settings.fontScale === "large" ? "border-primary/40 bg-primary/10 text-primary" : tokens.mutedText)}
            >
              <span className="inline-flex items-center gap-2"><Type size={14} aria-hidden /> اندازهٔ قلم مطالعه</span>
              <span className="tabular-nums text-[11px]">{settings.fontScale === "large" ? "بزرگ (A+)" : "استاندارد (A)"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
