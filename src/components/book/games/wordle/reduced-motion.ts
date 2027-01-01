"use client";

/**
 * تشخیص یکپارچهٔ وضعیت «کاهش حرکت» (`prefers-reduced-motion`) و زمان‌بند آشکارسازی ردیف وردل (TASK-015 — PERF-003).
 * هم تنظیم داخلی `globalFeedbackBus` و هم ترجیح سیستم‌عامل/مرورگر را پوشش می‌دهد.
 */

import { useSyncExternalStore } from "react";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const REDUCED_MOTION_STORAGE_KEY = "visionone:game-feel:reduced";

function readBusReducedMotion(): boolean {
  const bus = globalFeedbackBus as unknown as {
    isReducedMotion?: () => boolean;
    getAccessibility?: () => { reduceMotion?: boolean };
  };
  if (typeof bus.isReducedMotion === "function") return Boolean(bus.isReducedMotion());
  return Boolean(bus.getAccessibility?.().reduceMotion);
}

function readStoredReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(REDUCED_MOTION_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function readMediaReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  try {
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
  } catch {
    return false;
  }
}

/** بررسی آنی کاهش حرکت (ایمن در SSR و محیط تست Node) */
export function isWordleReducedMotion(): boolean {
  return readBusReducedMotion() || readStoredReducedMotion() || readMediaReducedMotion();
}

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mql = typeof window.matchMedia === "function" ? window.matchMedia(REDUCED_MOTION_QUERY) : null;
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === REDUCED_MOTION_STORAGE_KEY) onChange();
  };
  mql?.addEventListener?.("change", onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    mql?.removeEventListener?.("change", onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** هوک واکنشی کاهش حرکت با اسنپ‌شات SSR ایمن (بدون خطای هیدریشن) */
export function useWordleReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, isWordleReducedMotion, () => false);
}

export interface RowRevealScheduleArgs {
  wordLen: number;
  reducedMotion: boolean;
  staggerMs: number;
  settleDelayMs: number;
  timers: { current: number[] };
  locked: { current: boolean };
  setRevealRow: (v: number) => void;
  setFlipCols: (v: number | ((prev: number) => number)) => void;
  onSettled: () => void;
  schedule?: (fn: () => void, ms: number) => number;
}

/**
 * زمان‌بندی آشکارسازی ردیف پس از ثبت حدس:
 * در حالت کاهش حرکت، بدون قفل `1,450ms` و بدون تایمر چرخش، نتیجه بی‌درنگ اجرا می‌شود.
 */
export function scheduleRowReveal({
  wordLen, reducedMotion, staggerMs, settleDelayMs, timers, locked, setRevealRow, setFlipCols, onSettled, schedule,
}: RowRevealScheduleArgs): void {
  if (reducedMotion) {
    locked.current = false;
    setRevealRow(-1);
    setFlipCols(0);
    onSettled();
    return;
  }
  const setTimer = schedule ?? ((fn, ms) => window.setTimeout(fn, ms));
  for (let c = 0; c < wordLen; c++) {
    timers.current.push(setTimer(() => setFlipCols((f) => f + 1), staggerMs * (c + 1)));
  }
  timers.current.push(
    setTimer(() => {
      setRevealRow(-1);
      setFlipCols(0);
      locked.current = false;
      onSettled();
    }, settleDelayMs),
  );
}
