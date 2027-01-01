"use client";

import { useSyncExternalStore } from "react";

/**
 * استور پایدار تنظیمات استودیو فلش‌کارت (`visionone:global:flashcard-prefs`).
 * شامل پخش خودکار تلفظ (Auto-TTS)، اندازهٔ دور (۱۲ / ۲۰ / ۳۵) و جهت کارت (انگلیسی←فارسی / فارسی←انگلیسی).
 */

export type FlashcardSessionSize = 12 | 20 | 35;
export type FlashcardDirection = "en-fa" | "fa-en";

export interface FlashcardPrefs {
  autoSpeak: boolean;
  sessionSize: FlashcardSessionSize;
  cardDirection: FlashcardDirection;
  typingInReverse: boolean;
}

export const SESSION_SIZE_OPTIONS: readonly FlashcardSessionSize[] = [12, 20, 35] as const;

const STORAGE_KEY = "visionone:global:flashcard-prefs";

const DEFAULT_PREFS: FlashcardPrefs = {
  autoSpeak: false,
  sessionSize: 12,
  cardDirection: "en-fa",
  typingInReverse: false,
};

let currentPrefs: FlashcardPrefs = DEFAULT_PREFS;
let initialized = false;
const listeners = new Set<() => void>();

export function sanitizeFlashcardPrefs(raw: unknown): FlashcardPrefs {
  if (!raw || typeof raw !== "object") return DEFAULT_PREFS;
  const obj = raw as Record<string, unknown>;
  const autoSpeak = typeof obj.autoSpeak === "boolean" ? obj.autoSpeak : DEFAULT_PREFS.autoSpeak;
  const sizeNum = Number(obj.sessionSize);
  const sessionSize: FlashcardSessionSize =
    sizeNum === 12 || sizeNum === 20 || sizeNum === 35 ? sizeNum : DEFAULT_PREFS.sessionSize;
  const cardDirection: FlashcardDirection =
    obj.cardDirection === "fa-en" || obj.cardDirection === "en-fa"
      ? obj.cardDirection
      : DEFAULT_PREFS.cardDirection;
  const typingInReverse =
    typeof obj.typingInReverse === "boolean" ? obj.typingInReverse : DEFAULT_PREFS.typingInReverse;
  return { autoSpeak, sessionSize, cardDirection, typingInReverse };
}

/**
 * منطق خالص تعیین لحظهٔ مجاز پخش خودکار تلفظ:
 * - در حالت انگلیسی به فارسی (`en-fa`): به محض ظاهر شدن روی کارت (`flipped === false`) پخش شود.
 * - در حالت فارسی به انگلیسی (`fa-en`): فقط پس از برگرداندن کارت (`flipped === true`) پخش شود تا جواب لو نرود.
 */
export function shouldAutoSpeakCard(
  autoSpeak: boolean,
  cardDirection: FlashcardDirection,
  flipped: boolean,
): boolean {
  if (!autoSpeak) return false;
  return cardDirection === "en-fa" ? !flipped : flipped;
}

function ensureInit() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      currentPrefs = sanitizeFlashcardPrefs(JSON.parse(raw));
    }
  } catch {
    currentPrefs = DEFAULT_PREFS;
  }
}

export function getFlashcardPrefs(): FlashcardPrefs {
  ensureInit();
  return currentPrefs;
}

export function updateFlashcardPrefs(patch: Partial<FlashcardPrefs>): FlashcardPrefs {
  ensureInit();
  currentPrefs = sanitizeFlashcardPrefs({ ...currentPrefs, ...patch });
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentPrefs));
    } catch {
      /* ignore quota error */
    }
  }
  for (const listener of listeners) listener();
  return currentPrefs;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useFlashcardPrefs(): [FlashcardPrefs, (patch: Partial<FlashcardPrefs>) => void] {
  const prefs = useSyncExternalStore(subscribe, getFlashcardPrefs, () => DEFAULT_PREFS);
  return [prefs, updateFlashcardPrefs];
}
