// ─── ذخیره و همگام‌سازی per-book جدول نیمه‌کاره با مهاجرت ایمن از کلید قدیمی (بدون PII) ───

import {
  buildDraftCells,
  DRAFT_TTL_MS,
  DRAFT_VERSION,
  restoreDraftState,
  type CrosswordDraft,
  type MissedWord,
} from "./draft-schema";
import { parseDraft } from "./draft-parse";

export {
  buildDraftCells,
  DRAFT_TTL_MS,
  DRAFT_VERSION,
  parseDraft,
  restoreDraftState,
  type CrosswordDraft,
  type MissedWord,
};

/** کلید قدیمی سراسری — فقط برای خواندن مهاجرتی و پاکسازی ایمن کتابِ مالک حفظ شده است */
export const LEGACY_DRAFT_KEY = "visionone:game-draft:crossword";
export const DRAFT_KEY = LEGACY_DRAFT_KEY;
export const DRAFT_EVENT = "visionone:game-draft-change";

/** کلید اختصاصی Draft به ازای هر کتاب تا تغییر کتاب Draft کتاب دیگر را پاک نکند */
export const draftKeyForBook = (bookId: string): string => `${LEGACY_DRAFT_KEY}:${bookId}`;

function legacyBelongsToBook(raw: string | null, bookId: string): boolean {
  if (!raw) return false;
  try {
    const parsed = JSON.parse(raw) as { bookId?: unknown } | null;
    return parsed?.bookId === bookId;
  } catch {
    return false;
  }
}

/** خواندن Draft خام کتاب فعال با fallback مهاجرتی از کلید قدیمی */
export const readDraftRawForBook = (bookId: string): string | null => {
  if (typeof window === "undefined" || !bookId) return null;
  try {
    const scoped = window.localStorage.getItem(draftKeyForBook(bookId));
    if (scoped !== null) return scoped;
    const legacy = window.localStorage.getItem(LEGACY_DRAFT_KEY);
    return legacyBelongsToBook(legacy, bookId) ? legacy : null;
  } catch {
    return null;
  }
};

export const readDraftRaw = (bookId?: string): string | null => {
  if (bookId) return readDraftRawForBook(bookId);
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LEGACY_DRAFT_KEY);
  } catch {
    return null;
  }
};

export const notifyDraftChange = (): void => {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(DRAFT_EVENT));
  } catch {
    /* noop */
  }
};

/** اشتراک تغییر draft — الگوی استورهای پروژه (storage بین-تب + رویداد محلی) */
export function subscribeDraft(cb: () => void): () => void {
  window.addEventListener("storage", cb);
  window.addEventListener(DRAFT_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(DRAFT_EVENT, cb);
  };
}

export const saveDraft = (d: CrosswordDraft): void => {
  if (typeof window === "undefined" || !d.bookId) return;
  try {
    const payload: CrosswordDraft = { ...d, version: DRAFT_VERSION };
    window.localStorage.setItem(draftKeyForBook(d.bookId), JSON.stringify(payload));
    const legacy = window.localStorage.getItem(LEGACY_DRAFT_KEY);
    if (legacyBelongsToBook(legacy, d.bookId)) {
      window.localStorage.removeItem(LEGACY_DRAFT_KEY);
    }
  } catch {
    /* noop — ذخیرهٔ draft هرگز خروج را نمی‌بندد */
  }
  notifyDraftChange();
};

/** پاک‌کردن draft کتاب فعال بدون دست‌زدن به draft سایر کتاب‌ها */
export const clearDraftForBook = (bookId: string): void => {
  if (typeof window === "undefined" || !bookId) return;
  let removed = false;
  try {
    const key = draftKeyForBook(bookId);
    if (window.localStorage.getItem(key) !== null) {
      window.localStorage.removeItem(key);
      removed = true;
    }
    const legacy = window.localStorage.getItem(LEGACY_DRAFT_KEY);
    if (legacyBelongsToBook(legacy, bookId)) {
      window.localStorage.removeItem(LEGACY_DRAFT_KEY);
      removed = true;
    }
  } catch {
    /* noop */
  }
  if (removed) notifyDraftChange();
};
