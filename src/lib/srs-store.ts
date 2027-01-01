"use client";

import { readScoped, writeScoped, getActiveBookSnapshot } from "./book-storage";
import {
  applyGrade,
  boxFromState,
  newState,
  sanitize,
  type SrsGrade,
  type SrsState,
  DAY_MS,
} from "./srs-engine";
import { notifySrsChanged, todayKey } from "./srs-sync";
import { createPersistedStore } from "./persisted-store";
import { recordSrsReview } from "./goal-store";
import { sanitizeSrsContext, type SrsSentenceContext } from "./dictionary/sentence-mining";

/**
 * استور SRS واژگان — SM-2 سه‌درجه‌ای روی هر کارت (`visionone:book:<id>:srs`).
 */
export const SRS_MAX_BOX = 5;
const SETTINGS_NAME = "srs-settings";
const DAILY_NAME = "srs-daily";

export interface SrsItem extends SrsState {
  box: number;
  seen: number;
  wrong: number;
  /** جملهٔ بافت انگلیسی انتخاب‌شده توسط زبان‌آموز (Sentence Mining) */
  contextEn?: string;
  /** ترجمهٔ فارسی جملهٔ بافت */
  contextFa?: string;
}

type SrsData = Record<string, SrsItem>;

const EMPTY: SrsData = {};
const LEGACY_BOX_INTERVALS = [0, 1, 3, 7, 14, 30];

function finalizeItem(state: SrsState, ctx?: SrsSentenceContext): SrsItem {
  return {
    ...state,
    box: boxFromState(state),
    seen: state.reps,
    wrong: state.lapses,
    ...(ctx ? { contextEn: ctx.contextEn, ...(ctx.contextFa ? { contextFa: ctx.contextFa } : {}) } : {}),
  };
}

function migrateItem(raw: Record<string, unknown>): SrsItem {
  const legacy = raw as { box?: number; seen?: number; wrong?: number };
  const box = Math.min(5, Math.max(0, Math.floor(Number(legacy.box ?? 0)) || 0));
  const seen = Math.max(0, Math.floor(Number(legacy.seen ?? 0)) || 0);
  const wrong = Math.max(0, Math.floor(Number(legacy.wrong ?? 0)) || 0);
  const interval = LEGACY_BOX_INTERVALS[box] ?? 0;
  const item = sanitize({
    ease: 2.5, interval, reps: seen, lapses: wrong, streak: box >= 2 ? box : 0,
    dueAt: Date.now() + interval * DAY_MS, lastGrade: null,
  })!;
  return finalizeItem(item, sanitizeSrsContext(raw));
}

const srsStore = createPersistedStore<SrsData>({
  key: "srs",
  scope: "book",
  initial: EMPTY,
  parse: (raw) => {
    const parsed = JSON.parse(raw) as Record<string, Record<string, unknown>>;
    const out: SrsData = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (!value || typeof value !== "object") continue;
      const ctx = sanitizeSrsContext(value);
      out[key] = "dueAt" in value ? finalizeItem(sanitize(value as unknown as SrsState)!, ctx) : migrateItem(value);
    }
    return out;
  },
  onWrite: () => { notifySrsChanged(getActiveBookSnapshot() ?? "vision-one"); },
});

export function gradeSrs(key: string, grade: SrsGrade): void {
  const data = srsStore.get();
  const prev = data[key];
  const next = applyGrade(prev, grade);
  srsStore.set({ ...data, [key]: finalizeItem(next, sanitizeSrsContext(prev as Record<string, unknown> | undefined)) });
}

export function restoreSrsState(key: string, prevItem: SrsItem | SrsState | undefined): void {
  const next = { ...srsStore.get() };
  if (prevItem) next[key] = finalizeItem(prevItem, sanitizeSrsContext(prevItem as Record<string, unknown>));
  else delete next[key];
  srsStore.set(next);
}

export function seedReviewFromQuiz(word: string): void {
  const data = srsStore.get();
  const prev = data[word];
  if (!prev || prev.reps === 0) {
    const fresh = newState(Date.now());
    fresh.reps = 1;
    fresh.dueAt = Date.now() + DAY_MS;
    srsStore.set({ ...data, [word]: finalizeItem(fresh, sanitizeSrsContext(prev as Record<string, unknown> | undefined)) });
  } else {
    gradeSrs(word, 0);
  }
}

/** افزودن مستقیم یک مثال از دیکشنری به صف مرور روزانه با حفظ جملهٔ بافت (Sentence Mining) */
export function seedReviewWithSentence(word: string, contextEn: string, contextFa?: string): boolean {
  const rawKey = word.trim();
  const ctx = sanitizeSrsContext({ contextEn, contextFa });
  if (!rawKey || !ctx) return false;
  const data = srsStore.get();
  const key = data[rawKey] ? rawKey : data[rawKey.toLowerCase()] ? rawKey.toLowerCase() : rawKey;
  const prev = data[key];
  if (!prev || prev.reps === 0) {
    const fresh = newState(Date.now());
    fresh.reps = 1;
    fresh.dueAt = Date.now();
    srsStore.set({ ...data, [key]: finalizeItem(fresh, ctx) });
  } else {
    srsStore.set({ ...data, [key]: finalizeItem(prev, ctx) });
  }
  return true;
}

export function recordSRS(word: string, known: boolean): void { gradeSrs(word, known ? 2 : 0); }
export function srsWeight(item: SrsItem | undefined): number { return !item ? SRS_MAX_BOX + 1 : SRS_MAX_BOX - item.box + 1; }
export function useSRSData(): Record<string, SrsItem> { return srsStore.useValue(); }
export function readSrsItems(): Record<string, SrsItem> { return srsStore.get(); }

export const NEW_LIMIT_OPTIONS = [5, 10, 15, 20, 30] as const;
export const DEFAULT_NEW_LIMIT = 15;

export function getDailyNewLimit(): number {
  try {
    const raw = readScoped(SETTINGS_NAME);
    if (raw) {
      const n = Number((JSON.parse(raw) as { newLimit?: number }).newLimit);
      if ((NEW_LIMIT_OPTIONS as readonly number[]).includes(n)) return n;
    }
  } catch { /* noop */ }
  return DEFAULT_NEW_LIMIT;
}

export function setDailyNewLimit(limit: number): void {
  if (!(NEW_LIMIT_OPTIONS as readonly number[]).includes(limit)) return;
  writeScoped(SETTINGS_NAME, JSON.stringify({ newLimit: limit }));
}

export interface SrsDaily { day: string; done: number; newDone: number; }

export function getTodayReview(): SrsDaily {
  const today = todayKey();
  try {
    const raw = readScoped(DAILY_NAME);
    if (raw) {
      const p = JSON.parse(raw) as SrsDaily;
      if (p.day === today) return { day: p.day, done: Number(p.done) || 0, newDone: Number(p.newDone) || 0 };
    }
  } catch { /* noop */ }
  return { day: today, done: 0, newDone: 0 };
}

export function bumpTodayReview(newCards: number): void {
  const cur = getTodayReview();
  writeScoped(DAILY_NAME, JSON.stringify({ day: cur.day, done: cur.done + 1, newDone: cur.newDone + (newCards ? 1 : 0) }));
  recordSrsReview(1);
}

export function getBookSrsCounts(bookId: string, now: number = Date.now()): { due: number; total: number } {
  try {
    const raw = localStorage.getItem(`visionone:book:${bookId}:srs`);
    if (!raw) return { due: 0, total: 0 };
    const parsed = JSON.parse(raw) as Record<string, Record<string, unknown>>;
    let due = 0;
    let total = 0;
    for (const value of Object.values(parsed)) {
      if (!value || typeof value !== "object") continue;
      const st = "dueAt" in value ? sanitize(value as unknown as SrsState) : undefined;
      if (!st) continue;
      total++;
      if (st.dueAt <= now && st.reps > 0) due++;
    }
    return { due, total };
  } catch {
    return { due: 0, total: 0 };
  }
}
