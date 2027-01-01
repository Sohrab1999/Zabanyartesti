"use client";

import { useState } from "react";
import { Maximize2, Minimize2, SlidersHorizontal, X } from "lucide-react";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import type { ReadingLayoutMode } from "./texts-prefs";
import type { ReaderTheme, ReaderThemeTokens, ReaderViewMode } from "./story-media";
import { AudioPlaybackBar } from "./audio-playback-bar";
import type { SentenceAudioController } from "./use-sentence-audio";
import { useVirtualKeyboard } from "./use-virtual-keyboard";
import { toggleReaderFullscreen, useReaderFullscreen, useReaderFullscreenLifecycle } from "./reader-fullscreen-store";
import { MobileReaderToolsControls, type MobileReaderSettings } from "./mobile-reader-tools-controls";

export type { MobileReaderSettings };

interface MobileReaderToolsSheetProps {
  theme: ReaderTheme;
  tokens: ReaderThemeTokens;
  viewMode: ReaderViewMode;
  readingLayout: ReadingLayoutMode;
  glossaryOpen: boolean;
  glossaryLabel?: string;
  clozeMode: boolean;
  audio: SentenceAudioController;
  settings?: MobileReaderSettings;
  onThemeChange: (t: ReaderTheme) => void;
  onViewModeChange: (m: ReaderViewMode) => void;
  onReadingLayoutChange: (l: ReadingLayoutMode) => void;
  onToggleCloze: () => void;
  onToggleGlossary: () => void;
}

export function MobileReaderToolsSheet(props: MobileReaderToolsSheetProps) {
  const { theme, tokens, audio } = props;
  const [open, setOpen] = useState(false);
  const isFullscreen = useReaderFullscreen();
  const keyboardOpen = useVirtualKeyboard();
  useReaderFullscreenLifecycle(isFullscreen);

  const fabBottomCls = audio.isActive
    ? isFullscreen
      ? "bottom-[calc(122px+env(safe-area-inset-bottom))]"
      : "bottom-[calc(168px+env(safe-area-inset-bottom))]"
    : isFullscreen
      ? "bottom-[calc(16px+env(safe-area-inset-bottom))]"
      : "bottom-[calc(70px+env(safe-area-inset-bottom))]";

  const handleActionAndClose = (fn: () => void) => {
    fn();
    setOpen(false);
  };

  return (
    <div className="lg:hidden">
      {isFullscreen && (
        <button
          type="button"
          onClick={toggleReaderFullscreen}
          aria-label="خروج از حالت تمام‌صفحه"
          className={cn(
            "fixed left-3 top-[calc(10px+env(safe-area-inset-top))] z-40 inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold shadow-lg backdrop-blur-md transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
            theme === "night" && "dark",
            tokens.surface,
            tokens.proseText,
          )}
        >
          <Minimize2 size={14} aria-hidden />
          <span>خروج</span>
        </button>
      )}

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <button
            type="button"
            aria-label="باز کردن ابزارهای مطالعه"
            aria-expanded={open}
            className={cn(
              "fixed left-3 z-40 inline-flex h-11 items-center gap-2 rounded-full border px-4 text-xs font-bold shadow-xl backdrop-blur-md transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              fabBottomCls,
              keyboardOpen && "pointer-events-none translate-y-24 opacity-0",
              theme === "night" && "dark",
              tokens.activeControl,
              tokens.divider,
            )}
          >
            <SlidersHorizontal size={15} aria-hidden />
            <span>ابزارها</span>
          </button>
        </DrawerTrigger>

        <DrawerContent
          data-reader-theme={theme}
          className={cn(
            "h-[96dvh] max-h-[96dvh] rounded-t-2xl border-t data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:max-h-[96dvh] lg:hidden",
            theme === "night" && "dark",
            tokens.surface,
            tokens.divider,
          )}
        >
          <DrawerHeader className="flex flex-row items-center justify-between border-b px-4 py-3 text-right">
            <div className="min-w-0">
              <DrawerTitle className={cn("text-sm font-black", tokens.proseText)}>ابزارهای مطالعه</DrawerTitle>
              <DrawerDescription className="sr-only">تنظیمات نمایش، پوسته، ترجمه، صدا و حالت تمام‌صفحه</DrawerDescription>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleActionAndClose(toggleReaderFullscreen)}
                aria-pressed={isFullscreen}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-bold transition-colors",
                  tokens.divider,
                  isFullscreen ? tokens.activeControl : tokens.accentText,
                )}
              >
                {isFullscreen ? <Minimize2 size={13} aria-hidden /> : <Maximize2 size={13} aria-hidden />}
                <span>{isFullscreen ? "خروج تمام‌صفحه" : "تمام‌صفحه"}</span>
              </button>
              <DrawerClose asChild>
                <button
                  type="button"
                  aria-label="بستن ابزارهای مطالعه"
                  className={cn("inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-current/5", tokens.mutedText)}
                >
                  <X size={16} aria-hidden />
                </button>
              </DrawerClose>
            </div>
          </DrawerHeader>

          <div className="space-y-4 overflow-y-auto px-4 pb-[calc(18px+env(safe-area-inset-bottom))] pt-3.5 text-right">
            <div className={cn("space-y-1.5 rounded-xl border p-2.5", tokens.divider, tokens.subtlePanel)}>
              <p className={cn("text-[11px] font-bold", tokens.mutedText)}>روخوانی و تنظیمات صدا</p>
              <AudioPlaybackBar audio={audio} totalItems={audio.totalSentences} unitLabel="جمله" idleLabel="روخوانی پیوسته" />
            </div>

            <MobileReaderToolsControls
              theme={props.theme}
              tokens={props.tokens}
              viewMode={props.viewMode}
              readingLayout={props.readingLayout}
              glossaryOpen={props.glossaryOpen}
              glossaryLabel={props.glossaryLabel}
              clozeMode={props.clozeMode}
              settings={props.settings}
              onThemeChange={props.onThemeChange}
              onViewModeChange={props.onViewModeChange}
              onReadingLayoutChange={props.onReadingLayoutChange}
              onToggleCloze={props.onToggleCloze}
              onToggleGlossary={props.onToggleGlossary}
              onActionAndClose={handleActionAndClose}
            />
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
