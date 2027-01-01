"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useBook, useBookData } from "@/lib/book-context";
import { notifyActivity } from "@/lib/gamification";
import { readUserName } from "@/lib/name-store";
import { safeReadJson } from "@/lib/safe-json";
import type { VocabEntry } from "@/data/types";
import { isAiFallbackResponse } from "./ai-pipeline";
import { recordTabQuotaFromResponse } from "./ai-quota-store";
import { resolveDefaultLesson } from "./use-teacher-panel";
import { filterLessonWords, pickRandomLessonWords } from "./tutor-helpers";
import { appendStoryArchive, clearStoryArchive, readStoryArchive, type StoredStoryEntry } from "./tutor-storage";

export const MIN_WORDS = 3;
export const MAX_WORDS = 12;

export interface StoryResult {
  story: string;
  question: string;
  options: string[];
  answer: number;
  words?: string[];
  cached?: boolean;
  fallback?: boolean;
}

export interface Span {
  text: string;
  hit: boolean;
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function buildSpans(text: string, words: string[]): Span[] {
  const list = Array.from(new Set(words.map((w) => w.trim()).filter(Boolean)))
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp);
  if (list.length === 0) return [{ text, hit: false }];
  const re = new RegExp(`\\b(?:${list.join("|")})\\b`, "gi");
  const spans: Span[] = [];
  let last = 0;
  for (let m = re.exec(text); m !== null; m = re.exec(text)) {
    if (m.index > last) spans.push({ text: text.slice(last, m.index), hit: false });
    spans.push({ text: m[0], hit: true });
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex += 1;
  }
  if (last < text.length) spans.push({ text: text.slice(last), hit: false });
  return spans;
}

export function useStoryMaker() {
  const { bookId, meta } = useBook();
  const data = useBookData();
  const lessons = data.vocab.lessons;
  const defaultLesson = resolveDefaultLesson(lessons);

  const [scopedBook, setScopedBook] = useState<string | null>(bookId);
  const [lessonRaw, setLesson] = useState<number>(defaultLesson);
  const [selectedWordsRaw, setSelectedWords] = useState<string[]>([]);
  const [wordQueryRaw, setWordQuery] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [resultRaw, setResult] = useState<StoryResult | null>(null);
  const [archiveRaw, setArchive] = useState<StoredStoryEntry[]>(() => readStoryArchive(bookId));
  const [pickedRaw, setPicked] = useState<number | null>(null);
  const [errorRaw, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const aliveRef = useRef(true);

  if (scopedBook !== bookId) {
    setScopedBook(bookId);
    setLesson(defaultLesson);
    setSelectedWords([]);
    setWordQuery("");
    setLoading(false);
    setResult(null);
    setArchive(readStoryArchive(bookId));
    setPicked(null);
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
  const lesson = useMemo(() => {
    const candidate = sameBook ? lessonRaw : defaultLesson;
    return lessons.some((l) => l.lesson === candidate) ? candidate : defaultLesson;
  }, [sameBook, lessonRaw, lessons, defaultLesson]);
  const selectedWords = useMemo(() => (sameBook ? selectedWordsRaw : []), [sameBook, selectedWordsRaw]);
  const wordQuery = sameBook ? wordQueryRaw : "";
  const result = sameBook ? resultRaw : null;
  const archive = useMemo(() => (sameBook ? archiveRaw : []), [sameBook, archiveRaw]);
  const picked = sameBook ? pickedRaw : null;
  const error = sameBook ? errorRaw : null;
  const lessonWords = useMemo(() => data.vocab.ofLesson(lesson), [data.vocab, lesson]);
  const words = useMemo(() => filterLessonWords(lessonWords, wordQuery), [lessonWords, wordQuery]);
  const enoughWords = selectedWords.length >= MIN_WORDS && selectedWords.length <= MAX_WORDS;

  const toggleWord = (w: string) =>
    setSelectedWords((prev) => (prev.includes(w) ? prev.filter((x) => x !== w) : [...prev, w]));
  const pickRandomWords = (pool?: readonly VocabEntry[]) =>
    setSelectedWords(pickRandomLessonWords(pool && pool.length > 0 ? pool : lessonWords, 8, MAX_WORDS));
  const clearWords = () => setSelectedWords([]);
  const newStory = () => { setResult(null); setPicked(null); setError(null); };
  const clearArchive = () => { clearStoryArchive(bookId); setArchive([]); };

  function pickAnswer(choice: number) {
    if (picked !== null) return;
    setPicked(choice);
    notifyActivity();
  }

  function openArchived(e: StoredStoryEntry) {
    setError(null);
    setPicked(null);
    setResult({ story: e.story, question: e.question, options: e.options, answer: e.answer, words: e.words, cached: true, fallback: e.fallback });
  }

  async function makeStory() {
    if (!enoughWords || loading) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const guest = readUserName();
    setLoading(true); setError(null); setResult(null); setPicked(null);
    try {
      const res = await fetch("/api/ai-story", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(guest ? { "x-visionone-name": guest } : {}) },
        signal: ctrl.signal,
        body: JSON.stringify({ words: selectedWords, lesson, book: { id: bookId, title: data.info.title, grade: meta?.gradeLabel ?? "" } }),
      });
      recordTabQuotaFromResponse("story", res);
      const json = await safeReadJson<StoryResult & { error?: string }>(res);
      if (ctrl.signal.aborted || !aliveRef.current) return;
      if (res.ok && json && typeof json.story === "string" && typeof json.question === "string" && Array.isArray(json.options) && typeof json.answer === "number") {
        const cached = json.cached === true;
        const fallback = isAiFallbackResponse(res, json);
        const wordsUsed = [...selectedWords];
        setResult({ story: json.story, question: json.question, options: json.options, answer: json.answer, words: wordsUsed, cached, fallback });
        setArchive(appendStoryArchive(bookId, {
          id: `${Date.now()}-${wordsUsed[0] ?? "story"}`, lesson, words: wordsUsed, story: json.story,
          question: json.question, options: json.options, answer: json.answer, cached, fallback, createdAt: Date.now(),
        }));
      } else {
        setError(json?.error ?? "داستانی ساخته نشد — دوباره تلاش کن");
      }
    } catch {
      if (aliveRef.current && !ctrl.signal.aborted) setError("خطا در ارتباط با سرور — اتصال اینترنتت را بررسی کن");
    } finally {
      if (abortRef.current === ctrl) abortRef.current = null;
      if (aliveRef.current && !ctrl.signal.aborted) setLoading(false);
    }
  }

  return {
    lessons, lesson, setLesson, lessonWords, allWords: data.vocab.all, words, selectedWords, enoughWords,
    wordQuery, setWordQuery, pickRandomWords, clearWords,
    loading, result, archive, openArchived, clearArchive, picked, pickAnswer, error, toggleWord, makeStory, newStory,
  };
}
