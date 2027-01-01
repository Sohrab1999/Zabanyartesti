"use client";

import { useMemo, useRef, useState } from "react";
import { scheduleScrollToReadingStart } from "@/lib/scroll-to-reading-start";
import { buildCheatSheetBlocks, chunkGrammarLesson } from "@/lib/grammar-presentation/lesson-chunker";
import type { GrammarLesson } from "@/data/types";
import { GrammarBlockRenderer } from "../grammar-block-renderer";
import { GrammarMiniCheck } from "../grammar-mini-check";
import type { StudyViewMode } from "../grammar-state-model";
import { GrammarChunkStepNav, GrammarChunkStepper } from "./grammar-chunk-stepper";
import { GrammarLessonHeader } from "./grammar-lesson-header";
import { GrammarStudyModeBar } from "./grammar-study-mode-bar";
import {
  GrammarCheatSheetNotice,
  GrammarGuidedPracticeBanner,
  GrammarTopicFooter,
  type GrammarTopicNeighbor,
} from "./grammar-topic-footer";

export type { GrammarTopicNeighbor };

export interface GrammarStudyCanvasProps {
  lesson: GrammarLesson;
  topicNumberInLesson?: number;
  totalTopicsInLesson?: number;
  isCompleted: boolean;
  practicePassed: boolean;
  hasStructuredPractice: boolean;
  studyViewMode: StudyViewMode;
  hideTranslations: boolean;
  onChangeStudyViewMode: (mode: StudyViewMode) => void;
  onToggleHideTranslations: () => void;
  onToggleCompleted?: () => void;
  prevLesson?: GrammarTopicNeighbor | null;
  nextLesson?: GrammarTopicNeighbor | null;
  onSelectLesson?: (id: string) => void;
  /** وقتی والد شناسهٔ #grammar-<id> را نگه می‌دارد (آکاردئون فاز ۳)، از تکرار شناسه جلوگیری می‌شود */
  omitAnchorId?: boolean;
}

/**
 * بوم مطالعهٔ متمرکز درسنامه (`Study Canvas`):
 * ترکیب هدر ویرایشی، سوییچ ۳ حالت (`گام‌به‌گام` / `نمای کامل` / `مرور سریع`)،
 * بلوک‌های شناختی، لنگر ثابت تمرین `#grammar-practice-<id>` و پیمایش مبحث قبلی/بعدی.
 */
export function GrammarStudyCanvas({
  lesson,
  topicNumberInLesson,
  totalTopicsInLesson,
  isCompleted,
  practicePassed,
  hasStructuredPractice,
  studyViewMode,
  hideTranslations,
  onChangeStudyViewMode,
  onToggleHideTranslations,
  onToggleCompleted,
  prevLesson,
  nextLesson,
  onSelectLesson,
  omitAnchorId = false,
}: GrammarStudyCanvasProps) {
  const guidedRef = useRef<HTMLDivElement>(null);
  const chunked = useMemo(() => chunkGrammarLesson(lesson), [lesson]);
  const cheatSheetBlocks = useMemo(() => buildCheatSheetBlocks(lesson), [lesson]);
  const [stepState, setStepState] = useState<{ lessonId: string; step: number; visited: number[] }>({
    lessonId: lesson.id,
    step: 0,
    visited: [0],
  });

  const sections = chunked.sections;
  const activeStep = stepState.lessonId === lesson.id ? Math.min(stepState.step, sections.length) : 0;
  const visitedSteps = useMemo(
    () => new Set(stepState.lessonId === lesson.id ? stepState.visited : [0]),
    [stepState, lesson.id],
  );

  function goToStep(nextStep: number) {
    const clamped = Math.max(0, Math.min(sections.length, nextStep));
    setStepState((prev) => {
      const base = prev.lessonId === lesson.id ? prev.visited : [0];
      return { lessonId: lesson.id, step: clamped, visited: base.includes(clamped) ? base : [...base, clamped] };
    });
    if (clamped < sections.length) {
      scheduleScrollToReadingStart(() => guidedRef.current);
    }
  }

  function scrollToPractice() {
    scheduleScrollToReadingStart(() => document.getElementById(`grammar-practice-${lesson.id}`));
  }

  function handleSelectStep(idx: number) {
    goToStep(idx);
    if (idx === sections.length) scrollToPractice();
  }

  const isGuidedChunked = studyViewMode === "guided" && chunked.shouldChunk;
  const activeSection = isGuidedChunked ? sections[activeStep] ?? null : null;

  return (
    <article
      id={omitAnchorId ? undefined : `grammar-${lesson.id}`}
      data-study-canvas={lesson.id}
      data-study-mode={studyViewMode}
      className="mx-auto w-full max-w-[760px] space-y-5 scroll-mt-24"
    >
      <GrammarLessonHeader
        lesson={lesson}
        estimatedMinutes={chunked.estimatedMinutes}
        topicNumberInLesson={topicNumberInLesson}
        totalTopicsInLesson={totalTopicsInLesson}
        isCompleted={isCompleted}
        practicePassed={practicePassed}
        hasStructuredPractice={hasStructuredPractice}
        onJumpToPractice={scrollToPractice}
      />

      <GrammarStudyModeBar
        mode={studyViewMode}
        onChangeMode={onChangeStudyViewMode}
        canGuide={chunked.shouldChunk}
        sectionCount={sections.length}
        hideTranslations={hideTranslations}
        onToggleHideTranslations={onToggleHideTranslations}
      />

      {studyViewMode === "cheatsheet" && (
        <div data-study-view="cheatsheet" className="space-y-5">
          <GrammarCheatSheetNotice totalBlocks={lesson.blocks.length} onSwitchToFull={() => onChangeStudyViewMode("full")} />
          <div className="space-y-5">
            {cheatSheetBlocks.map(({ block, blockIndex }) => (
              <GrammarBlockRenderer key={`${lesson.id}-cs-${blockIndex}`} block={block} hideTranslations={hideTranslations} />
            ))}
          </div>
        </div>
      )}

      {isGuidedChunked && (
        <div ref={guidedRef} data-study-view="guided" className="scroll-mt-24 space-y-5">
          <GrammarChunkStepper
            sections={sections}
            activeStep={activeStep}
            visitedSteps={visitedSteps}
            practicePassed={practicePassed}
            onSelectStep={handleSelectStep}
          />
          {activeSection ? (
            <>
              <div className="space-y-5">
                {activeSection.blocks.map(({ block, blockIndex }) => (
                  <GrammarBlockRenderer key={`${lesson.id}-g-${blockIndex}`} block={block} hideTranslations={hideTranslations} />
                ))}
              </div>
              <GrammarChunkStepNav
                activeStep={activeStep}
                sectionCount={sections.length}
                nextSectionTitle={sections[activeStep + 1]?.title}
                onPrev={() => goToStep(activeStep - 1)}
                onNext={() => goToStep(activeStep + 1)}
                onEnterPractice={() => handleSelectStep(sections.length)}
              />
            </>
          ) : (
            <GrammarGuidedPracticeBanner onBackToFirst={() => goToStep(0)} />
          )}
        </div>
      )}

      {studyViewMode !== "cheatsheet" && !isGuidedChunked && (
        <div data-study-view="full" className="space-y-5">
          {lesson.blocks.map((block, idx) => (
            <GrammarBlockRenderer key={`${lesson.id}-f-${idx}`} block={block} hideTranslations={hideTranslations} />
          ))}
        </div>
      )}

      {onToggleCompleted && (
        <div id={`grammar-practice-${lesson.id}`} className="scroll-mt-24">
          <GrammarMiniCheck key={lesson.id} lesson={lesson} isCompleted={isCompleted} onToggleCompleted={onToggleCompleted} />
        </div>
      )}

      <GrammarTopicFooter prevLesson={prevLesson} nextLesson={nextLesson} onSelectLesson={onSelectLesson} />
    </article>
  );
}
