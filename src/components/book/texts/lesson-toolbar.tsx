"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Check, ChevronDown, ChevronUp, ListFilter } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { ReadingLayoutMode, TextsFontScale, TranslationMode } from "./texts-prefs";
import { filterLessonTabs, type TextLessonTab } from "./use-scoped-text-lesson";
import { LessonSearchBar } from "./lesson-search-bar";
import { ReadingSettingsPopover } from "./reading-settings-popover";

export type LessonTabItem = TextLessonTab;

interface LessonToolbarProps {
  lessonTabs: LessonTabItem[];
  activeLesson: number;
  onSelectLesson: (lesson: number) => void;
  studioHeaderSlot?: ReactNode;
  showFa?: boolean;
  onToggleFa?: (v: boolean) => void;
  translationMode?: TranslationMode;
  onChangeTranslationMode?: (mode: TranslationMode) => void;
  readingLayout?: ReadingLayoutMode;
  onChangeReadingLayout?: (layout: ReadingLayoutMode) => void;
  highlightTargetWords?: boolean;
  onToggleHighlightTargets?: (v: boolean) => void;
  fontScale?: TextsFontScale;
  onToggleFontScale?: () => void;
  switchId?: string;
  label?: string;
  hideMobileSettings?: boolean;
}

const CHUNK_SIZE = 10;
const SEARCH_THRESHOLD = 8;

export function LessonToolbar({
  lessonTabs, activeLesson, onSelectLesson, studioHeaderSlot, showFa = true, onToggleFa,
  translationMode, onChangeTranslationMode, readingLayout = "stacked", onChangeReadingLayout,
  highlightTargetWords = true, onToggleHighlightTargets, fontScale = "normal", onToggleFontScale, hideMobileSettings = false,
}: LessonToolbarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLargeBook = lessonTabs.length > CHUNK_SIZE;
  const showSearch = lessonTabs.length > SEARCH_THRESHOLD;
  const effectiveMode: TranslationMode = translationMode ?? (showFa ? "visible" : "hidden");
  const isSearching = showSearch && searchQuery.trim().length > 0;

  const activeIdx = useMemo(() => {
    const idx = lessonTabs.findIndex((t) => t.lesson === activeLesson);
    return idx >= 0 ? idx : 0;
  }, [lessonTabs, activeLesson]);
  const activeTab = lessonTabs[activeIdx];

  const chunks = useMemo(() => {
    if (!isLargeBook) return [lessonTabs];
    const groups: LessonTabItem[][] = [];
    for (let i = 0; i < lessonTabs.length; i += CHUNK_SIZE) groups.push(lessonTabs.slice(i, i + CHUNK_SIZE));
    return groups;
  }, [isLargeBook, lessonTabs]);

  const activeChunkIdx = Math.floor(activeIdx / CHUNK_SIZE);
  const visibleTabs = useMemo(
    () => (isSearching ? filterLessonTabs(lessonTabs, searchQuery) : (chunks[activeChunkIdx] ?? lessonTabs)),
    [isSearching, lessonTabs, searchQuery, chunks, activeChunkIdx],
  );

  const goPrev = () => { if (activeIdx > 0) onSelectLesson(lessonTabs[activeIdx - 1].lesson); };
  const goNext = () => { if (activeIdx < lessonTabs.length - 1) onSelectLesson(lessonTabs[activeIdx + 1].lesson); };

  const handleSelectLesson = (lesson: number) => {
    onSelectLesson(lesson);
    setMobileOpen(false);
  };

  return (
    <div className="space-y-2 rounded-2xl border bg-card/70 p-2.5 sm:p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {studioHeaderSlot ? <div className="flex flex-wrap items-center gap-2">{studioHeaderSlot}</div> : <span />}
        <div className={cn(hideMobileSettings && "hidden lg:block")}>
          <ReadingSettingsPopover
            translationMode={effectiveMode}
            onChangeTranslationMode={onChangeTranslationMode}
            onToggleFa={onToggleFa}
            readingLayout={readingLayout}
            onChangeReadingLayout={onChangeReadingLayout}
            highlightTargetWords={highlightTargetWords}
            onToggleHighlightTargets={onToggleHighlightTargets}
            fontScale={fontScale}
            onToggleFontScale={onToggleFontScale}
          />
        </div>
      </div>

      {lessonTabs.length > 1 && (
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          className="flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/50 px-3 text-xs font-bold text-foreground transition-colors hover:bg-muted/80 md:hidden"
        >
          <span className="flex min-w-0 items-center gap-2 truncate">
            <ListFilter size={14} className="shrink-0 text-primary" aria-hidden />
            <span className="truncate">{activeTab?.label ?? `درس ${faNum(activeLesson)}`}</span>
            <span className="shrink-0 text-[11px] font-semibold text-muted-foreground tabular-nums">
              ({faNum(activeIdx + 1)} از {faNum(lessonTabs.length)})
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11.5px] font-bold text-primary">
            {mobileOpen ? "بستن فهرست" : "انتخاب درس"}
            {mobileOpen ? <ChevronUp size={15} aria-hidden /> : <ChevronDown size={15} aria-hidden />}
          </span>
        </button>
      )}

      <div className={cn("space-y-2 border-t border-border/60 pt-2 md:block", mobileOpen ? "block" : "hidden")}>
        <LessonSearchBar
          showSearch={showSearch} isLargeBook={isLargeBook} isSearching={isSearching}
          searchQuery={searchQuery} onSearchChange={setSearchQuery}
          chunks={chunks} activeChunkIdx={activeChunkIdx} activeIdx={activeIdx}
          totalTabs={lessonTabs.length} visibleCount={visibleTabs.length}
          onSelectLesson={handleSelectLesson} onPrev={goPrev} onNext={goNext}
        />

        <div className="flex max-w-full flex-wrap gap-1.5 pt-0.5">
          {visibleTabs.length === 0 ? (
            <div className="flex items-center gap-2 py-1 text-xs text-muted-foreground">
              <span>موردی با این عنوان پیدا نشد.</span>
              <button type="button" onClick={() => setSearchQuery("")} className="font-bold text-primary hover:underline">نمایش همه</button>
            </div>
          ) : (
            visibleTabs.map((t) => (
              <button
                key={t.lesson} type="button" onClick={() => handleSelectLesson(t.lesson)} title={t.searchHint || t.label}
                className={cn(
                  "flex min-h-10 shrink-0 items-center gap-1 rounded-lg px-3 text-xs font-bold whitespace-nowrap tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-9 sm:min-h-0",
                  activeLesson === t.lesson ? "bg-primary text-primary-foreground shadow-xs" : "bg-muted/70 text-muted-foreground hover:text-foreground",
                )}
              >
                {t.completed && <Check size={12} className={activeLesson === t.lesson ? "text-primary-foreground" : "text-emerald-600 dark:text-emerald-400"} aria-hidden />}
                <span>{t.label}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
