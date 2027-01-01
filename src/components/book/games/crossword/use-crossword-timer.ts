"use client";

// ─── استور تایمر ضد-انحراف جدول متقاطع مبتنی بر زمان یکنواخت + visibilitychange (TASK-007) ───

import { useCallback, useEffect, useState } from "react";

export interface CrosswordTimerStore {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => number;
  getElapsedMs: () => number;
  setRunning: (running: boolean) => void;
  setHidden: (hidden: boolean) => void;
  reset: (initialSecs?: number) => void;
  tick: () => void;
  dispose: () => void;
}

const defaultClock = (): number =>
  typeof performance !== "undefined" && typeof performance.now === "function"
    ? performance.now()
    : Date.now();

/**
 * کارخانهٔ خالص و تست‌پذیر استور تایمر ضد-انحراف:
 * - فقط هنگام تغییر ثانیهٔ صحیح (`Math.floor(ms / 1000)`) به مشترکان اطلاع می‌دهد
 * - با مخفی‌شدن تب یا توقف بازی، زمان سپری‌شده را قفل می‌کند تا پس از بازگشت پرش نداشته باشد
 */
export function createCrosswordTimerStore(
  clock: () => number = defaultClock,
  tickIntervalMs = 250,
): CrosswordTimerStore {
  let accumulatedMs = 0;
  let startedAt: number | null = null;
  let running = false;
  let hidden = false;
  let lastEmittedSecs = 0;
  let intervalId: ReturnType<typeof setInterval> | null = null;
  const listeners = new Set<() => void>();

  const getElapsedMs = (): number => {
    if (startedAt === null) return accumulatedMs;
    return accumulatedMs + Math.max(0, clock() - startedAt);
  };

  const getSnapshot = (): number => Math.floor(getElapsedMs() / 1000);

  const emitIfChanged = (force = false): void => {
    const nextSecs = getSnapshot();
    if (!force && nextSecs === lastEmittedSecs) return;
    lastEmittedSecs = nextSecs;
    for (const listener of listeners) listener();
  };

  const stopTicker = (): void => {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };

  const syncState = (): void => {
    const shouldRun = running && !hidden;
    if (shouldRun) {
      if (startedAt === null) startedAt = clock();
      if (intervalId === null && tickIntervalMs > 0) {
        intervalId = setInterval(() => emitIfChanged(false), tickIntervalMs);
      }
    } else {
      if (startedAt !== null) {
        accumulatedMs = getElapsedMs();
        startedAt = null;
      }
      stopTicker();
      emitIfChanged(false);
    }
  };

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot,
    getElapsedMs,
    setRunning(nextRunning: boolean) {
      if (running === nextRunning) return;
      running = nextRunning;
      syncState();
    },
    setHidden(nextHidden: boolean) {
      if (hidden === nextHidden) return;
      hidden = nextHidden;
      syncState();
    },
    reset(initialSecs = 0) {
      const safeSecs = Number.isFinite(initialSecs) && initialSecs > 0 ? Math.floor(initialSecs) : 0;
      accumulatedMs = safeSecs * 1000;
      startedAt = running && !hidden ? clock() : null;
      emitIfChanged(safeSecs !== lastEmittedSecs);
    },
    tick() {
      emitIfChanged(false);
    },
    dispose() {
      running = false;
      startedAt = null;
      stopTicker();
      listeners.clear();
    },
  };
}

/**
 * هوک چرخهٔ عمر تایمر ایزوله‌شده:
 * در `useCrosswordGame` به استور subscribe نمی‌کند تا بورد و PlayingView رندر ۱ثانیه‌ای نداشته باشند.
 */
export function useCrosswordTimer(active: boolean) {
  const [store] = useState<CrosswordTimerStore>(() => createCrosswordTimerStore());

  useEffect(() => {
    store.setRunning(active);
  }, [store, active]);

  useEffect(() => {
    const syncVisibility = () => store.setHidden(document.visibilityState === "hidden");
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, [store]);

  useEffect(() => () => store.dispose(), [store]);

  const getSecs = useCallback(() => store.getSnapshot(), [store]);
  const resetTimer = useCallback((initialSecs = 0) => store.reset(initialSecs), [store]);
  const pauseTimer = useCallback(() => store.setRunning(false), [store]);

  return { store, getSecs, resetTimer, pauseTimer };
}
