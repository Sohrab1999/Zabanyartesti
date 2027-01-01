"use client";

import { useSyncExternalStore } from "react";
import { localDateKey } from "./local-day";
import type { NextActionId } from "./next-action-types";

/**
 * استور سبک رد کردن موقت (Snooze/Skip) پیشنهادهای صفحهٔ خانه در سطح سشن.
 * حداکثر ۲ اقدام را در یک روز/کتاب رد می‌کند تا کاربر به پیشنهاد #۲ و #۳ صف برسد.
 */

export const MAX_SNOOZED_ACTIONS = 2;
const STORAGE_PREFIX = "visionone:next-action-snooze:";
const EMPTY: readonly NextActionId[] = [];

const cache = new Map<string, readonly NextActionId[]>();
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((cb) => cb());
}

function makeKey(bookId?: string | null): string {
  return `${STORAGE_PREFIX}${bookId ?? "default"}:${localDateKey()}`;
}

function readList(key: string): readonly NextActionId[] {
  const hit = cache.get(key);
  if (hit) return hit;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.sessionStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    const list = Array.isArray(parsed)
      ? (parsed.filter((x): x is NextActionId => typeof x === "string") as NextActionId[])
      : EMPTY;
    cache.set(key, list);
    return list;
  } catch {
    return EMPTY;
  }
}

function writeList(key: string, next: readonly NextActionId[]): void {
  cache.set(key, next);
  if (typeof window !== "undefined") {
    try {
      if (next.length === 0) window.sessionStorage.removeItem(key);
      else window.sessionStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }
  emit();
}

/** رد کردن موقت یک پیشنهاد با پشتیبانی از چرخش کامل صف امروز */
export function snoozeNextAction(
  id: NextActionId,
  bookId?: string | null,
  queueLength?: number,
): void {
  const key = makeKey(bookId);
  const cur = readList(key);
  const maxAllowed =
    typeof queueLength === "number" && Number.isFinite(queueLength) && queueLength > 1
      ? Math.max(1, Math.floor(queueLength) - 1)
      : MAX_SNOOZED_ACTIONS;
  if (cur.length >= maxAllowed) {
    writeList(key, []);
    return;
  }
  if (cur.includes(id)) return;
  writeList(key, [...cur, id]);
}

/** بازگرداندن صف به پیشنهاد اول */
export function resetSnoozedActions(bookId?: string | null): void {
  writeList(makeKey(bookId), []);
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useSnoozedActions(bookId?: string | null): readonly NextActionId[] {
  const key = makeKey(bookId);
  return useSyncExternalStore(subscribe, () => readList(key), () => EMPTY);
}
