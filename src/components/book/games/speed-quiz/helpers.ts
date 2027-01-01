/**
 * helpers — منطق خالص بازی «تست برقی» (گام ۹ + فاز ۳ نقشه راه ارتقای ۱۵ بازی).
 */

import { Sprout, Trophy, Wind, Zap, type LucideIcon } from "lucide-react";
import type { QuizQuestionSeed, VocabEntry } from "@/data/types";
import { optionsFor, scopeWithLevel, type DifficultyKey } from "../kit/difficulty";
import { smartPick } from "../kit/smart-pick";
import { faNum, shuffle } from "../shared";
import { ALL_LESSON, type CatKey, type RoundMode } from "./types";

export function scopeOf(lesson: number, cat: CatKey, duration: number): string {
  return `${lesson === ALL_LESSON ? "all" : lesson}:${cat}:${duration}`;
}

export function scopeFor(
  lesson: number,
  cat: CatKey,
  duration: number,
  level: DifficultyKey,
  roundMode: RoundMode,
): string {
  if (roundMode === "endless") {
    return `${lesson === ALL_LESSON ? "all" : lesson}:${cat}:endless`;
  }
  return scopeWithLevel(scopeOf(lesson, cat, duration), level);
}

export function quizKeyOf(q: QuizQuestionSeed): string {
  return q.category === "vocabulary" ? q.options[q.answer] : `gq:${q.text}`;
}

export function shapeOptions(
  q: QuizQuestionSeed,
  level: DifficultyKey,
  trapPool: string[],
): QuizQuestionSeed {
  const target = optionsFor(level, 3, 5);
  const opts = [...q.options];
  const ans = opts[q.answer];
  if (!ans || opts.length === target) return q;
  if (opts.length > target) {
    const wrongIdx = opts.map((_, i) => i).filter((i) => i !== q.answer);
    const removed = new Set(shuffle(wrongIdx).slice(0, opts.length - target));
    const next = opts.filter((_, i) => !removed.has(i));
    return { ...q, options: next, answer: Math.max(0, next.indexOf(ans)) };
  }
  const taken = new Set(opts.map((o) => o.trim().toLowerCase()));
  const extra: string[] = [];
  for (const cand of trapPool) {
    if (extra.length >= target - opts.length) break;
    const key = cand.trim().toLowerCase();
    if (!key || taken.has(key)) continue;
    taken.add(key);
    extra.push(cand);
  }
  if (extra.length === 0) return q;
  const next = shuffle([...opts, ...extra]);
  return { ...q, options: next, answer: Math.max(0, next.indexOf(ans)) };
}

export function smartOrderDeck<T>(pool: T[], keyOf: (item: T) => string): T[] {
  if (pool.length <= 1) return shuffle(pool);
  const n = Math.max(1, Math.min(pool.length - 1, Math.ceil(pool.length / 2)));
  const head = smartPick(pool, n, keyOf);
  const inHead = new Set<T>(head);
  const tail = shuffle(pool.filter((x) => !inHead.has(x)));
  return [...head, ...tail];
}

export function buildRoundDeck(
  pool: QuizQuestionSeed[],
  level: DifficultyKey,
  aiSeeds: QuizQuestionSeed[],
): QuizQuestionSeed[] {
  const trapPool = level === "normal" ? [] : shuffle([...new Set(pool.flatMap((item) => item.options))]);
  const base = level === "normal" ? shuffle(pool) : pool.map((item) => shapeOptions(item, level, trapPool));
  return [...aiSeeds, ...smartOrderDeck(base, quizKeyOf)];
}

export function buildMeaningMap(allVocab: readonly VocabEntry[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const v of allVocab) {
    const base = v.word.replace(/\s*\([^)]*\)\s*/g, " ").trim().toLowerCase();
    if (base && !map.has(base)) map.set(base, v.meaning);
  }
  return map;
}

export function buildAiVocabPool(
  allVocab: readonly VocabEntry[],
  lesson: number,
): { word: string; meaning: string }[] {
  const entries = lesson === ALL_LESSON ? allVocab : allVocab.filter((v) => v.lesson === lesson);
  const seen = new Set<string>();
  const out: { word: string; meaning: string }[] = [];
  for (const v of entries) {
    const word = v.word.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
    const meaning = v.meaning.replace(/\s+/g, " ").trim();
    const key = word.toLowerCase();
    if (!word || !meaning || word.length > 80 || meaning.length > 80 || seen.has(key)) continue;
    seen.add(key);
    out.push({ word, meaning });
  }
  return out;
}

interface Rank {
  label: string;
  icon: LucideIcon;
  cls: string;
}

export function rankOf(score: number): Rank {
  if (score >= 250) return { label: "اسطورهٔ برق", icon: Trophy, cls: "text-amber-600 dark:text-amber-400" };
  if (score >= 150) return { label: "تندباد", icon: Zap, cls: "text-emerald-600 dark:text-emerald-400" };
  if (score >= 70) return { label: "چابک", icon: Wind, cls: "text-teal-600 dark:text-teal-400" };
  return { label: "تازه‌کار", icon: Sprout, cls: "text-muted-foreground" };
}

export function lessonLabel(l: number): string {
  return l === 0 ? "جمع‌بندی" : `درس ${faNum(l)}`;
}

/** اعتبارسنجی شمارهٔ درس در برابر دروس کتاب فعال */
export function resolveSpeedQuizLesson(
  lesson: number,
  lessons: readonly (number | { lesson: number })[],
): number {
  if (lesson === ALL_LESSON) return ALL_LESSON;
  const nums = lessons.map((item) => (typeof item === "number" ? item : item.lesson));
  return nums.includes(lesson) ? lesson : ALL_LESSON;
}
