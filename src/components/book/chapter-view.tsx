"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, CheckCircle2, ClipboardList, Compass, FileText, GraduationCap, MessagesSquare } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBook, useBookData } from "@/lib/book-context";
import { VocabCardGrid } from "./vocab-card-grid";
import { GrammarLibrary } from "./grammar-library";
import { QuizGame } from "./games/quiz";
import { ConversationsList } from "./texts-view";
import type { ViewId } from "./app-header";
import { ChapterHero } from "./chapter/chapter-hero";
import { ChapterIntro, ReadingsOfLesson } from "./chapter/chapter-section-cards";
import { ChapterStepFooter } from "./chapter/chapter-step-footer";
import { resolveChapterCapabilities } from "./chapter/chapter-capabilities";
import { computeChapterStepCompletion, findAdjacentChapters, findNextChapterStep, useChapterProgress } from "./chapter/chapter-progress";
import { markDailyTextRead } from "./home/daily-mission-logic";

const VALID_CHAPTER_TABS = new Set(["intro", "vocab", "conv", "reading", "grammar", "quiz"]);
const TAB_CLS = "min-h-10 shrink-0 snap-start gap-1.5 whitespace-nowrap px-3 text-xs font-semibold";
const DONE_ICON = <CheckCircle2 size={12} className="text-emerald-600 dark:text-emerald-400" aria-hidden />;

export function resolveChapterTab(
  tab: string,
  opts: { hasConversations: boolean; hasGrammar: boolean; hasReadings?: boolean },
): string {
  if (tab === "conv" && !opts.hasConversations) return "intro";
  if (tab === "reading" && opts.hasReadings === false) return "intro";
  if (tab === "grammar" && !opts.hasGrammar) return "intro";
  return VALID_CHAPTER_TABS.has(tab) ? tab : "intro";
}

export function ChapterView({
  chapterId, onNavigate, onOpenChapter,
}: {
  chapterId: number;
  onNavigate: (v: ViewId) => void;
  onOpenChapter?: (id: number) => void;
}) {
  const { bookId } = useBook();
  const data = useBookData();
  const capabilities = useMemo(() => resolveChapterCapabilities(bookId, data, chapterId), [bookId, data, chapterId]);
  const { chapter, orderedSteps, hasConversations, hasReadings, hasGrammar } = capabilities;
  const scopeKey = `${bookId ?? ""}:${chapter.id}`;
  const [scopedKey, setScopedKey] = useState(scopeKey);
  const [rawTab, setTab] = useState("intro");
  const { state, recordVisitedChapter, toggleChapterStepDone } = useChapterProgress(bookId);

  if (scopedKey !== scopeKey) {
    setScopedKey(scopeKey);
    setTab("intro");
  }

  useEffect(() => {
    recordVisitedChapter(chapter.id);
  }, [chapter.id, recordVisitedChapter]);

  const tabOpts = useMemo(() => ({ hasConversations, hasGrammar, hasReadings }), [hasConversations, hasGrammar, hasReadings]);
  const tab = resolveChapterTab(scopedKey === scopeKey ? rawTab : "intro", tabOpts);
  const stepCompletion = useMemo(
    () => computeChapterStepCompletion(chapter.id, state.completedSteps, orderedSteps.map((s) => s.id)),
    [chapter.id, state.completedSteps, orderedSteps],
  );
  const { prev: prevChapter, next: nextChapter } = useMemo(() => findAdjacentChapters(data.chapters, chapter.id), [data.chapters, chapter.id]);
  const doneSet = useMemo(() => new Set(state.completedSteps[chapter.id] ?? []), [state.completedSteps, chapter.id]);
  const currentStepIdx = orderedSteps.findIndex((s) => s.id === tab);
  const currentStep = currentStepIdx >= 0 ? (orderedSteps[currentStepIdx] ?? null) : null;
  const nextStep = findNextChapterStep(orderedSteps, tab);

  function handleTabChange(nextTab: string) {
    const validated = resolveChapterTab(nextTab, tabOpts);
    setTab(validated);
    if (validated === "reading" || validated === "conv") markDailyTextRead(bookId);
  }

  return (
    <div className="space-y-4">
      <ChapterHero
        chapter={chapter} prevChapter={prevChapter} nextChapter={nextChapter}
        stepCompletion={stepCompletion} onNavigate={onNavigate} onOpenChapter={onOpenChapter}
      />

      <Tabs dir="rtl" value={tab} onValueChange={handleTabChange}>
        <TabsList className="flex h-auto w-full flex-nowrap snap-x items-center justify-start gap-1 overflow-x-auto border bg-card p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <TabsTrigger value="intro" className={TAB_CLS}><Compass size={14} aria-hidden /> معرفی</TabsTrigger>
          <TabsTrigger value="vocab" className={TAB_CLS}><BookOpen size={14} aria-hidden /> واژگان {doneSet.has("vocab") && DONE_ICON}</TabsTrigger>
          {hasConversations && (
            <TabsTrigger value="conv" className={TAB_CLS}><MessagesSquare size={14} aria-hidden /> مکالمه {doneSet.has("conv") && DONE_ICON}</TabsTrigger>
          )}
          {hasReadings && (
            <TabsTrigger value="reading" className={TAB_CLS}><FileText size={14} aria-hidden /> ریدینگ {doneSet.has("reading") && DONE_ICON}</TabsTrigger>
          )}
          {hasGrammar && (
            <TabsTrigger value="grammar" className={TAB_CLS}><GraduationCap size={14} aria-hidden /> گرامر {doneSet.has("grammar") && DONE_ICON}</TabsTrigger>
          )}
          <TabsTrigger value="quiz" className={TAB_CLS}><ClipboardList size={14} aria-hidden /> تمرین {doneSet.has("quiz") && DONE_ICON}</TabsTrigger>
        </TabsList>

        <TabsContent value="intro" className="rise-in">
          <ChapterIntro capabilities={capabilities} completedStepIds={state.completedSteps[chapter.id]} onTabChange={handleTabChange} />
        </TabsContent>
        <TabsContent value="vocab" className="rise-in"><VocabCardGrid words={capabilities.words} /></TabsContent>
        <TabsContent value="conv" className="rise-in"><ConversationsList lessonFilter={chapter.id} /></TabsContent>
        {hasReadings && (
          <TabsContent value="reading" className="rise-in">
            <div className="space-y-4"><ReadingsOfLesson lesson={chapter.id} readings={capabilities.readings} onTabChange={handleTabChange} /></div>
          </TabsContent>
        )}
        <TabsContent value="grammar" className="rise-in"><GrammarLibrary lessonFilter={chapter.id} /></TabsContent>
        <TabsContent value="quiz" className="rise-in">
          {chapter.id === 0 ? (
            <p className="rounded-xl border bg-card p-6 text-center text-sm text-muted-foreground">برای فصل مرور، از آزمون جامع در بخش «آزمون» استفاده کنید.</p>
          ) : (
            <QuizGame lessonFilter={chapter.id} />
          )}
        </TabsContent>
      </Tabs>

      <ChapterStepFooter
        currentStep={currentStep} stepNumber={currentStepIdx >= 0 ? currentStepIdx + 1 : undefined}
        totalSteps={orderedSteps.length} isStepDone={currentStep ? doneSet.has(currentStep.id) : false}
        nextStep={nextStep} nextChapter={nextChapter}
        onToggleDone={(stepId) => toggleChapterStepDone(chapter.id, stepId)}
        onNextStep={handleTabChange} onOpenChapter={onOpenChapter}
      />
    </div>
  );
}
