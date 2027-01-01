"use client";

import { useSyncExternalStore } from "react";
import {
  DAY_MS,
  dateFromLocalDay,
  localDateKey,
  localDateKeyFromOffset,
  localDayNumber,
  localDayNumberFromOffset,
  msUntilLocalMidnight,
} from "./local-day-math";

export {
  DAY_MS,
  dateFromLocalDay,
  localDateKey,
  localDateKeyFromOffset,
  localDayNumber,
  localDayNumberFromOffset,
  msUntilLocalMidnight,
};

let currentDay = localDayNumber();
const listeners = new Set<() => void>();
let timerId: number | null = null;
let wired = false;

function refreshLocalDay() {
  const next = localDayNumber();
  if (next !== currentDay) {
    currentDay = next;
    listeners.forEach((fn) => fn());
  }
}

function scheduleNextMidnight() {
  if (typeof window === "undefined") return;
  if (timerId !== null) window.clearTimeout(timerId);
  timerId = window.setTimeout(() => {
    refreshLocalDay();
    scheduleNextMidnight();
  }, msUntilLocalMidnight() + 250);
}

function onVisibilityOrFocus() {
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
  refreshLocalDay();
  scheduleNextMidnight();
}

function subscribeLocalDay(cb: () => void): () => void {
  listeners.add(cb);
  if (typeof window !== "undefined" && !wired) {
    wired = true;
    scheduleNextMidnight();
    document.addEventListener("visibilitychange", onVisibilityOrFocus);
    window.addEventListener("focus", onVisibilityOrFocus);
  }
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0 && typeof window !== "undefined" && wired) {
      wired = false;
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
      window.removeEventListener("focus", onVisibilityOrFocus);
    }
  };
}

function getLocalDaySnapshot(): number {
  const nowDay = localDayNumber();
  if (nowDay !== currentDay) currentDay = nowDay;
  return currentDay;
}

/** هوک واکنش‌گرا به تغییر روز محلی در نیمه‌شب یا بازگشت تب به جلو */
export function useLocalDay(): number {
  return useSyncExternalStore(subscribeLocalDay, getLocalDaySnapshot, getLocalDaySnapshot);
}
