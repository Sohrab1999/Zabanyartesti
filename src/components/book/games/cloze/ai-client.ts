"use client";

import { toast } from "sonner";
import type { BookData } from "@/data/books/types";
import { isAiFallbackResponse } from "../../ai/ai-pipeline";
import { loadBest, pickUnique, shuffle } from "../shared";
import type { DifficultyKey } from "../kit/difficulty";
import { smartPick } from "../kit/smart-pick";
import {
  AI_COUNT,
  AI_MIN_POOL,
  AI_POOL_SAMPLE,
  AI_TIMEOUT_MS,
  aiQuestionsToCloze,
  ALL_LESSONS,
  GAME_KEY,
  isAiQuestionShape,
  MAX_ITEMS,
  toBase,
  wordCount,
  type BestRecord,
  type ClozeItem,
} from "./engine";

/** کش اسنپ‌شات رکورد شخصی برای useSyncExternalStore تا ارجاع شیء در رندر پایدار بماند */
let cachedKey = "";
let cachedRaw: string | null = null;
let cachedBest: BestRecord | null = null;

export function readBest(bookId: string, scope: string): BestRecord | null {
  try {
    const key = `visionone:game-best:${bookId}:${GAME_KEY}:${scope}`;
    const raw = localStorage.getItem(key);
    if (key === cachedKey && raw === cachedRaw) return cachedBest;
    cachedKey = key;
    cachedRaw = raw;
    cachedBest = loadBest<BestRecord>(bookId, GAME_KEY, scope);
    return cachedBest;
  } catch {
    return null;
  }
}

/** دریافت سؤال‌های هوش مصنوعی با مهلت زمانی، AbortSignal بیرونی و تبدیل به ClozeItem */
export async function fetchAiQuestions(
  data: BookData,
  lesson: number,
  optCount: number,
  signal?: AbortSignal,
): Promise<ClozeItem[] | null> {
  if (signal?.aborted) return null;
  const vocabList = lesson === ALL_LESSONS ? data.vocab.all : data.vocab.ofLesson(lesson);
  const sampled = pickUnique(
    vocabList.filter((w) => {
      const b = toBase(w.word);
      return b.length >= 3 && !b.includes(" ");
    }),
    AI_POOL_SAMPLE,
    (w) => toBase(w.word),
  ).map((w) => ({ word: toBase(w.word), meaning: w.meaning }));

  if (sampled.length < AI_MIN_POOL) return null;

  const ctrl = new AbortController();
  const onAbort = () => ctrl.abort();
  signal?.addEventListener("abort", onAbort, { once: true });
  const timer = window.setTimeout(() => ctrl.abort(), AI_TIMEOUT_MS);
  try {
    const res = await fetch("/api/game-questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game: "cloze", pool: sampled, count: AI_COUNT }),
      signal: ctrl.signal,
    });
    if (!res.ok || ctrl.signal.aborted) return null;
    const body = (await res.json().catch(() => null)) as { questions?: unknown; fallback?: unknown } | null;
    if (!body || !Array.isArray(body.questions)) return null;
    const valid = body.questions.filter(isAiQuestionShape);
    if (valid.length === 0) return null;
    const fallback = isAiFallbackResponse(res, body);
    const items = aiQuestionsToCloze(valid, data, lesson, optCount, fallback);
    return items.length > 0 ? items : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

/** انتخاب دستهٔ سؤالات دور با اولویت طول سطح و ترکیب اختیاری هوش مصنوعی */
export async function buildClozeRoundDeck(
  pool: ClozeItem[],
  roundCount: number,
  level: DifficultyKey,
  useAi: boolean,
  data: BookData,
  lesson: number,
  optCount: number,
  setAiLoading: (loading: boolean) => void,
  signal?: AbortSignal,
): Promise<ClozeItem[]> {
  const target = Math.min(roundCount, MAX_ITEMS, pool.length);
  let cand = pool;
  if (pool.length > target && level !== "normal") {
    const avg = pool.reduce((s, it) => s + wordCount(it.sentence), 0) / Math.max(1, pool.length);
    const byLen =
      level === "hard"
        ? pool.filter((it) => wordCount(it.sentence) >= avg)
        : pool.filter((it) => wordCount(it.sentence) <= avg);
    if (byLen.length >= target) cand = byLen;
  }

  if (!useAi) {
    return smartPick(cand, target, (it) => it.rawWord);
  }

  setAiLoading(true);
  const aiItems = await fetchAiQuestions(data, lesson, optCount, signal);
  if (!signal?.aborted) setAiLoading(false);
  if (signal?.aborted) return [];
  if (aiItems && aiItems.length > 0) {
    const aiPick = aiItems.slice(0, Math.min(aiItems.length, target));
    const usedAnswers = new Set(aiPick.map((a) => a.answer));
    const bookFiltered = cand.filter((it) => !usedAnswers.has(it.answer));
    const need = Math.max(0, target - aiPick.length);
    const bookPick =
      need > 0 ? smartPick(bookFiltered.length >= need ? bookFiltered : cand, need, (it) => it.rawWord) : [];
    return shuffle([...aiPick, ...bookPick]);
  }
  toast("سؤال هوشمند در دسترس نبود — با سؤال‌های کتاب شروع شد");
  return smartPick(cand, target, (it) => it.rawWord);
}
