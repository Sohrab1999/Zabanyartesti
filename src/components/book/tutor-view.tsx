"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useBook, useBookData } from "@/lib/book-context";
import { useMistakes } from "@/lib/mistakes-store";
import { hasTutorSeed } from "@/lib/tutor-seed";
import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";
import { FreeChat, TUTOR_STARTER_EVENT } from "./ai/free-chat";
import { TeacherPanel } from "./ai/teacher-panel";
import { StoryPanel } from "./ai/story-panel";
import { PersonaPanel } from "./ai/persona-panel";
import { ErrorAnalysisPanel } from "./ai/error-analysis-panel";
import { TutorWorkbenchAside } from "./ai/tutor-workbench-aside";
import { buildContextualStarters, resolveNextTabIndex } from "./ai/tutor-helpers";
import {
  resolveInitialTutorTab,
  writeActiveTutorTab,
  type TutorTab,
} from "./ai/tutor-storage";
import { TUTOR_TAB_DEFS } from "./ai/tutor-tab-config";
import { resolveGrammarTopics } from "./ai/use-teacher-panel";
import type { ViewId } from "./shell/nav-config";

export function TutorView({ onNavigate }: { onNavigate?: (v: ViewId) => void } = {}) {
  const { bookId } = useBook();
  const data = useBookData();
  const { count: mistakeCount } = useMistakes();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [scopedBook, setScopedBook] = useState<string | null>(bookId);
  const [tabRaw, setTabRaw] = useState<TutorTab>(() =>
    resolveInitialTutorTab(bookId, hasTutorSeed()),
  );

  if (scopedBook !== bookId) {
    setScopedBook(bookId);
    setTabRaw(resolveInitialTutorTab(bookId, hasTutorSeed()));
  }

  const tab: TutorTab = scopedBook === bookId ? tabRaw : "chat";
  const active = TUTOR_TAB_DEFS.find((t) => t.id === tab) ?? TUTOR_TAB_DEFS[0];

  const starters = useMemo(
    () =>
      buildContextualStarters(
        data.info.subtitle,
        data.vocab.all.slice(0, 4),
        resolveGrammarTopics(bookId, data.grammar.lessons),
      ),
    [bookId, data.info.subtitle, data.vocab.all, data.grammar.lessons],
  );

  function selectTab(next: TutorTab) {
    setTabRaw(next);
    writeActiveTutorTab(bookId, next);
  }

  function handleTabKeyDown(index: number, e: KeyboardEvent<HTMLButtonElement>) {
    const nextIdx = resolveNextTabIndex(index, e.key, TUTOR_TAB_DEFS.length);
    if (nextIdx === null) return;
    e.preventDefault();
    const target = TUTOR_TAB_DEFS[nextIdx];
    if (!target) return;
    selectTab(target.id);
    tabRefs.current[nextIdx]?.focus();
  }

  function handlePickStarter(prompt: string) {
    if (tab !== "chat") selectTab("chat");
    window.dispatchEvent(new CustomEvent(TUTOR_STARTER_EVENT, { detail: prompt }));
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-4">
      <header className="space-y-3 rounded-2xl border border-border/80 bg-card/70 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-base font-black tracking-tight text-foreground sm:text-lg">
            استودیو معلم هوشمند
          </h1>
          <p className="text-xs text-muted-foreground">
            {data.info.subtitle} · {faNum(data.vocab.all.length)} واژه
          </p>
        </div>

        <div
          className="flex gap-1 overflow-x-auto rounded-xl border border-border/70 bg-muted/45 p-1"
          role="tablist"
          aria-label="بخش‌های استودیو معلم هوشمند"
        >
          {TUTOR_TAB_DEFS.map((t, index) => {
            const isSelected = tab === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                ref={(el) => { tabRefs.current[index] = el; }}
                id={`tutor-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`tutor-panel-${t.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => selectTab(t.id)}
                onKeyDown={(e) => handleTabKeyDown(index, e)}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                  isSelected
                    ? "bg-card text-primary shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon size={15} aria-hidden />
                <span>{t.label}</span>
                {t.id === "errors" && mistakeCount > 0 && (
                  <span className="tabular-nums opacity-80">({faNum(mistakeCount)})</span>
                )}
              </button>
            );
          })}
        </div>

        <p className="text-xs leading-6 text-muted-foreground">{active.hint}</p>
      </header>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_272px] xl:items-start xl:gap-5">
        <div
          id={`tutor-panel-${active.id}`}
          role="tabpanel"
          aria-labelledby={`tutor-tab-${active.id}`}
          className="min-w-0"
        >
          {tab === "chat" && <FreeChat />}
          {tab === "teacher" && <TeacherPanel />}
          {tab === "story" && <StoryPanel />}
          {tab === "persona" && <PersonaPanel />}
          {tab === "errors" && (
            <ErrorAnalysisPanel onGoQuiz={onNavigate ? () => onNavigate("quiz") : undefined} />
          )}
        </div>

        <TutorWorkbenchAside
          activeTab={tab}
          bookSubtitle={data.info.subtitle}
          vocabCount={data.vocab.all.length}
          mistakeCount={mistakeCount}
          starters={starters}
          onPickStarter={handlePickStarter}
        />
      </div>
    </section>
  );
}
