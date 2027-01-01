"use client";

import { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, BookOpenText, NotebookPen } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBook, useBookData } from "@/lib/book-context";
import { requestCrossBookJump } from "@/lib/cross-book-jump";
import { computeLookupPosition } from "@/lib/lookup-position";
import { toggleLookupDocked, useLookupDocked } from "@/lib/lookup-dock-store";
import { computeDesktopDockBox, computeMobileSheetGeometry, DESKTOP_DOCK_MIN_WIDTH } from "@/lib/lookup-sheet-state";
import { getLookupMaps, type LookupHit } from "@/lib/word-tokenizer";
import { useReaderFullscreen } from "../texts/reader-fullscreen-store";
import type { ReaderTheme } from "../texts/story-media";
import { CrossBookSection } from "../cross-book-section";
import { WordContextSection, useWordContextLookup } from "../word-context-section";
import { ContextualClozePanel } from "./contextual-cloze-panel";
import { LookupMeaningTab } from "./lookup-meaning-tab";
import { LookupPopoverHeader } from "./lookup-popover-header";
import { WordNoteSection } from "./word-note-section";
import { useLookupPopoverData } from "./use-lookup-popover-data";
import { useLookupPopoverLifecycle } from "./use-lookup-popover-lifecycle";
import { useLookupSheetGesture } from "./use-lookup-sheet-gesture";

export type LookupTabId = "meaning" | "examples" | "note";

export function LookupPopover({
  sel, sourceText, wordPositionLabel, anchorScrollToken, readerTheme, backWord, onGoBack, onPrevWord, onNextWord, onSelectWord, onClose,
}: {
  sel: { hit: LookupHit; x: number; y: number; anchorTop?: number };
  sourceText?: string;
  wordPositionLabel?: string;
  anchorScrollToken?: number;
  readerTheme?: ReaderTheme | null;
  backWord?: string;
  onGoBack?: () => void;
  onPrevWord?: () => void;
  onNextWord?: () => void;
  onSelectWord?: (word: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { bookId, setBook } = useBook();
  const data = useBookData();
  const isFullscreen = useReaderFullscreen();
  const dockedPref = useLookupDocked();
  const { hit } = sel;
  const [activeTab, setActiveTab] = useState<LookupTabId>("meaning");
  const allowContextWave2 = !hit.related;
  const { entry: contextEntry } = useWordContextLookup(bookId, hit.word, allowContextWave2 && activeTab === "examples", true);
  const d = useLookupPopoverData(hit, sourceText, contextEntry?.sentences, onClose);
  const { orderedContext, hasSavedNote } = d;
  const verbForms = useMemo(() => {
    const maps = getLookupMaps(data.dictionary, data.vocab.all, data.verbs);
    return maps.verbs.get(hit.queriedForm?.toLowerCase() ?? "") ?? maps.verbs.get(hit.word.toLowerCase());
  }, [data.dictionary, data.vocab.all, data.verbs, hit.queriedForm, hit.word]);

  const prelimDock = dockedPref && (typeof window !== "undefined" ? window.innerWidth >= DESKTOP_DOCK_MIN_WIDTH : false);
  const viewport = useLookupPopoverLifecycle({
    containerRef: ref, anchorScrollToken, isDocked: prelimDock, onPrevWord, onNextWord, onClose,
  });

  const posLayout = computeLookupPosition({
    x: sel.x, y: sel.y, anchorTop: sel.anchorTop, viewportWidth: viewport.vw, viewportHeight: viewport.vh, isFullscreen,
  });
  const isMobileSheet = posLayout.placement === "mobile-sheet";
  const canDock = !isMobileSheet && viewport.vw >= DESKTOP_DOCK_MIN_WIDTH;
  const isDocked = canDock && dockedPref;

  const gesture = useLookupSheetGesture({ enabled: isMobileSheet, containerRef: ref, activeTab, onClose });
  const sheetGeom = isMobileSheet
    ? computeMobileSheetGeometry({ viewportHeight: viewport.vh, maxHeight: posLayout.maxHeight, snap: gesture.snap, isFullscreen, keyboardOpen: gesture.keyboardOpen })
    : null;
  const dockBox = isDocked
    ? computeDesktopDockBox({ viewportWidth: viewport.vw, viewportHeight: viewport.vh, isFullscreen })
    : null;

  if (typeof document === "undefined") return null;

  const boxStyle: React.CSSProperties = isMobileSheet && sheetGeom
    ? {
        height: sheetGeom.height,
        maxHeight: sheetGeom.maxHeight,
        ...(sheetGeom.bottomOffsetPx !== undefined ? { bottom: sheetGeom.bottomOffsetPx } : {}),
        ...(gesture.dragOffsetY !== 0 ? { transform: `translate3d(0, ${gesture.dragOffsetY}px, 0)` } : {}),
      }
    : isDocked && dockBox
      ? { left: dockBox.left, top: dockBox.top, width: dockBox.width, height: dockBox.height, maxHeight: dockBox.height }
      : {
          width: posLayout.width, maxHeight: posLayout.maxHeight, left: posLayout.left,
          ...(posLayout.top !== undefined ? { top: posLayout.top } : {}),
          ...(posLayout.bottom !== undefined ? { bottom: posLayout.bottom } : {}),
        };

  const tabBase =
    "flex min-h-10 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 text-[11.5px] font-black transition-all";

  return createPortal(
    <>
      {isMobileSheet && (
        <div aria-hidden onClick={onClose} className="fixed inset-0 z-[105] bg-black/35 backdrop-blur-[1px] transition-opacity motion-reduce:transition-none sm:hidden" />
      )}
      <div
        ref={ref} role="dialog" aria-modal={isMobileSheet ? "true" : undefined}
        aria-label={`معنی ${hit.word}`}
        data-placement={isDocked ? "docked" : posLayout.placement}
        data-sheet-snap={isMobileSheet ? gesture.snap : undefined}
        data-reader-theme={readerTheme ?? undefined} style={boxStyle}
        className={cn(
          "fixed z-[110] flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card text-foreground shadow-2xl shadow-black/35 motion-reduce:animate-none motion-reduce:transition-none",
          isDocked ? "lookup-dock-in" : "lookup-pop",
          isMobileSheet && !gesture.isDragging && "transition-[transform] duration-200 ease-out",
          readerTheme === "night" && "dark",
          isMobileSheet && (isFullscreen ? "inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))]" : "inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))]"),
        )}
      >
        <LookupPopoverHeader
          word={hit.word} queriedForm={hit.queriedForm} grammarNote={hit.grammarNote}
          meaningFa={d.effectiveMeaning} phonetic={d.phonetic} pos={d.pos}
          hasAtlasImage={Boolean(d.atlas)} isStarred={d.isStarred} canStar={d.canStar}
          memLoading={d.memImg.loading} isMobileSheet={isMobileSheet}
          sheetSnap={gesture.snap} onToggleSheetSnap={gesture.toggleSnap} sheetHandleProps={gesture.handleProps}
          canDock={canDock} isDocked={isDocked} onToggleDock={toggleLookupDocked}
          wordPositionLabel={wordPositionLabel} backWord={backWord} onGoBack={onGoBack} onPrevWord={onPrevWord} onNextWord={onNextWord}
          onToggleStar={d.handleToggleStar} onLoadMemoryImage={() => void d.loadMemoryImage()} onClose={onClose}
        />

        <div role="tablist" aria-label="بخش‌های دیکشنری واژه" className="grid shrink-0 grid-cols-3 gap-1 border-b border-border/50 bg-muted/35 px-2 py-0.5 sm:py-1">
          <button type="button" role="tab" aria-selected={activeTab === "meaning"} onClick={() => setActiveTab("meaning")} className={cn(tabBase, activeTab === "meaning" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            <BookOpen size={13} className="shrink-0" />
            <span>معنی</span>
          </button>
          <button type="button" role="tab" aria-selected={activeTab === "examples"} onClick={() => setActiveTab("examples")} className={cn(tabBase, activeTab === "examples" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            <BookOpenText size={13} className="shrink-0" />
            <span className="sm:hidden">مثال‌ها</span>
            <span className="hidden sm:inline">بافت و تمرین</span>
            {d.examplesTabCount > 0 && (
              <span className="text-[11px] font-black text-primary/90 tabular-nums">({d.examplesTabCount.toLocaleString("fa-IR")})</span>
            )}
          </button>
          <button type="button" role="tab" aria-selected={activeTab === "note"} onClick={() => setActiveTab("note")} data-has-note={hasSavedNote ? "true" : undefined} className={cn(tabBase, activeTab === "note" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            <NotebookPen size={13} className="shrink-0" />
            <span className="sm:hidden">یادداشت</span>
            <span className="hidden sm:inline">یادداشت و جمله</span>
            {hasSavedNote && <span aria-label="دارای یادداشت ذخیره‌شده" className="h-1.5 w-1.5 shrink-0 rounded-xs bg-emerald-500" />}
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2.5 pt-2 sm:p-3 sm:pt-2.5">
          {activeTab === "meaning" && (
            <LookupMeaningTab
              hit={hit} atlas={d.atlas} promotedCrossHit={d.promotedCrossHit} coreEntry={d.coreEntry} crossStatus={d.crossEntry?.status}
              verbForms={verbForms} quickSentence={d.quickSentence} quickFromReading={d.quickFromReading}
              quickPinned={d.quickSentence ? d.isSentencePinned(d.quickSentence) : false}
              onPinQuick={d.quickSentence ? () => void d.pinSentenceAndQueue(d.quickSentence!) : undefined}
              missMessage={d.missMessage} phonetic={d.phonetic} isLearned={d.isLearned} srsBox={d.srsBox} srsDueAt={d.srsDueAt}
              starredCount={d.starredCount} memImg={d.memImg} bookId={bookId}
              onToggleLearned={d.handleToggleLearned} onClearMemoryImage={d.clearMemoryImage} onSelectWord={onSelectWord}
              onJumpCrossBook={(cHit) => {
                onClose();
                requestCrossBookJump({ targetBookId: cHit.bookId, view: cHit.view, word: cHit.word, lessonLabel: cHit.lessonLabel ?? undefined, originBookId: bookId }, setBook);
              }}
              onSwitchToExamples={() => setActiveTab("examples")}
              onOpenUniversalDict={d.handleOpenUniversalDict} onPracticeStarred={d.handlePracticeStarred}
            />
          )}

          {activeTab === "examples" && (
            <div className="space-y-2.5">
              {bookId && orderedContext.length > 0 && <ContextualClozePanel key={`cloze-${hit.word}`} norm={hit.word} sentencesOverride={orderedContext} targetPos={d.pos} />}
              {bookId && <WordContextSection key={`ctx-${hit.word}`} norm={hit.word} allowWave2={allowContextWave2} activeContextText={sourceText} onClose={onClose} />}
              {bookId && <CrossBookSection key={hit.word} norm={hit.word} onClose={onClose} />}
            </div>
          )}

          {activeTab === "note" && bookId && <WordNoteSection key={hit.word} bookId={bookId} word={hit.word} pos={d.pos} />}
        </div>
      </div>
    </>,
    document.body,
  );
}

export default LookupPopover;
