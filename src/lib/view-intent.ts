"use client";

import { useSyncExternalStore } from "react";

/**
 * استور سبک و تایپ‌امن برای انتقال Intent یک‌بارمصرف هنگام ناوبری بین نماها.
 * باعث می‌شود کلیک روی کارت‌های صفحهٔ خانه (چالش روزانه، هفتگی، ستاره‌دار،
 * مأموریت‌ها و تکالیف کلاس) کاربر را مستقیم به اجرای همان فعالیت ببرد.
 */

export type QuizIntentAction = "daily" | "weekly" | "starred" | "mistakes" | "category";
export type RewardsIntentSection = "missions" | "badges" | "shop" | "suggestions";
export type ClassIntentSection = "live" | "assignments";

export type ViewIntentPayload =
  | { view: "quiz"; action: QuizIntentAction; category?: string }
  | { view: "rewards"; section: RewardsIntentSection }
  | { view: "class"; section: ClassIntentSection };

export type ViewIntent = ViewIntentPayload & { nonce: number };

let currentIntent: ViewIntent | null = null;
let nonceSeq = 0;
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((cb) => cb());
}

/** ثبت یک Intent تازه پیش از فراخوانی onNavigate */
export function setViewIntent(payload: ViewIntentPayload): ViewIntent {
  nonceSeq += 1;
  currentIntent = { ...payload, nonce: nonceSeq };
  emit();
  return currentIntent;
}

/** مشاهدهٔ Intent در انتظار بدون مصرف‌کردن آن */
export function peekViewIntent(): ViewIntent | null {
  return currentIntent;
}

/**
 * مصرف ایمن و یک‌بارمصرف Intent فقط در صورتی که متعلق به نمای `view` باشد.
 * اگر نمای دیگری فعال شود، Intent سایر نماها دست‌نخورده می‌ماند.
 */
export function consumeViewIntent<V extends ViewIntentPayload["view"]>(
  view: V,
): Extract<ViewIntent, { view: V }> | null {
  if (!currentIntent || currentIntent.view !== view) return null;
  const matched = currentIntent as Extract<ViewIntent, { view: V }>;
  currentIntent = null;
  emit();
  return matched;
}

/** پاک‌سازی دستی Intent در انتظار */
export function clearViewIntent(): void {
  if (!currentIntent) return;
  currentIntent = null;
  emit();
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot(): ViewIntent | null {
  return currentIntent;
}

function getServerSnapshot(): ViewIntent | null {
  return null;
}

export function useViewIntent(): ViewIntent | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
