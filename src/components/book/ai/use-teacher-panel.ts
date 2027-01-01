"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useBook, useBookData } from "@/lib/book-context";
import { notifyActivity } from "@/lib/gamification";
import { readUserName } from "@/lib/name-store";
import { safeReadJson } from "@/lib/safe-json";
import type { VocabEntry } from "@/data/types";
import { isAiFallbackResponse } from "./ai-pipeline";
import { recordTabQuotaFromResponse } from "./ai-quota-store";
import { filterLessonWords, pickRandomLessonWords } from "./tutor-helpers";
import { appendTeacherArchive, clearTeacherArchive, readTeacherArchive, type StoredTeacherEntry } from "./tutor-storage";

export type Level = "A2" | "B1";
export const MAX_WORDS = 15;

export interface TeacherReply {
  topic: string;
  reply: string;
  cached: boolean;
  fallback?: boolean;
}

export const DEFAULT_COLLOCATION_TOPICS: readonly string[] = [
  "کالوکیشن‌های Make و Do در مکالمه",
  "کالوکیشن‌های Have، Take و Give",
  "حروف اضافه در کالوکیشن‌های پرکاربرد",
  "کالوکیشن‌های زمان، برنامه و کار روزمره",
  "کالوکیشن‌های احساسات و روابط اجتماعی",
  "کالوکیشن‌های تحصیل، سفر و فناوری",
];

export const DEFAULT_STORY_GRAMMAR_TOPICS: readonly string[] = [
  "زمان گذشته ساده در روایت داستان",
  "گذشته استمراری و صحنه‌پردازی داستان",
  "نقل‌قول مستقیم و غیرمستقیم در داستان‌ها",
  "حروف ربط و توالی وقایع (When / While / So)",
  "صفات و قیود توصیفی در درک مطلب",
  "افعال عبارتی (Phrasal Verbs) در داستان",
];

export function resolveGrammarTopics(bookId: string | null | undefined, lessons: readonly { titleFa: string }[]): string[] {
  const fromBook = lessons.map((l) => l.titleFa.trim()).filter(Boolean);
  if (fromBook.length > 0) return fromBook;
  return bookId === "collocations" ? [...DEFAULT_COLLOCATION_TOPICS] : [...DEFAULT_STORY_GRAMMAR_TOPICS];
}

export function resolveDefaultLesson(lessons: readonly { lesson: number }[]): number {
  return lessons.some((l) => l.lesson === 1) ? 1 : (lessons[0]?.lesson ?? 0);
}

export function useTeacherPanel() {
  const { bookId, meta } = useBook();
  const data = useBookData();
  const grammarTopics = resolveGrammarTopics(bookId, data.grammar.lessons);
  const lessons = data.vocab.lessons;
  const defaultLesson = resolveDefaultLesson(lessons);

  const [scopedBook, setScopedBook] = useState<string | null>(bookId);
  const [selectedTopicRaw, setSelectedTopic] = useState<string | null>(null);
  const [customTopicRaw, setCustomTopic] = useState("");
  const [lessonRaw, setLesson] = useState<number>(defaultLesson);
  const [selectedWordsRaw, setSelectedWords] = useState<string[]>([]);
  const [wordQueryRaw, setWordQuery] = useState("");
  const [level, setLevel] = useState<Level>("A2");
  const [loading, setLoading] = useState(false);
  const [resultRaw, setResult] = useState<TeacherReply | null>(null);
  const [archiveRaw, setArchive] = useState<StoredTeacherEntry[]>(() => readTeacherArchive(bookId));
  const [errorRaw, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const aliveRef = useRef(true);

  if (scopedBook !== bookId) {
    setScopedBook(bookId);
    setSelectedTopic(null);
    setCustomTopic("");
    setLesson(defaultLesson);
    setSelectedWords([]);
    setWordQuery("");
    setLoading(false);
    setResult(null);
    setArchive(readTeacherArchive(bookId));
    setError(null);
  }

  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; abortRef.current?.abort(); };
  }, []);

  useEffect(() => {
    abortRef.current?.abort();
    return () => { abortRef.current?.abort(); };
  }, [bookId]);

  const sameBook = scopedBook === bookId;
  const selectedTopic = sameBook && selectedTopicRaw && grammarTopics.includes(selectedTopicRaw) ? selectedTopicRaw : null;
  const customTopic = sameBook ? customTopicRaw : "";
  const lesson = useMemo(() => {
    const candidate = sameBook ? lessonRaw : defaultLesson;
    return lessons.some((l) => l.lesson === candidate) ? candidate : defaultLesson;
  }, [sameBook, lessonRaw, lessons, defaultLesson]);
  const selectedWords = useMemo(() => (sameBook ? selectedWordsRaw : []), [sameBook, selectedWordsRaw]);
  const wordQuery = sameBook ? wordQueryRaw : "";
  const result = sameBook ? resultRaw : null;
  const archive = useMemo(() => (sameBook ? archiveRaw : []), [sameBook, archiveRaw]);
  const error = sameBook ? errorRaw : null;
  const lessonWords = useMemo(() => data.vocab.ofLesson(lesson), [data.vocab, lesson]);
  const words = useMemo(() => filterLessonWords(lessonWords, wordQuery), [lessonWords, wordQuery]);
  const effectiveTopic = customTopic.trim() || selectedTopic;

  const pickTopic = (topic: string) => { setSelectedTopic((prev) => (prev === topic ? null : topic)); setCustomTopic(""); };
  const toggleWord = (w: string) => setSelectedWords((prev) => (prev.includes(w) ? prev.filter((x) => x !== w) : [...prev, w]));
  const pickRandomWords = (pool?: readonly VocabEntry[]) => {
    setSelectedWords(pickRandomLessonWords(pool && pool.length > 0 ? pool : lessonWords, 5, MAX_WORDS));
    if (!effectiveTopic && grammarTopics[0]) setSelectedTopic(grammarTopics[0]);
  };
  const openArchived = (entry: StoredTeacherEntry) => {
    setError(null);
    setResult({ topic: entry.topic, reply: entry.reply, cached: true, fallback: entry.fallback });
  };
  const clearArchive = () => { clearTeacherArchive(bookId); setArchive([]); };

  async function ask() {
    const topic = effectiveTopic;
    if (!topic || selectedWords.length === 0 || loading) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const guest = readUserName();
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await fetch("/api/ai-teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(guest ? { "x-visionone-name": guest } : {}) },
        signal: ctrl.signal,
        body: JSON.stringify({ topic, words: selectedWords, level, book: { id: bookId, title: data.info.title, grade: meta?.gradeLabel ?? "" } }),
      });
      recordTabQuotaFromResponse("teacher", res);
      const json = await safeReadJson<{ reply?: string; cached?: boolean; fallback?: boolean; error?: string }>(res);
      if (ctrl.signal.aborted || !aliveRef.current) return;
      if (res.ok && json && typeof json.reply === "string" && json.reply.trim()) {
        const fallback = isAiFallbackResponse(res, json);
        const cached = json.cached === true;
        setResult({ topic, reply: json.reply, cached, fallback });
        setArchive(appendTeacherArchive(bookId, {
          id: `${Date.now()}-${topic.slice(0, 16)}`, topic, words: [...selectedWords],
          level, reply: json.reply, cached, fallback, createdAt: Date.now(),
        }));
        notifyActivity();
      } else {
        setError(json?.error ?? "توضیحی ساخته نشد — دوباره تلاش کن");
      }
    } catch {
      if (aliveRef.current && !ctrl.signal.aborted) setError("خطا در ارتباط با سرور — اتصال اینترنتت را بررسی کن");
    } finally {
      if (abortRef.current === ctrl) abortRef.current = null;
      if (aliveRef.current && !ctrl.signal.aborted) setLoading(false);
    }
  }

  return {
    grammarTopics, lessons, selectedTopic, customTopic, setCustomTopic,
    lesson, setLesson, lessonWords, allWords: data.vocab.all, words, selectedWords, setSelectedWords,
    wordQuery, setWordQuery, pickRandomWords, level, setLevel,
    loading, result, archive, openArchived, clearArchive, error, effectiveTopic, pickTopic, toggleWord, ask,
  };
}
