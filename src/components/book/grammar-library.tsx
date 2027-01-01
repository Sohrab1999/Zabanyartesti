"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useBook, useBookData } from "@/lib/book-context";
import { useCrossBookJumpEffect } from "@/lib/cross-book-jump";
import { resolveGrammarJumpTarget, scrollAndPulseByAttr } from "@/lib/cross-book-jump-resolvers";
import { hasGrammarPracticeTopic } from "@/lib/grammar-practice/registry";
import { filterGrammarLessons } from "@/lib/grammar-verbs-synthesizer";
import { scheduleScrollToReadingStart } from "@/lib/scroll-to-reading-start";
import { filterGrammarByQuery } from "./grammar/grammar-prefs";
import { getCompletedLessonsForBook } from "./grammar/grammar-state-model";
import {
  setGrammarStudyViewMode,
  setLastGrammarLessonForBook,
  toggleGrammarLessonForBook,
  updateGrammarStudioPrefs,
  useGrammarStudioState,
} from "./grammar/grammar-studio-store";
import { GrammarChapterTabs } from "./grammar/nav/grammar-chapter-tabs";
import {
  buildLessonOrderMap,
  collectPracticePassedIds,
  computeGrammarMasteryStats,
  groupGrammarLessons,
} from "./grammar/nav/grammar-lesson-groups";
import { GrammarMobileTopicBar } from "./grammar/nav/grammar-mobile-topic-bar";
import { GrammarMobileTopicSheet } from "./grammar/nav/grammar-mobile-topic-sheet";
import { GrammarSidebarNav } from "./grammar/nav/grammar-sidebar-nav";
import { GrammarStudyCanvas } from "./grammar/study/grammar-study-canvas";

export function GrammarLibrary({
  lessonFilter,
  studioHeaderSlot,
}: {
  lessonFilter?: number;
  studioHeaderSlot?: ReactNode;
}) {
  const [value, setValue] = useState<string>("");
  const [query, setQuery] = useState<string>("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const { bookId } = useBook();
  const data = useBookData();
  const studioState = useGrammarStudioState();
  const scopeKey = `${bookId ?? ""}:${lessonFilter ?? "all"}`;
  const [scopedKey, setScopedKey] = useState(scopeKey);

  if (scopedKey !== scopeKey) {
    setScopedKey(scopeKey);
    setValue("");
    setQuery("");
  }

  const allLessons = useMemo(
    () => filterGrammarLessons(data.grammar.lessons, lessonFilter, bookId, data.chapters),
    [data.grammar.lessons, lessonFilter, bookId, data.chapters],
  );
  const activeQuery = scopedKey === scopeKey ? query : "";
  const lessons = useMemo(() => filterGrammarByQuery(allLessons, activeQuery), [allLessons, activeQuery]);

  const savedBookLessonId = lessonFilter === undefined && bookId ? studioState.lastLessonByBook[bookId] : undefined;
  const restoredLessonId =
    savedBookLessonId && lessons.some((g) => g.id === savedBookLessonId) ? savedBookLessonId : (lessons[0]?.id ?? "");
  const activeValue = scopedKey === scopeKey && lessons.some((g) => g.id === value) ? value : restoredLessonId;

  const activeIndex = useMemo(() => lessons.findIndex((g) => g.id === activeValue), [lessons, activeValue]);
  const activeLesson = activeIndex >= 0 ? lessons[activeIndex] : (lessons[0] ?? null);
  const prevLesson = activeIndex > 0 ? lessons[activeIndex - 1] : null;
  const nextLesson = activeIndex >= 0 && activeIndex < lessons.length - 1 ? lessons[activeIndex + 1] : null;

  const completedSet = useMemo(() => new Set(getCompletedLessonsForBook(studioState, bookId)), [studioState, bookId]);
  const practicePassedSet = useMemo(() => collectPracticePassedIds(studioState, bookId, allLessons), [studioState, bookId, allLessons]);
  const stats = useMemo(() => computeGrammarMasteryStats(allLessons, completedSet, practicePassedSet), [allLessons, completedSet, practicePassedSet]);
  const groups = useMemo(() => groupGrammarLessons(lessons), [lessons]);
  const orderMap = useMemo(() => buildLessonOrderMap(allLessons), [allLessons]);
  const [jumpPulse, setJumpPulse] = useState<{ id: string; nonce: number } | null>(null);

  function handleSelectLesson(nextId: string) {
    if (!nextId) return;
    setValue(nextId);
    if (lessonFilter === undefined) setLastGrammarLessonForBook(bookId, nextId);
  }

  useCrossBookJumpEffect(bookId, "grammar", (intent) => {
    const target = resolveGrammarJumpTarget(allLessons, intent);
    if (!target.lessonId) return;
    setQuery("");
    handleSelectLesson(target.lessonId);
    setJumpPulse({ id: target.lessonId, nonce: intent.nonce });
  });

  useEffect(() => {
    if (!jumpPulse) return;
    return scrollAndPulseByAttr("id", `grammar-${jumpPulse.id}`);
  }, [jumpPulse]);

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith("#grammar-")) return;
    const hashId = decodeURIComponent(hash.slice("#grammar-".length));
    if (!allLessons.some((g) => g.id === hashId)) return;
    const raf = requestAnimationFrame(() => setValue(hashId));
    return () => cancelAnimationFrame(raf);
  }, [allLessons]);

  function selectAndScroll(id: string) {
    handleSelectLesson(id);
    scheduleScrollToReadingStart(() => document.getElementById(`grammar-${id}`));
  }

  const isStudioMode = lessonFilter === undefined && allLessons.length > 1;
  const orderInfo = activeLesson ? orderMap.get(activeLesson.id) : undefined;
  const studyArea = activeLesson ? (
    <div className="rounded-2xl border border-border/70 bg-card px-4 py-5 sm:px-7 sm:py-6">
      <GrammarStudyCanvas
        lesson={activeLesson}
        topicNumberInLesson={orderInfo?.index}
        totalTopicsInLesson={orderInfo?.total}
        isCompleted={completedSet.has(activeLesson.id)}
        practicePassed={practicePassedSet.has(activeLesson.id)}
        hasStructuredPractice={Boolean(bookId && hasGrammarPracticeTopic(bookId, activeLesson.id))}
        studyViewMode={studioState.studyViewMode}
        hideTranslations={studioState.hideExampleTranslations}
        onChangeStudyViewMode={setGrammarStudyViewMode}
        onToggleHideTranslations={() => updateGrammarStudioPrefs({ hideExampleTranslations: !studioState.hideExampleTranslations })}
        onToggleCompleted={() => toggleGrammarLessonForBook(bookId, activeLesson.id)}
        prevLesson={prevLesson}
        nextLesson={nextLesson}
        onSelectLesson={selectAndScroll}
      />
    </div>
  ) : (
    <div className="rounded-2xl border border-border/70 bg-card/70 p-8 text-center">
      <p className="text-sm font-bold text-foreground">هیچ درسنامه یا مثالی برای «{activeQuery}» پیدا نشد.</p>
      <Button type="button" variant="outline" size="sm" onClick={() => setQuery("")} className="mt-3 min-h-10 rounded-lg text-xs font-bold sm:h-9 sm:min-h-0">
        نمایش همهٔ درسنامه‌ها
      </Button>
    </div>
  );

  if (!isStudioMode) {
    return (
      <div className="space-y-3" data-grammar-chapter-mode="true">
        {studioHeaderSlot}
        <GrammarChapterTabs lessons={lessons} activeLessonId={activeLesson?.id ?? ""} completedSet={completedSet} practicePassedSet={practicePassedSet} onSelectLesson={selectAndScroll} />
        {studyArea}
      </div>
    );
  }

  const navProps = {
    groups, stats, query: activeQuery, onQueryChange: setQuery,
    activeLessonId: activeLesson?.id ?? "", completedSet, practicePassedSet, onSelectLesson: selectAndScroll,
  };

  return (
    <div className="space-y-3" data-grammar-studio-layout="master-detail">
      {studioHeaderSlot}
      <GrammarMobileTopicBar activeLesson={activeLesson} stats={stats} hasActiveQuery={activeQuery.trim().length > 0} onOpenSheet={() => setSheetOpen(true)} />
      <div className="xl:grid xl:grid-cols-[268px_minmax(0,1fr)] xl:items-start xl:gap-6">
        <GrammarSidebarNav {...navProps} />
        <div className="min-w-0">{studyArea}</div>
      </div>
      <GrammarMobileTopicSheet open={sheetOpen} onOpenChange={setSheetOpen} {...navProps} />
    </div>
  );
}
