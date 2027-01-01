"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { BookMarked, CheckCircle2, Info, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBook, useBookData } from "@/lib/book-context";
import { resolveBookConversations } from "@/lib/conversation-synthesizer";
import { useCrossBookJumpEffect } from "@/lib/cross-book-jump";
import { parseParagraphFragmentIndex, resolveTextJumpTarget, scrollAndPulseByAttr } from "@/lib/cross-book-jump-resolvers";
import type { ViewId } from "./shell/nav-config";
import { ReadingCard } from "./texts/reading-card";
import { ConversationCard } from "./texts/conversation-card";
import { LessonToolbar } from "./texts/lesson-toolbar";
import { ReadingSwitcherTabs } from "./texts/reading-switcher-tabs";
import type { TextsStudioTab } from "./texts/texts-state-model";
import { setBookTextsPosition, useTextsStudioPrefs, useTextsStudioState } from "./texts/texts-studio-store";
import { useLessonTabs, useScopedTextLesson } from "./texts/use-scoped-text-lesson";
import { useRealTextRead } from "./texts/use-real-text-read";
import { useReaderFullscreen } from "./texts/reader-fullscreen-store";
import { cn } from "@/lib/utils";

export { ReadingCard, ConversationCard };

export function resolveValidTextLesson(candidate: number, lessonTabs: readonly { lesson: number }[], lessonFilter?: number): number {
  const fallback = lessonFilter ?? lessonTabs[0]?.lesson ?? 1;
  if (lessonFilter !== undefined) return lessonFilter;
  return lessonTabs.some((t) => t.lesson === candidate) ? candidate : fallback;
}

export function ReadingsLibrary({
  lessonFilter, controlledLesson, onLessonChange, onSwitchToConversation, onNavigate, studioHeaderSlot, preferredReadingId,
}: {
  lessonFilter?: number; controlledLesson?: number; onLessonChange?: (lesson: number) => void;
  onSwitchToConversation?: () => void; onNavigate?: (view: ViewId) => void;
  studioHeaderSlot?: ReactNode; preferredReadingId?: string;
}) {
  const data = useBookData();
  const [prefs, updatePrefs] = useTextsStudioPrefs();
  const studioState = useTextsStudioState();
  const isFullscreen = useReaderFullscreen();
  const nav = useScopedTextLesson({ lessonFilter, controlledLesson, onLessonChange, resolveValid: resolveValidTextLesson });
  const exactList = data.readings.filter((r) => r.lesson === nav.activeLesson);
  const list = exactList.length > 0 ? exactList : data.readings.slice(0, 1);
  const [selectedByLesson, setSelectedByLesson] = useState<{ lesson: number; id: string } | null>(null);

  const activeReading = useMemo(() => {
    if (selectedByLesson && selectedByLesson.lesson === nav.activeLesson) {
      const match = list.find((r) => r.id === selectedByLesson.id);
      if (match) return match;
    }
    if (preferredReadingId) {
      const jumped = list.find((r) => r.id === preferredReadingId);
      if (jumped) return jumped;
    }
    return list[0];
  }, [list, nav.activeLesson, selectedByLesson, preferredReadingId]);

  const switcherItems = useMemo(
    () => list.map((r) => ({ id: r.id, title: r.title, titleFa: r.titleFa, completed: studioState.completedTextIds.includes(r.id) })),
    [list, studioState.completedTextIds],
  );

  const readerSettings = { translationMode: prefs.translationMode, onChangeTranslationMode: (translationMode: typeof prefs.translationMode) => updatePrefs({ translationMode }), highlightTargetWords: prefs.highlightTargetWords, onToggleHighlightTargets: (highlightTargetWords: boolean) => updatePrefs({ highlightTargetWords }), fontScale: prefs.fontScale, onToggleFontScale: () => updatePrefs({ fontScale: prefs.fontScale === "large" ? "normal" : "large" }) };
  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <div className={cn("space-y-4", isFullscreen && "max-lg:hidden")}>
        <LessonToolbar
          hideMobileSettings lessonTabs={nav.lessonTabs} activeLesson={nav.activeLesson} onSelectLesson={nav.setActiveLesson}
          studioHeaderSlot={studioHeaderSlot} translationMode={prefs.translationMode} onChangeTranslationMode={(translationMode) => updatePrefs({ translationMode })}
          readingLayout={prefs.readingLayout} onChangeReadingLayout={(readingLayout) => updatePrefs({ readingLayout })}
          highlightTargetWords={prefs.highlightTargetWords} onToggleHighlightTargets={(highlightTargetWords) => updatePrefs({ highlightTargetWords })}
          fontScale={prefs.fontScale} onToggleFontScale={() => updatePrefs({ fontScale: prefs.fontScale === "large" ? "normal" : "large" })}
        />
        <ReadingSwitcherTabs items={switcherItems} activeId={activeReading.id} onSelect={(id) => setSelectedByLesson({ lesson: nav.activeLesson, id })} />
      </div>
      <div key={activeReading.id} data-text-id={activeReading.id} className="rounded-2xl transition-shadow">
        <ReadingCard
          reading={activeReading} translationMode={prefs.translationMode} readerSettings={readerSettings}
          readingLayout={prefs.readingLayout} onChangeReadingLayout={(readingLayout) => updatePrefs({ readingLayout })}
          highlightTargets={prefs.highlightTargetWords} fontScale={prefs.fontScale}
          currentLessonLabel={nav.currentLessonLabel} onPrevLesson={nav.onPrevLesson}
          onNextLesson={nav.onNextLesson} onSwitchToConversation={onSwitchToConversation} onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}

export function ConversationsList({
  lessonFilter, controlledLesson, onLessonChange, onSwitchToReading, onNavigate, studioHeaderSlot,
}: {
  lessonFilter?: number; controlledLesson?: number; onLessonChange?: (lesson: number) => void;
  onSwitchToReading?: () => void; onNavigate?: (view: ViewId) => void; studioHeaderSlot?: ReactNode;
}) {
  const data = useBookData();
  const [prefs, updatePrefs] = useTextsStudioPrefs();
  const nav = useScopedTextLesson({ lessonFilter, controlledLesson, onLessonChange, resolveValid: resolveValidTextLesson });
  const resolved = useMemo(() => resolveBookConversations(data.conversations, data.readings), [data.conversations, data.readings]);
  const exactList = resolved.conversations.filter((c) => c.lesson === nav.activeLesson);
  const list = exactList.length > 0 ? exactList : resolved.conversations.slice(0, 1);

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <LessonToolbar
        lessonTabs={nav.lessonTabs} activeLesson={nav.activeLesson} onSelectLesson={nav.setActiveLesson}
        studioHeaderSlot={studioHeaderSlot}
        translationMode={prefs.translationMode} onChangeTranslationMode={(translationMode) => updatePrefs({ translationMode })}
        readingLayout={prefs.readingLayout} onChangeReadingLayout={(readingLayout) => updatePrefs({ readingLayout })}
        highlightTargetWords={prefs.highlightTargetWords} onToggleHighlightTargets={(highlightTargetWords) => updatePrefs({ highlightTargetWords })}
        fontScale={prefs.fontScale} onToggleFontScale={() => updatePrefs({ fontScale: prefs.fontScale === "large" ? "normal" : "large" })}
      />
      {resolved.isSynthesized && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3.5 py-2.5 text-xs text-muted-foreground">
          <Info size={15} className="shrink-0 text-primary" aria-hidden />
          <span className="max-w-[65ch]">این کتاب بر پایهٔ متن و داستان است؛ جملات کلیدی هر درس به شکل <strong>دیالوگ دو نفره</strong> تنظیم شده‌اند تا بتوانی مکالمه و روخوانی نوبتی تمرین کنی.</span>
        </div>
      )}
      {list.map((c) => (
        <div key={c.id} data-text-id={c.id} className="rounded-2xl transition-shadow">
          <ConversationCard
            conversation={c} translationMode={prefs.translationMode}
            highlightTargets={prefs.highlightTargetWords} fontScale={prefs.fontScale}
            rolePlaySpeaker={prefs.rolePlaySpeaker} onChangeRolePlaySpeaker={(rolePlaySpeaker) => updatePrefs({ rolePlaySpeaker })}
            currentLessonLabel={nav.currentLessonLabel} onPrevLesson={nav.onPrevLesson}
            onNextLesson={nav.onNextLesson} onSwitchToReading={onSwitchToReading} onNavigate={onNavigate}
          />
        </div>
      ))}
    </div>
  );
}

export function TextsView({ onNavigate }: { onNavigate?: (view: ViewId) => void }) {
  const { bookId } = useBook();
  const data = useBookData();
  const lessonTabs = useLessonTabs();
  const studioState = useTextsStudioState();
  const [jumpPulse, setJumpPulse] = useState<{ book: string | null; id: string; paragraphIndex?: number; nonce: number } | null>(null);
  const tab: TextsStudioTab = (bookId && studioState.lastTabByBook[bookId]) || "readings";
  const persistedLesson = bookId ? studioState.lastLessonByBook[bookId] : undefined;
  const sharedLesson = useMemo(() => resolveValidTextLesson(persistedLesson ?? (lessonTabs[0]?.lesson ?? 1), lessonTabs), [persistedLesson, lessonTabs]);
  const resolved = useMemo(() => resolveBookConversations(data.conversations, data.readings), [data.conversations, data.readings]);
  const hasNativeConversations = !resolved.isSynthesized && resolved.conversations.length > 0;
  const { isReadToday } = useRealTextRead(bookId, `${tab}:${sharedLesson}`);
  const handleTabChange = (nextTab: TextsStudioTab) => setBookTextsPosition(bookId, { tab: nextTab });
  const handleLessonChange = (nextLesson: number) => setBookTextsPosition(bookId, { lesson: nextLesson });

  useCrossBookJumpEffect(bookId, "texts", (intent) => {
    const target = resolveTextJumpTarget(data.readings, resolved.conversations, intent);
    const paragraphIndex = parseParagraphFragmentIndex(intent.refId);
    setBookTextsPosition(bookId, { tab: target.tab, lesson: target.lesson });
    if (target.targetId) setJumpPulse({ book: bookId, id: target.targetId, paragraphIndex, nonce: intent.nonce });
  });

  useEffect(() => {
    if (!jumpPulse || jumpPulse.book !== bookId) return;
    if (jumpPulse.paragraphIndex !== undefined) {
      const paraKey = `${jumpPulse.id}:p${jumpPulse.paragraphIndex}`;
      if (typeof document !== "undefined" && document.querySelector(`[data-paragraph-key="${paraKey}"]`)) {
        return scrollAndPulseByAttr("data-paragraph-key", paraKey);
      }
    }
    return scrollAndPulseByAttr("data-text-id", jumpPulse.id);
  }, [jumpPulse, bookId, tab, sharedLesson]);

  const studioHeaderSlot = (
    <>
      <div className="flex w-fit rounded-lg bg-muted/60 p-0.5" role="tablist" aria-label="بخش‌های استودیو متن">
        <Button type="button" role="tab" aria-selected={tab === "readings"} variant={tab === "readings" ? "secondary" : "ghost"} size="sm" className="min-h-10 gap-1.5 whitespace-nowrap rounded-md text-xs font-bold sm:h-8 sm:min-h-0" onClick={() => handleTabChange("readings")}>
          <BookMarked size={14} aria-hidden /> ریدینگ‌ها
        </Button>
        <Button type="button" role="tab" aria-selected={tab === "conversations"} variant={tab === "conversations" ? "secondary" : "ghost"} size="sm" className="min-h-10 gap-1.5 whitespace-nowrap rounded-md text-xs font-bold sm:h-8 sm:min-h-0" onClick={() => handleTabChange("conversations")}>
          <MessagesSquare size={14} aria-hidden /> {hasNativeConversations ? "مکالمه‌ها" : "دیالوگ‌های تمرینی"}
        </Button>
      </div>
      {isReadToday && (
        <span className="inline-flex items-center gap-1 whitespace-nowrap px-1.5 text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 size={13} aria-hidden /> مطالعهٔ امروز ثبت شد
        </span>
      )}
    </>
  );

  return tab === "readings" ? (
    <ReadingsLibrary
      controlledLesson={sharedLesson} onLessonChange={handleLessonChange}
      onSwitchToConversation={() => handleTabChange("conversations")} onNavigate={onNavigate}
      studioHeaderSlot={studioHeaderSlot} preferredReadingId={jumpPulse?.book === bookId ? jumpPulse.id : undefined}
    />
  ) : (
    <ConversationsList
      controlledLesson={sharedLesson} onLessonChange={handleLessonChange}
      onSwitchToReading={() => handleTabChange("readings")} onNavigate={onNavigate} studioHeaderSlot={studioHeaderSlot}
    />
  );
}
