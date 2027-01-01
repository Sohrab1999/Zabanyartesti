"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { useBook, useBookData } from "@/lib/book-context";
import type { Reading } from "@/data/types";
import type { ViewId } from "../shell/nav-config";
import { markDailyTextRead } from "../home/daily-mission-logic";
import { computeReadingStats, type ReadingLayoutMode, type TextsFontScale, type TranslationMode } from "./texts-prefs";
import { markTextCompleted, useTextsStudioState } from "./texts-studio-store";
import { extractPassageTargetVocab } from "./passage-vocab";
import { PassageGlossaryPanel } from "./passage-glossary-panel";
import { LessonFooterNav } from "./lesson-footer-nav";
import { ReadingExerciseBlock } from "./reading-exercise-block";
import { useSentenceAudio } from "./use-sentence-audio";
import { useReadingScrollProgress } from "./use-reading-scroll-progress";
import { ReadingProgressRail } from "./reading-progress-rail";
import { StickyAudioMiniPlayer } from "./sticky-audio-mini-player";
import { ReadingCompletionCard } from "./reading-completion-card";
import { PreReadingWarmup } from "./pre-reading-warmup";
import { pickWarmupWords } from "./warmup-store";
import { ReadingClozeMode } from "./reading-cloze-mode";
import {
  getStoryMedia, readSavedBookmarks, readSavedReaderTheme, READER_THEME_TOKENS,
  saveBookmarks, saveReaderTheme, subscribeReaderStore,
  type ReaderTheme, type ReaderViewMode, type StorySceneArt,
} from "./story-media";
import { StoryHeroBanner } from "./story-hero-banner";
import { StoryMagazineScene } from "./story-magazine-scene";
import { StoryFocusMode } from "./story-focus-mode";
import { StorySceneLightbox } from "./story-scene-lightbox";
import { MobileReaderToolsSheet, type MobileReaderSettings } from "./mobile-reader-tools-sheet";
export { useLessonTabs } from "./use-scoped-text-lesson";

export function ReadingCard({
  reading, showFa = true, translationMode, readingLayout = "stacked", onChangeReadingLayout,
  highlightTargets = true, fontScale = "normal", currentLessonLabel, onPrevLesson,
  onNextLesson, onSwitchToConversation, onNavigate, readerSettings,
}: {
  reading: Reading; showFa?: boolean; translationMode?: TranslationMode;
  readingLayout?: ReadingLayoutMode; onChangeReadingLayout?: (layout: ReadingLayoutMode) => void;
  highlightTargets?: boolean; fontScale?: TextsFontScale; currentLessonLabel?: string;
  onPrevLesson?: () => void; onNextLesson?: () => void; onSwitchToConversation?: () => void; onNavigate?: (view: ViewId) => void;
  readerSettings?: MobileReaderSettings;
}) {
  const { bookId, meta } = useBook();
  const data = useBookData();
  const studioState = useTextsStudioState();
  const effectiveMode: TranslationMode = translationMode ?? (showFa ? "visible" : "hidden");
  const media = useMemo(() => getStoryMedia(reading.id), [reading.id]);
  const theme = useSyncExternalStore(subscribeReaderStore, readSavedReaderTheme, () => "paper" as ReaderTheme);
  const bookmarks = useSyncExternalStore(subscribeReaderStore, () => readSavedBookmarks(reading.id), () => ({} as Record<number, boolean>));
  const [viewModeState, setViewModeState] = useState<{ id: string; mode: ReaderViewMode }>({ id: reading.id, mode: "magazine" });
  const viewMode: ReaderViewMode = viewModeState.id === reading.id ? viewModeState.mode : "magazine";
  const [localLayout, setLocalLayout] = useState<{ id: string; layout: ReadingLayoutMode } | null>(null);
  const activeLayout: ReadingLayoutMode = onChangeReadingLayout ? readingLayout : (localLayout?.id === reading.id ? localLayout.layout : readingLayout);
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [clozeState, setClozeState] = useState<{ id: string; open: boolean }>({ id: reading.id, open: false });
  const clozeOpen = clozeState.id === reading.id && clozeState.open;
  const [studyTarget, setStudyTarget] = useState<{ id: string; pIdx: number; sIdx: number } | null>(null);
  const [lightbox, setLightbox] = useState<StorySceneArt | null>(null);
  const proseContainerRef = useRef<HTMLDivElement | null>(null);
  const paragraphRefs = useRef<(HTMLDivElement | null)[]>([]);
  const quizRef = useRef<HTMLDivElement | null>(null);
  const tokens = READER_THEME_TOKENS[theme];
  const scrollPct = useReadingScrollProgress(proseContainerRef, viewMode === "magazine", reading.id);
  const isCompleted = studioState.completedTextIds.includes(reading.id);

  const markReadingStudied = useCallback(() => {
    markDailyTextRead(bookId);
    markTextCompleted(reading.id);
  }, [bookId, reading.id]);

  const paragraphTexts = useMemo(() => reading.paragraphs.map((p) => p.en), [reading.paragraphs]);
  const audio = useSentenceAudio(reading.paragraphs, `read:${reading.id}`, { onStartPlayback: markReadingStudied });

  useEffect(() => {
    if (audio.activeSentence) {
      const { paragraphIndex, sentenceIndex } = audio.activeSentence;
      const sentEl = document.querySelector(`[data-sentence-key="${reading.id}:p${paragraphIndex}:s${sentenceIndex}"]`);
      const behavior: ScrollBehavior = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      (sentEl ?? paragraphRefs.current[paragraphIndex])?.scrollIntoView({ behavior, block: "center" });
    }
  }, [audio.activeSentence, reading.id]);

  const stats = useMemo(() => computeReadingStats(reading.paragraphs), [reading.paragraphs]);
  const passageVocab = useMemo(() => extractPassageTargetVocab(paragraphTexts, reading.lesson, data.vocab.all), [paragraphTexts, reading.lesson, data.vocab.all]);
  const warmupWords = useMemo(() => pickWarmupWords(passageVocab, 6), [passageVocab]);

  const handleLayoutChange = (next: ReadingLayoutMode) =>
    onChangeReadingLayout ? onChangeReadingLayout(next) : setLocalLayout({ id: reading.id, layout: next });
  const handleToggleBookmark = (idx: number) => saveBookmarks(reading.id, { ...bookmarks, [idx]: !bookmarks[idx] });
  const toggleParagraphReveal = (idx: number) => {
    if (effectiveMode !== "blur" && effectiveMode !== "drawer") return;
    markReadingStudied();
    setRevealedMap((prev) => ({ ...prev, [`${reading.id}:${idx}`]: !prev[`${reading.id}:${idx}`] }));
  };

  const glossaryLabel = passageVocab.totalMatchedCount > 0 ? (passageVocab.lessonVocabMatches.length > 0 ? `${faNum(passageVocab.lessonVocabMatches.length)} واژهٔ هدف` : `${faNum(passageVocab.totalMatchedCount)} واژهٔ متن`) : undefined;

  return (
    <section className={cn("mx-auto w-full max-w-4xl rounded-2xl border transition-colors lg:max-w-5xl", theme === "night" && "dark", tokens.surface)} data-reader-theme={theme}>
      <div className={cn("space-y-6 p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:p-6 lg:p-9 lg:pb-9", audio.isActive && "pb-[calc(14.5rem+env(safe-area-inset-bottom))] lg:pb-24")}>
        {viewMode === "magazine" && <ReadingProgressRail percent={scrollPct} labelFa={`پیشرفت مطالعه — ${reading.titleFa}`} tokens={tokens} />}

        <StoryHeroBanner
          reading={reading} media={media} stats={stats} theme={theme} tokens={tokens}
          viewMode={viewMode} readingLayout={activeLayout} glossaryOpen={glossaryOpen} glossaryLabel={glossaryLabel}
          clozeMode={clozeOpen} onToggleCloze={() => setClozeState({ id: reading.id, open: !clozeOpen })}
          audio={audio} onThemeChange={saveReaderTheme} onViewModeChange={(mode) => setViewModeState({ id: reading.id, mode })}
          onReadingLayoutChange={handleLayoutChange} onToggleGlossary={() => setGlossaryOpen((v) => !v)}
          onOpenHeroImage={media ? () => setLightbox({ src: media.heroImage, alt: media.heroAlt, captionFa: `${reading.titleFa} — ${media.artistNoteFa}` }) : undefined}
        />

        {glossaryOpen && <PassageGlossaryPanel result={passageVocab} onClose={() => setGlossaryOpen(false)} onNavigate={onNavigate} />}
        {!clozeOpen && warmupWords.length > 0 && <PreReadingWarmup readingId={reading.id} words={warmupWords} tokens={tokens} />}

        {clozeOpen ? (
          <ReadingClozeMode
            key={reading.id} paragraphs={reading.paragraphs} passageVocab={passageVocab}
            tokens={tokens} fontScale={fontScale} onExit={() => setClozeState({ id: reading.id, open: false })}
          />
        ) : viewMode === "focus" ? (
          <StoryFocusMode
            key={reading.id} reading={reading} media={media} tokens={tokens}
            fontScale={fontScale} highlightTargets={highlightTargets} bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark} onComplete={markReadingStudied}
            onJumpToQuiz={() => quizRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            onOpenImage={(art) => setLightbox(art)}
          />
        ) : (
          <div ref={proseContainerRef} className="space-y-1">
            {reading.paragraphs.map((p, i) => (
              <StoryMagazineScene
                key={i} index={i} total={reading.paragraphs.length}
                bookId={bookId ?? ""} bookTitle={meta?.title ?? ""} bookGrade={meta?.gradeLabel}
                readingId={reading.id} readingTitleFa={reading.titleFa} paragraph={p}
                sentences={audio.byParagraph[i] ?? [p.en]}
                activeSentenceIndex={audio.activeParagraphIndex === i ? audio.activeSentenceIndex : null}
                studySentenceIndex={studyTarget?.id === reading.id && studyTarget.pIdx === i ? studyTarget.sIdx : null}
                sceneArt={media?.scenes[i]} tokens={tokens} effectiveMode={effectiveMode} readingLayout={activeLayout}
                isRevealed={effectiveMode === "visible" || Boolean(revealedMap[`${reading.id}:${i}`])}
                isBookmarked={Boolean(bookmarks[i])} isSpeaking={audio.activeParagraphIndex === i}
                isPaused={audio.isPaused} highlightTargets={highlightTargets} fontScale={fontScale}
                onToggleReveal={() => toggleParagraphReveal(i)} onToggleBookmark={() => handleToggleBookmark(i)}
                onPlayFrom={() => audio.playParagraph(i)} onPlaySentence={(sIdx) => audio.playSentence(i, sIdx)}
                onStudySentence={(sIdx) => setStudyTarget(sIdx === null ? null : { id: reading.id, pIdx: i, sIdx })}
                onOpenImage={media?.scenes[i] ? () => setLightbox(media.scenes[i]) : undefined}
                registerRef={(el) => { paragraphRefs.current[i] = el; }}
              />
            ))}

            {media && (
              <blockquote className={cn("mx-auto my-6 max-w-2xl space-y-2.5 border-y py-6 text-center", tokens.quoteSurface)}>
                <p dir="ltr" className="font-serif text-center text-[19px] italic leading-9 sm:text-[22px]">“{media.pullQuoteEn}”</p>
                <p className={cn("text-[13px] leading-7", tokens.mutedText)}>{media.pullQuoteFa}</p>
              </blockquote>
            )}

            <p className={cn("flex items-center justify-center gap-1.5 pt-2 text-[11.5px] lg:text-xs", tokens.mutedText)}>
              <Info size={13} className={cn("shrink-0", tokens.accentText)} aria-hidden />
              <span>
                روی هر واژه برای معنی بزن؛ برای شنیدن جمله{" "}
                <span className="sm:hidden">از دکمهٔ پخش کنار بند استفاده کن.</span>
                <span className="hidden sm:inline">دابل‌کلیک کن یا آیکون پخش کنارش را بزن.</span>
              </span>
            </p>
          </div>
        )}

        {viewMode !== "focus" && (
          <ReadingCompletionCard titleFa={reading.titleFa} isCompleted={isCompleted} targetVocabCount={passageVocab.totalMatchedCount} estimatedMinutes={stats.estimatedMinutes} tokens={tokens} onComplete={markReadingStudied} onNavigate={onNavigate} />
        )}
        {reading.exercise && reading.exercise.items.length > 0 && (
          <div ref={quizRef} className="scroll-mt-24"><ReadingExerciseBlock key={reading.id} readingId={reading.id} exercise={reading.exercise} highlightTargets={highlightTargets} /></div>
        )}
        <LessonFooterNav currentLessonLabel={currentLessonLabel} onPrevLesson={onPrevLesson} onNextLesson={onNextLesson} crossTabLabel="تمرین مکالمهٔ همین درس" crossTabKind="conversation" onSwitchCrossTab={onSwitchToConversation} onNavigate={onNavigate} showNextSteps={viewMode === "focus"} />
      </div>

      <StickyAudioMiniPlayer
        audio={audio} theme={theme} tokens={tokens}
        onStudyActiveSentence={audio.activeSentence ? () => {
          const { paragraphIndex, sentenceIndex } = audio.activeSentence!;
          setStudyTarget({ id: reading.id, pIdx: paragraphIndex, sIdx: sentenceIndex });
          const behavior: ScrollBehavior = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
          paragraphRefs.current[paragraphIndex]?.scrollIntoView({ behavior, block: "center" });
        } : undefined}
      />
      <MobileReaderToolsSheet theme={theme} tokens={tokens} viewMode={viewMode} readingLayout={activeLayout} glossaryOpen={glossaryOpen} glossaryLabel={glossaryLabel} clozeMode={clozeOpen} audio={audio} settings={readerSettings} onThemeChange={saveReaderTheme} onViewModeChange={(mode) => setViewModeState({ id: reading.id, mode })} onReadingLayoutChange={handleLayoutChange} onToggleCloze={() => setClozeState({ id: reading.id, open: !clozeOpen })} onToggleGlossary={() => setGlossaryOpen((v) => !v)} />
      {lightbox && <StorySceneLightbox src={lightbox.src} alt={lightbox.alt} captionFa={lightbox.captionFa} onClose={() => setLightbox(null)} />}
    </section>
  );
}
