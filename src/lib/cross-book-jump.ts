"use client";

/**
 * لایهٔ مدیریت نیت پرش عمیق بین‌کتابی (`CrossBookJumpIntent`) و مسیر بازگشت یک‌کلیکه (فاز ۳-۱ و ۳-۲).
 * نیت پرش در طول بارگذاری آسنکرون چانک کتاب مقصد زنده می‌ماند (با `nonce` و `TTL`) تا نمای مقصد آن را مصرف کند.
 */

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { BookId } from "@/data/books/types";
import { getActiveBookSnapshot, setActiveBookId } from "./book-storage";
import { getCurrentNavView, requestView, type NavView } from "./nav-store";
import type { ContextRefKind } from "./word-in-context";

export const CROSS_BOOK_JUMP_TTL_MS = 30_000;

export interface CrossBookJumpRequest {
  targetBookId: BookId;
  view: NavView;
  word?: string;
  lesson?: number;
  lessonLabel?: string;
  refKind?: ContextRefKind;
  refId?: string;
  originBookId?: BookId | null;
  originView?: NavView;
}

export interface CrossBookJumpIntent extends CrossBookJumpRequest {
  nonce: number;
  createdAt: number;
}

export interface CrossBookReturnOrigin {
  originBookId: BookId;
  originView: NavView;
  targetBookId: BookId;
  targetView: NavView;
  word?: string;
  createdAt: number;
}

let jumpNonce = 0;
let storeVersion = 0;
let pendingJump: CrossBookJumpIntent | null = null;
let returnOrigin: CrossBookReturnOrigin | null = null;
const listeners = new Set<() => void>();

function emit() {
  storeVersion += 1;
  listeners.forEach((fn) => fn());
}

const isExpired = (intent: CrossBookJumpIntent | null, now = Date.now()) =>
  !intent || now - intent.createdAt > CROSS_BOOK_JUMP_TTL_MS;

export function subscribeCrossBookJump(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getCrossBookJumpVersion = () => storeVersion;
export const getCrossBookReturnOrigin = () => returnOrigin;

/** ثبت نیت پرش عمیق به کتاب/نمای مقصد و اجرای تغییر کتاب + ناوبری با ثبت خودکار مبدا */
export function requestCrossBookJump(
  req: CrossBookJumpRequest,
  switchBook?: (id: BookId) => void,
): CrossBookJumpIntent {
  const now = Date.now();
  const originBookId = req.originBookId ?? getActiveBookSnapshot() ?? undefined;
  const originView = req.originView ?? getCurrentNavView();

  const intent: CrossBookJumpIntent = {
    ...req,
    originBookId,
    originView,
    nonce: ++jumpNonce,
    createdAt: now,
  };
  pendingJump = intent;

  if (originBookId && (originBookId !== req.targetBookId || originView !== req.view)) {
    returnOrigin = {
      originBookId,
      originView,
      targetBookId: req.targetBookId,
      targetView: req.view,
      word: req.word,
      createdAt: now,
    };
  }

  emit();

  if (originBookId !== req.targetBookId) {
    if (switchBook) switchBook(req.targetBookId);
    else setActiveBookId(req.targetBookId);
  }
  requestView(req.view);
  return intent;
}

/** مشاهدهٔ نیت پرش منتظر بدون مصرف (فقط در صورت تطابق کتاب، نما و اعتبار زمانی) */
export function peekCrossBookJump(
  bookId: BookId | null | undefined,
  view: NavView,
  now = Date.now(),
): CrossBookJumpIntent | null {
  if (!pendingJump) return null;
  if (isExpired(pendingJump, now)) {
    pendingJump = null;
    return null;
  }
  if (!bookId || pendingJump.targetBookId !== bookId || pendingJump.view !== view) return null;
  return pendingJump;
}

/** مصرف یک‌بارهٔ نیت پرش توسط نمای مقصد پس از آماده شدن داده‌های کتاب */
export function consumeCrossBookJump(
  bookId: BookId | null | undefined,
  view: NavView,
  now = Date.now(),
): CrossBookJumpIntent | null {
  const matched = peekCrossBookJump(bookId, view, now);
  if (!matched) return null;
  pendingJump = null;
  emit();
  return matched;
}

/** بازگشت یک‌کلیکه به کتاب و نمای قبلی و پاک‌سازی وضعیت بازگشت */
export function returnToJumpOrigin(switchBook?: (id: BookId) => void): boolean {
  const origin = returnOrigin;
  if (!origin) return false;
  returnOrigin = null;
  pendingJump = null;
  emit();
  if (getActiveBookSnapshot() !== origin.originBookId) {
    if (switchBook) switchBook(origin.originBookId);
    else setActiveBookId(origin.originBookId);
  }
  requestView(origin.originView);
  return true;
}

/** بستن دستی بنر بازگشت */
export function dismissReturnOrigin(): void {
  if (!returnOrigin) return;
  returnOrigin = null;
  emit();
}

/** ریست کامل استور برای ایزوله‌سازی تست‌های واحد */
export function clearCrossBookJumpForTest(): void {
  pendingJump = null;
  returnOrigin = null;
  emit();
}

/** هوک واکنشی برای مصرف ایمن نیت پرش در نماهای مقصد (سازگار با React 19 و لود آسنکرون کتاب) */
export function useCrossBookJumpEffect(
  bookId: BookId | null | undefined,
  view: NavView,
  onConsume: (intent: CrossBookJumpIntent) => void,
): void {
  const version = useSyncExternalStore(
    subscribeCrossBookJump,
    getCrossBookJumpVersion,
    getCrossBookJumpVersion,
  );
  const cbRef = useRef(onConsume);
  useEffect(() => { cbRef.current = onConsume; }, [onConsume]);

  useEffect(() => {
    if (!bookId || !peekCrossBookJump(bookId, view)) return;
    const timer = setTimeout(() => {
      const intent = consumeCrossBookJump(bookId, view);
      if (intent) cbRef.current(intent);
    }, 0);
    return () => clearTimeout(timer);
  }, [bookId, view, version]);
}

/** هوک واکنشی برای خواندن وضعیت بنر بازگشت به کتاب مبدا */
export const useCrossBookReturnOrigin = (): CrossBookReturnOrigin | null =>
  useSyncExternalStore(subscribeCrossBookJump, getCrossBookReturnOrigin, () => null);
