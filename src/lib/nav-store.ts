"use client";

/**
 * Cross-view navigation request — اجازه می‌دهد از عمق درخت (مثل پاپ‌اور
 * جست‌وجوی واژه در متن‌ها) ناوبری به یک نما درخواست شود، بدون prop-drilling.
 *
 * page.tsx یک handler ثبت می‌کند (useEffect یک‌بار)؛ requestView از داخل
 * handlerهای کلیک صدا زده می‌شود، پس setView همیشه در کانتکست رویداد اجرا می‌شود
 * (نه در رندر و نه در effect) — سازگار با قوانین سخت‌گیرانه react-hooks.
 */

import type { ViewId } from "@/components/book/shell/nav-config";

/** منبع حقیقت واحد تایپ نماهای ناوبری — هم‌تراز با ViewId در nav-config.ts */
export type NavView = ViewId;

let handler: ((v: NavView) => void) | null = null;
let chapterHandler: ((lesson: number, targetBook?: string | null) => void) | null = null;
let currentNavView: NavView = "home";

/** خواندن نمای فعال فعلی برای ثبت مبدا در پرش‌های بین‌کتابی */
export function getCurrentNavView(): NavView {
  return currentNavView;
}

/** همگام‌سازی نمای فعال فعلی از پوستهٔ برنامه */
export function setCurrentNavView(view: NavView): void {
  currentNavView = view;
}

/** Register the navigation handler (page.tsx does this once on mount). */
export function registerNavHandler(fn: (v: NavView) => void): () => void {
  handler = fn;
  return () => {
    if (handler === fn) handler = null;
  };
}

/** Register direct chapter open handler (supports deep links for lessons > 10). */
export function registerChapterHandler(
  fn: (lesson: number, targetBook?: string | null) => void,
): () => void {
  chapterHandler = fn;
  return () => {
    if (chapterHandler === fn) chapterHandler = null;
  };
}

/** Request navigation to a view (call from event handlers only). */
export function requestView(view: NavView) {
  currentNavView = view;
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  handler?.(view);
}

export type RewardsTabId = "badges" | "shop" | "board" | "games";

export const OPEN_REWARDS_TAB_EVENT = "visionone:rewards-tab";

let pendingRewardsTab: RewardsTabId | null = null;

/** مصرف تب منتظر در هنگام mount شدن صفحهٔ جایزه‌ها */
export function consumePendingRewardsTab(): RewardsTabId | null {
  const next = pendingRewardsTab;
  pendingRewardsTab = null;
  return next;
}

/** پرش مستقیم به بخش جایزه‌ها همراه با انتخاب تب هدف (مثلاً تب «بازی‌ها» برای رده‌بندی) */
export function requestRewardsTab(tab: RewardsTabId) {
  pendingRewardsTab = tab;
  requestView("rewards");
  try {
    window.dispatchEvent(new CustomEvent<RewardsTabId>(OPEN_REWARDS_TAB_EVENT, { detail: tab }));
  } catch {
    /* noop */
  }
}

export const OPEN_GAME_EVENT = "visionone:open-game";

let pendingGameKey: string | null = null;

/** مصرف کلید بازی منتظر هنگام mount شدن آزمایشگاه بازی‌ها */
export function consumePendingGame(): string | null {
  const next = pendingGameKey;
  pendingGameKey = null;
  return next;
}

/** پرش مستقیم به آزمایشگاه بازی‌ها همراه با باز کردن همان بازی هدف */
export function requestGameLaunch(gameKey: string) {
  pendingGameKey = gameKey;
  requestView("games");
  try {
    window.dispatchEvent(new CustomEvent<string>(OPEN_GAME_EVENT, { detail: gameKey }));
  } catch {
    /* noop */
  }
}

/** Request opening a specific chapter directly (optionally scoped to a target bookId). */
export function requestChapter(lesson: number, targetBook?: string | null) {
  window.scrollTo({ top: 0, behavior: "smooth" });
  chapterHandler?.(lesson, targetBook);
}
