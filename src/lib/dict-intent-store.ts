"use client";

import { getCurrentNavView, requestView, type NavView } from "./nav-store";

export interface DictIntent {
  word: string;
  origin?: NavView;
  nonce: number;
}

type DictIntentListener = (intent: DictIntent) => void;

let pendingIntent: DictIntent | null = null;
let intentSeq = 0;
const listeners = new Set<DictIntentListener>();

/**
 * باز کردن مستقیم یک واژه در تب «دیکشنری جامع» با الگوی یک‌بارمصرف (Single-Consume).
 * اگر DictionaryView هم‌اکنون مانت باشد، intent بلافاصله مصرف و پاک می‌شود تا در بازگشت‌های بعدی دوباره لود نشود.
 */
export function openWordInUniversalDictionary(word: string, origin?: NavView): void {
  const clean = word.trim();
  if (!clean) return;
  const currentView = getCurrentNavView();
  const resolvedOrigin = origin ?? (currentView !== "dict" ? currentView : undefined);
  const next: DictIntent = { word: clean, origin: resolvedOrigin, nonce: ++intentSeq };
  pendingIntent = next;
  requestView("dict");

  if (listeners.size > 0) {
    const consumed = consumePendingDictIntent();
    if (consumed) {
      listeners.forEach((fn) => fn(consumed));
    }
  }
}

/** مصرف یک‌بارهٔ intent منتظر در زمان mount شدن DictionaryView */
export function consumePendingDictIntent(): DictIntent | null {
  const next = pendingIntent;
  pendingIntent = null;
  return next;
}

/** اشتراک واکنشی به درخواست‌های باز کردن واژه در دیکشنری جامع */
export function subscribeDictIntent(listener: DictIntentListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** بازنشانی کامل وضعیت استور (ویژهٔ تست‌های واحد) */
export function resetDictIntentStore(): void {
  pendingIntent = null;
  intentSeq = 0;
  listeners.clear();
}
