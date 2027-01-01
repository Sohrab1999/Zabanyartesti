"use client";

import { useMemo, useState } from "react";
import { useBook, useBookData } from "@/lib/book-context";
import { faNum } from "@/lib/class-store";
import { useTextsStudioState } from "./texts-studio-store";

export interface TextLessonTab {
  lesson: number;
  label: string;
  searchHint?: string;
  completed?: boolean;
}

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function normalizeQuery(raw: string): string {
  let out = "";
  for (const ch of raw.trim().toLowerCase()) {
    const pi = PERSIAN_DIGITS.indexOf(ch);
    if (pi >= 0) {
      out += String(pi);
      continue;
    }
    const ai = ARABIC_DIGITS.indexOf(ch);
    out += ai >= 0 ? String(ai) : ch;
  }
  return out;
}

/** فیلتر آنی تب‌های درس/داستان بر اساس عنوان فارسی/انگلیسی یا شمارهٔ درس */
export function filterLessonTabs<T extends TextLessonTab>(
  tabs: readonly T[],
  query: string,
): T[] {
  const q = normalizeQuery(query);
  if (!q) return [...tabs];
  return tabs.filter((t) => {
    const haystack = normalizeQuery(`${t.lesson} ${t.label} ${t.searchHint ?? ""}`);
    return haystack.includes(q);
  });
}

export function useLessonTabs(): TextLessonTab[] {
  const data = useBookData();
  const { bookId } = useBook();
  const studioState = useTextsStudioState();

  return useMemo(() => {
    const completedSet = new Set(studioState.completedTextIds);
    const metaByLesson = new Map<number, { hints: string[]; completed: boolean }>();

    const touch = (lesson: number, id: string, title?: string, titleFa?: string) => {
      const cur = metaByLesson.get(lesson) ?? { hints: [], completed: false };
      if (title) cur.hints.push(title);
      if (titleFa) cur.hints.push(titleFa);
      if (completedSet.has(id)) cur.completed = true;
      metaByLesson.set(lesson, cur);
    };

    data.readings.forEach((r) => touch(r.lesson, r.id, r.title, r.titleFa));
    data.conversations.forEach((c) => touch(c.lesson, c.id, c.title, c.titleFa));

    const isStoryBook = bookId?.startsWith("hill-") ?? false;
    return [...metaByLesson.keys()]
      .sort((a, b) => a - b)
      .map((n) => {
        const meta = metaByLesson.get(n);
        return {
          lesson: n,
          label: isStoryBook ? `داستان ${faNum(n)}` : `درس ${faNum(n)}`,
          searchHint: meta?.hints.join(" ") ?? "",
          completed: meta?.completed ?? false,
        };
      });
  }, [data.readings, data.conversations, bookId, studioState.completedTextIds]);
}

interface ScopedTextLessonOptions {
  lessonFilter?: number;
  controlledLesson?: number;
  onLessonChange?: (lesson: number) => void;
  resolveValid: (
    candidate: number,
    lessonTabs: readonly { lesson: number }[],
    lessonFilter?: number,
  ) => number;
}

export function useScopedTextLesson({
  lessonFilter,
  controlledLesson,
  onLessonChange,
  resolveValid,
}: ScopedTextLessonOptions) {
  const { bookId } = useBook();
  const lessonTabs = useLessonTabs();
  const [scoped, setScoped] = useState<{ book: string | null; lesson: number }>(() => ({
    book: bookId,
    lesson: lessonFilter ?? lessonTabs[0]?.lesson ?? 1,
  }));

  const defaultLesson = lessonFilter ?? lessonTabs[0]?.lesson ?? 1;
  const candidate =
    controlledLesson ?? (scoped.book === bookId ? scoped.lesson : defaultLesson);

  const activeLesson = useMemo(
    () => resolveValid(candidate, lessonTabs, lessonFilter),
    [candidate, lessonTabs, lessonFilter, resolveValid],
  );

  const setActiveLesson = (lesson: number) => {
    setScoped({ book: bookId, lesson });
    onLessonChange?.(lesson);
  };

  const activeIdx = lessonTabs.findIndex((t) => t.lesson === activeLesson);
  const currentLessonLabel = lessonTabs[activeIdx]?.label;
  const onPrevLesson =
    activeIdx > 0 ? () => setActiveLesson(lessonTabs[activeIdx - 1].lesson) : undefined;
  const onNextLesson =
    activeIdx >= 0 && activeIdx < lessonTabs.length - 1
      ? () => setActiveLesson(lessonTabs[activeIdx + 1].lesson)
      : undefined;

  return {
    bookId,
    lessonTabs,
    activeLesson,
    setActiveLesson,
    currentLessonLabel,
    onPrevLesson,
    onNextLesson,
  };
}
